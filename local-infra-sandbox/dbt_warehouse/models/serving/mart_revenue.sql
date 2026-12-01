{{ config(materialized='table', schema='serving', engine='MergeTree()',
          order_by='(revenue_date, branch_id, category_id, brand_id, payment_method)') }}

-- =====================================================================
-- Doanh thu tổng hợp cho dashboard admin.
--
-- Tách GROSS và PAID: đơn PENDING_PAYMENT và CANCELLED chưa phải tiền thật,
-- gộp vào là báo cáo thổi phồng. Dashboard phải đọc paid_revenue.
--
-- FINAL bắt buộc — ReplacingMergeTree chỉ khử trùng lúc merge, mà merge chạy
-- ngầm không đảm bảo thời điểm. Thiếu FINAL là đếm cả bản cũ lẫn bản mới.
--
-- Mọi cột trong ORDER BY phải NOT NULL (MergeTree từ chối Nullable key), mà dữ
-- liệu CDC ra Nullable hết -> ifNull tường minh.
--
-- (01/12/2026) Server đọc bảng này cho biểu đồ xu hướng doanh thu và doanh thu
-- theo danh mục (services/RevenueMartService.js), thay cho view analytics.sale_orders
-- quét fact FINAL ở mỗi lần gọi (đo trên bộ 3 triệu đơn: 365 ngày 1,4 s -> 9 ms).
-- Ba thay đổi để thay thế được view mà số liệu không đổi:
--   - revenue_date tính theo giờ nghiệp vụ (var business_tz), KHÔNG theo UTC.
--     order_date lưu UTC; toDate(order_date) cắt ngày lúc 07:00 sáng giờ VN, đơn
--     00:00–07:00 rơi sang ngày hôm trước. Server tính ngày theo BUSINESS_TZ, nên
--     trước bản sửa 2/5 ngày có doanh thu của 30 ngày gần nhất lệch nhau.
--   - thêm branch_id: hai biểu đồ có bộ lọc chi nhánh.
--   - thêm paid_items = số dòng hàng đã thu tiền, đúng phép COUNT(*) của view với
--     status = 'CONFIRMED' (view map CONFIRMED <- payment_status = 'PAID').
--     orders (uniqExact) không cộng dồn được qua nhóm nên không dùng cho tổng.
-- =====================================================================
SELECT
    ifNull(toDate(order_date, '{{ var("business_tz", "Asia/Ho_Chi_Minh") }}'), toDate('1970-01-01')) AS revenue_date,
    ifNull(branch_id, '')                            AS branch_id,
    ifNull(category_id, '')                          AS category_id,
    ifNull(brand_id, '')                             AS brand_id,
    ifNull(payment_method, '')                       AS payment_method,
    uniqExact(order_id)                              AS orders,
    sum(quantity)                                    AS units,
    sum(net_amount)                                  AS gross_revenue,
    sumIf(net_amount, payment_status = 'PAID')       AS paid_revenue,
    countIf(payment_status = 'PAID')                 AS paid_items,
    sumIf(net_amount, order_status = 'CANCELLED')    AS cancelled_value
FROM {{ ref('fact_orders_detail') }} FINAL
WHERE _is_deleted = 0
GROUP BY revenue_date, branch_id, category_id, brand_id, payment_method
