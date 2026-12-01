/**
 * Biểu đồ doanh thu theo ngày và theo danh mục đọc serving.mart_revenue (01/12/2026).
 *
 * Vì sao: hai route /api/analytics/revenue/trend và /by-category trước đây đọc view
 * analytics.sale_orders — view trên warehouse.fact_orders_detail FINAL, tức quét và
 * khử trùng toàn bộ dòng hàng ở mỗi lần gọi (đo trên bộ 3 triệu đơn: xu hướng 365 ngày
 * 1,4 s). mart_revenue là bảng Gold dbt dựng sẵn ở mỗi lượt cho đúng mục đích này
 * (cùng 9 ms). paid_revenue = SUM(net_amount) của dòng đã thu tiền, paid_items = COUNT(*)
 * của các dòng đó — đúng phép tính trên view với payment_status = 'PAID'. Điều kiện cũ
 * status = 'CONFIRMED' của view còn gộp cả đơn COD CONFIRMED chưa thu tiền; từ 01/12/2026
 * doanh thu chỉ tính đơn đã thu (KpiTodayService.REVENUE_RULE = 'paid_only').
 *
 * Đường dự phòng: bản mart cũ (trước 01/12/2026) chưa có branch_id, paid_items và tính
 * ngày theo UTC. Lúc vừa deploy, server mới có thể chạy trước lượt dbt dựng lại mart, nên
 * route kiểm tra cột trước (system.columns, nhớ 60 s) rồi mới chọn nguồn; thiếu cột thì đọc
 * view như cũ. Không thử-rồi-bắt-lỗi: câu lỗi đi qua chBreaker sẽ mở mạch và làm mọi biểu
 * đồ khác 503.
 */

const MART = 'serving.mart_revenue';
const VIEW = 'analytics.sale_orders';
const REQUIRED_COLUMNS = ['branch_id', 'paid_items', 'paid_revenue', 'revenue_date'];
const READY_TTL_MS = 60_000;

const branchSql = (branchId) => (branchId && branchId !== 'ALL' ? `AND branch_id = '${branchId}'` : '');

/**
 * Xu hướng doanh thu trong `days` ngày lịch (giờ nghiệp vụ) kết thúc ở ngày `to` ('YYYY-MM-DD').
 * (01/12/2026) Thêm `to` để biểu đồ theo đúng ngày quản trị viên chọn trên dashboard; trước đó
 * cửa sổ luôn kết thúc ở hôm nay. Cả hai nguồn dùng cùng một cửa sổ ngày nên cho cùng kết quả.
 */
function trendQueries({ days, to, branchId, tz }) {
  const b = branchSql(branchId);
  const win = `BETWEEN addDays(toDate('${to}'), -${days - 1}) AND toDate('${to}')`;
  return {
    mart: `SELECT revenue_date AS date, sum(paid_revenue) AS revenue, sum(paid_items) AS orders FROM ${MART} WHERE revenue_date ${win} ${b} GROUP BY date HAVING orders > 0 ORDER BY date`,
    view: `SELECT toDate(order_date, '${tz}') as date, SUM(net_amount) as revenue, COUNT(*) as orders FROM ${VIEW} WHERE toDate(order_date, '${tz}') ${win} AND payment_status = 'PAID' ${b} GROUP BY date ORDER BY date`,
  };
}

/** Doanh thu theo danh mục trong khoảng ngày [from, to] theo giờ nghiệp vụ. */
function categoryQueries({ from, to, branchId, tz }) {
  const b = branchSql(branchId);
  return {
    mart: `SELECT category_id AS category, sum(paid_revenue) AS revenue, sum(paid_items) AS orders FROM ${MART} WHERE revenue_date BETWEEN '${from}' AND '${to}' ${b} GROUP BY category HAVING orders > 0 ORDER BY revenue DESC`,
    view: `SELECT product_category as category, SUM(net_amount) as revenue, COUNT(*) as orders FROM ${VIEW} WHERE toDate(order_date, '${tz}') BETWEEN '${from}' AND '${to}' AND payment_status = 'PAID' ${b} GROUP BY category ORDER BY revenue DESC`,
  };
}

const READY_SQL = `SELECT count() AS n FROM system.columns WHERE database = 'serving' AND table = 'mart_revenue' AND name IN (${REQUIRED_COLUMNS.map((c) => `'${c}'`).join(', ')})`;

/**
 * Trả về hàm async () => boolean: mart đã có đủ cột của bản mới chưa.
 * Kết quả nhớ READY_TTL_MS; lỗi khi kiểm tra coi như chưa sẵn sàng (đọc view).
 */
function createMartReadiness({ query, now = () => Date.now(), logger = console, ttlMs = READY_TTL_MS }) {
  let cached = null;
  let at = -Infinity;
  return async function martReady() {
    if (cached !== null && now() - at < ttlMs) return cached;
    let ready = false;
    try {
      const rows = await query(READY_SQL);
      ready = Number(rows?.[0]?.n) === REQUIRED_COLUMNS.length;
    } catch (err) {
      logger.warn(`[revenue] không kiểm tra được ${MART}, đọc ${VIEW}: ${err.message}`);
    }
    if (ready !== cached && cached !== null) logger.log(`[revenue] nguồn biểu đồ doanh thu: ${ready ? MART : VIEW}`);
    cached = ready;
    at = now();
    return ready;
  };
}

module.exports = { trendQueries, categoryQueries, createMartReadiness, READY_SQL, REQUIRED_COLUMNS, MART, VIEW };
