// Kiểm thử đơn vị cho services/RevenueMartService.js (01/12/2026): câu SQL của hai biểu
// đồ doanh thu và việc chọn nguồn mart / view. Không cần ClickHouse, Redis hay node_modules:
//   node --test tests/revenue-mart.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const { trendQueries, categoryQueries, createMartReadiness, READY_SQL, REQUIRED_COLUMNS } = require('../src/services/RevenueMartService');

const TZ = 'Asia/Ho_Chi_Minh';

test('trend: mart đọc paid_revenue / paid_items trong 30 ngày kết thúc ở ngày đã chọn', () => {
  const { mart } = trendQueries({ days: 30, to: '2026-10-21', branchId: 'ALL', tz: TZ });
  assert.match(mart, /FROM serving\.mart_revenue/);
  assert.match(mart, /sum\(paid_revenue\) AS revenue, sum\(paid_items\) AS orders/);
  assert.match(mart, /revenue_date BETWEEN addDays\(toDate\('2026-10-21'\), -29\) AND toDate\('2026-10-21'\)/);
  assert.match(mart, /HAVING orders > 0/);
  assert.doesNotMatch(mart, /branch_id =/);
});

test('trend: view (đường dự phòng) cùng cửa sổ ngày, chỉ tính dòng đã thu tiền', () => {
  const { view } = trendQueries({ days: 7, to: '2026-11-30', branchId: 'br-hcm-01', tz: TZ });
  assert.equal(view, "SELECT toDate(order_date, 'Asia/Ho_Chi_Minh') as date, SUM(net_amount) as revenue, COUNT(*) as orders FROM analytics.sale_orders WHERE toDate(order_date, 'Asia/Ho_Chi_Minh') BETWEEN addDays(toDate('2026-11-30'), -6) AND toDate('2026-11-30') AND payment_status = 'PAID' AND branch_id = 'br-hcm-01' GROUP BY date ORDER BY date");
});

test('by-category: lọc chi nhánh ở cả hai nguồn, mart lọc theo revenue_date', () => {
  const q = categoryQueries({ from: '2026-11-01', to: '2026-11-30', branchId: 'br-hn-02', tz: TZ });
  assert.match(q.mart, /WHERE revenue_date BETWEEN '2026-11-01' AND '2026-11-30' AND branch_id = 'br-hn-02' GROUP BY category/);
  assert.match(q.mart, /ORDER BY revenue DESC$/);
  assert.equal(q.view, "SELECT product_category as category, SUM(net_amount) as revenue, COUNT(*) as orders FROM analytics.sale_orders WHERE toDate(order_date, 'Asia/Ho_Chi_Minh') BETWEEN '2026-11-01' AND '2026-11-30' AND payment_status = 'PAID' AND branch_id = 'br-hn-02' GROUP BY category ORDER BY revenue DESC");
});

function silentLogger() {
  const logs = [];
  return { logs, log: (m) => logs.push(['log', m]), warn: (m) => logs.push(['warn', m]) };
}

test('readiness: đủ cột -> mart; nhớ kết quả trong TTL', async () => {
  let calls = 0;
  const clock = { t: 0 };
  const ready = createMartReadiness({ query: async (sql) => { calls++; assert.equal(sql, READY_SQL); return [{ n: String(REQUIRED_COLUMNS.length) }]; }, now: () => clock.t, logger: silentLogger() });
  assert.equal(await ready(), true);
  clock.t = 59_000;
  assert.equal(await ready(), true);
  assert.equal(calls, 1);
  clock.t = 61_000;
  await ready();
  assert.equal(calls, 2);
});

test('readiness: mart bản cũ thiếu cột -> view, đổi sang mart khi lượt dbt dựng xong', async () => {
  const clock = { t: 0 };
  let n = 2;
  const logger = silentLogger();
  const ready = createMartReadiness({ query: async () => [{ n }], now: () => clock.t, logger });
  assert.equal(await ready(), false);
  n = 4; clock.t = 120_000;
  assert.equal(await ready(), true);
  assert.deepEqual(logger.logs.at(-1), ['log', '[revenue] nguồn biểu đồ doanh thu: serving.mart_revenue']);
});

test('readiness: lỗi khi kiểm tra -> view, không ném lỗi ra route', async () => {
  const logger = silentLogger();
  const ready = createMartReadiness({ query: async () => { throw new Error('ECONNREFUSED'); }, logger });
  assert.equal(await ready(), false);
  assert.equal(logger.logs[0][0], 'warn');
});
