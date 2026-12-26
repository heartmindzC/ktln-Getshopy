# Schema database `serving` — hệ BigData / LakeHouse

> **Ngày chẩn đoán:** 2026-10-06
> **Phương pháp:** đọc trực tiếp mã nguồn dbt tại `local-infra-sandbox/dbt_warehouse/models/serving/*.sql` và `DESCRIBE TABLE serving.*` trên ClickHouse container `kltn-clickhouse-1`.
> **Phạm vi:** 8 bảng định nghĩa trong dbt (4 đang tồn tại, 4 chưa được tạo), mô tả dựa trên **mã dbt hiện tại** (= schema sẽ có sau khi `dbt run` thành công) kèm **trạng thái thực tế** trong ClickHouse.

---

## 0. Tóm tắt nhanh

| Bảng | Định nghĩa trong dbt? | Đang có trong ClickHouse? | Số dòng hiện tại | Mục đích |
|---|---|---|---|---|
| `pairs_customer_product` | ✓ `models/serving/pairs_customer_product.sql` | ❌ **không tồn tại** | 0 | Bảng cơ sở incremental: mọi cặp (khách, sản phẩm) |
| `processed_data_for_AI_rec` | ✓ `models/serving/processed_data_for_AI_rec.sql` | ⚠️ có, **thiếu cột `LastPurchasedAt`** | 4.033.015 | View AI-Rec đọc làm tập train (đã FINAL + lọc ngưỡng) |
| `catalog_features` | ✓ `models/serving/catalog_features.sql` | ✓ đúng schema | 600.000 | Đặc trưng nội dung của MỌI sản phẩm đang bán |
| `product_features` | ✓ `models/serving/product_features.sql` | ❌ **không tồn tại** | 0 | Đặc trưng content-based: 6.152 ứng viên sau lọc CellRank |
| `purchase_events_for_AI_rec` | ✓ `models/serving/purchase_events_for_AI_rec.sql` | ❌ **không tồn tại** | 0 | Lịch sử mua theo đơn cho kênh mua lại |
| `customer_preference_signals` | ✓ `models/serving/customer_preference_signals.sql` | ❌ **không tồn tại** | 0 | Sở thích onboarding dạng dài |
| `customer_product_events` | ✓ `models/serving/customer_product_events.sql` | ✓ đúng schema | **0** | Tín hiệu hành vi phụ (xem/dwell/giỏ/wishlist) theo cặp (khách, món) |
| `mart_revenue` | ✓ `models/serving/mart_revenue.sql` | ✓ đúng schema | 167.974 | Doanh thu tổng hợp cho dashboard admin |

> **Vấn đề chính:** 4 trong 8 bảng `serving` **chưa được tạo trong ClickHouse** mặc dù mã dbt đã có đầy đủ. Bảng `processed_data_for_AI_rec` đang có nhưng **thiếu cột `LastPurchasedAt`** (phiên bản cũ). Khi chạy `dbt run --select serving+` lại sẽ:
> 1. Tạo 4 bảng còn thiếu (`pairs_customer_product`, `product_features`, `purchase_events_for_AI_rec`, `customer_preference_signals`).
> 2. Thêm cột `LastPurchasedAt` vào `processed_data_for_AI_rec`.
>
> Tài liệu này mô tả schema **theo mã dbt hiện tại** (sau khi chạy thành công), kèm dòng "thực tế" cho biết khác biệt nếu có.

---

## 1. Sơ đồ quan hệ (data flow)

```
┌────────────────────────┐
│  masterdata            │   (Postgres → ClickHouse qua dbt, kéo thẳng không qua CDC)
│  dim_products          │──┐
│  dim_categories        │──┼──► catalog_features
│  dim_brands            │──┘           │
│  dim_customer_         │              │
│    preferences         │──► customer_preference_signals
└────────────────────────┘              │
                                        ▼
┌────────────────────────┐         product_features
│  warehouse             │              │
│  fact_orders_detail    │──┬──► pairs_customer_product ──► processed_data_for_AI_rec  (AI-Rec đọc)
│  user_events_stitched  │──┤                                      │
└────────────────────────┘  │   purchase_events_for_AI_rec      │
                            │   customer_product_events          │
                            │                                      │
                            └──► mart_revenue (dashboard)         │
                                                                       │
                                                                       ▼
                                                            AI-Rec service (Python)
                                                            đọc 5 bảng trên qua HTTP
```

**Khác biệt quan trọng giữa các bảng:**
- `catalog_features` chứa **mọi sản phẩm** (600k dòng), trong khi `product_features` chỉ chứa **ứng viên content-based** (vài nghìn dòng sau lọc).
- `pairs_customer_product` chứa **mọi cặp (khách, sản phẩm)** đã mua (4M+ dòng), trong khi `processed_data_for_AI_rec` chỉ chứa **cặp đủ ngưỡng người mua** (cũng ~4M vì hầu hết đều đạt ngưỡng 3).
- `purchase_events_for_AI_rec` là **một dòng cho mỗi (khách, món, đơn)** — cùng cặp có thể xuất hiện nhiều dòng nếu khách mua món đó ở nhiều đơn khác nhau. Khác với `processed_data_for_AI_rec` (gộp theo cặp).

---

## 2. Schema từng bảng

### 2.1 `serving.pairs_customer_product`

> **Trạng thái:** ❌ chưa tồn tại trong ClickHouse (phải `dbt run` để tạo)

**Mục đích:** Bảng cơ sở — mọi cặp (khách, sản phẩm) đã mua, lưu trữ dạng incremental.

| Cột | Kiểu | NOT NULL | Mô tả |
|---|---|---|---|
| `CustomerID` | `String` | ✓ | Khách hàng, ép từ `Int64` |
| `ProductID` | `String` | ✓ | Sản phẩm, ép từ `Int64` |
| `Quantity` | `Int32` | ✓ | Tổng số lượng khách đã mua món này (gia đoạn hiện tại) |
| `LastPurchasedAt` | `DateTime64(3, 'UTC')` | ✓ | Lần mua gần nhất — dùng cho time decay |
| `updated_at` | `DateTime` | ✓ | Mốc dbt ghi dòng, dùng cho incremental watermark |

**Engine:** `ReplacingMergeTree(updated_at)` — append-only, mỗi cặp có thể có nhiều dòng, engine giữ bản có `updated_at` lớn nhất.

**Order by:** `(CustomerID, ProductID)`

**Materialization:** `incremental` (append-only), `engine='ReplacingMergeTree(updated_at)'`

**Lưu ý:**
- **BẮT BUỘC đọc kèm `FINAL`** nếu truy vấn trực tiếp (không qua `processed_data_for_AI_rec`). Không có `FINAL` thì một cặp xuất hiện nhiều dòng với số lượng khác nhau.
- AI-Rec **KHÔNG đọc bảng này** — chỉ đọc `processed_data_for_AI_rec` (đã lo `FINAL` và lọc ngưỡng).

---

### 2.2 `serving.processed_data_for_AI_rec`

> **Trạng thái:** ⚠️ đang tồn tại nhưng **thiếu cột `LastPurchasedAt`**

**Mục đích:** View mà AI-Rec đọc làm tập train. Đã `FINAL` sẵn và đã lọc sản phẩm quá ít người mua.

| Cột | Kiểu (mã dbt) | Thực tế trong ClickHouse | Mô tả |
|---|---|---|---|
| `CustomerID` | `String` | ✓ `String` | Khách hàng |
| `ProductID` | `String` | ✓ `String` | Sản phẩm |
| `Quantity` | `Int32` | ✓ `Int32` | Tổng số lượng (cùng `pairs_customer_product`) |
| `LastPurchasedAt` | `DateTime` (alias) | ❌ **THIẾU** | Lần mua gần nhất — **AI-Rec cần để tính time decay** |
| `updated_at` | — | ✓ `DateTime` | Cột dư thừa (chỉ có trong bảng thực tế, không có trong file dbt) |

**Engine:** `ReplacingMergeTree(updated_at)` (theo file dbt là VIEW, nhưng thực tế là bảng — xem ghi chú bên dưới)

**Materialization:** `view` (theo file dbt) — **nhưng thực tế đang là TABLE** (kiểm chứng bằng `SELECT engine FROM system.tables`)

**Logic của view (từ file `processed_data_for_AI_rec.sql`):**
```sql
WITH popular_enough AS (
    SELECT ProductID
    FROM pairs_customer_product FINAL
    WHERE Quantity > 0
    GROUP BY ProductID
    HAVING uniqExact(CustomerID) >= 3  -- biến `min_buyers_per_product`
)
SELECT
    p.CustomerID,
    p.ProductID,
    p.Quantity,
    p.LastPurchasedAt
FROM pairs_customer_product AS p FINAL
INNER JOIN popular_enough AS pe ON pe.ProductID = p.ProductID
WHERE p.Quantity > 0
```

**Lưu ý:**
- File dbt khai báo là VIEW (`materialized='view'`), nhưng bảng thực tế trong ClickHouse là TABLE với engine `ReplacingMergeTree`. Có thể bảng đã được tạo từ phiên bản dbt cũ (lúc đó là TABLE), sau đó mã dbt đổi thành VIEW nhưng chưa `dbt run --full-refresh` để áp dụng.
- **Thiếu `LastPurchasedAt`** so với file dbt hiện tại → khi build lại image AI-Rec (v0.4.0), câu query `SELECT ... dateDiff('day', LastPurchasedAt, now())` sẽ fail với `UNKNOWN_IDENTIFIER`.
- **Hệ quả hiện tại:** image `kltn-ai-rec` đang chạy (v0.2.0) dùng câu SQL không có `LastPurchasedAt` → time decay bị tắt, mọi tương tác đều có trọng số bằng nhau.
- **Mọi 4.033.015 dòng có cùng `updated_at = 2026-09-24 17:06:05`** — bulk insert một lần, không có dòng chảy thời gian thực tế.

---

### 2.3 `serving.catalog_features`

> **Trạng thái:** ✓ đúng schema, 600.000 dòng

**Mục đích:** Đặc trưng nội dung của MỌI sản phẩm đang bán — nơi **duy nhất** định nghĩa cách tính `ParentCategory` và `PriceBand`.

| Cột | Kiểu | Mô tả |
|---|---|---|
| `ProductID` | `String` | Mã sản phẩm (ép từ `Int64`) |
| `ParentCategory` | `String` | Danh mục gốc — lấy từ `dim_categories.parent_id` nếu có, nếu không thì `category_id` |
| `Brand` | `String` | Mã hãng |
| `PriceBand` | `String` | Mã tầm giá: `lt5` (< 5 triệu) \| `5to15` (5–15 triệu) \| `15to30` (15–30 triệu) \| `gt30` (≥ 30 triệu) |
| `CatalogSold` | `Int32` | Số "đã bán" hiện trên cửa hàng — **sinh ngẫu nhiên lúc seed catalog**, chỉ dùng phá hoà giữa các món chưa ai mua |

**Engine:** `MergeTree()`

**Order by:** `(ProductID)`

**Nguồn (file dbt):**
```sql
SELECT
    p.product_id         AS ProductID,
    if(c.parent_id = '', c.category_id, c.parent_id) AS ParentCategory,
    p.brand_id           AS Brand,
    price_band('p.price') AS PriceBand,  -- macro sinh multiIf theo biến price_bands
    toInt32(p.sold)      AS CatalogSold
FROM dim_products p
INNER JOIN dim_categories c ON c.category_id = p.category_id
INNER JOIN dim_brands     b ON b.brand_id    = p.brand_id
WHERE p.is_deleted = 0 AND b.is_deleted = 0
```

**Macro `price_band(col)`** sinh:
```sql
multiIf(
    col < 5000000,  'lt5',
    col < 15000000, '5to15',
    col < 30000000, '15to30',
    'gt30'
)
```
Khoảng [min, min tầng kế tiếp), đơn vị đồng, khai báo trong `dbt_project.yml:vars:price_bands`. **PHẢI khớp `PRICE_BANDS` trong `server/src/routes/onboarding.js`** — onboarding khách chọn mã, AI-Rec so mã đó với `PriceBand` ở đây.

**Lưu ý:**
- `CatalogSold` không phải tín hiệu thật, không dùng cho ranking hay gợi ý. Chỉ phá hoà.
- AI-Rec **không đọc bảng này** — chỉ đọc `product_features`. Nhưng `product_features` lại dựng từ `catalog_features` (xem §2.4).

---

### 2.4 `serving.product_features`

> **Trạng thái:** ❌ chưa tồn tại trong ClickHouse

**Mục đích:** Đặc trưng content-based cho AI-Rec — chỉ vài nghìn ứng viên (đại diện mỗi ô + mọi món đã bán), không phải 600k sản phẩm.

| Cột | Kiểu | Mô tả |
|---|---|---|
| `ProductID` | `String` | Mã sản phẩm |
| `ParentCategory` | `String` | Danh mục gốc (lấy từ `catalog_features`) |
| `Brand` | `String` | Mã hãng |
| `PriceBand` | `String` | Mã tầm giá |
| `UnitsSold` | `Int64` | Tổng số lượng đã bán thật (từ `fact_orders_detail`) |
| `Buyers` | `Int64` | Số khách khác nhau đã mua |
| `CatalogSold` | `Int32` | Số "đã bán" trên cửa hàng (sinh ngẫu nhiên lúc seed) |
| `CellRank` | `UInt32` | Thứ hạng trong ô `(ParentCategory, Brand, PriceBand)` — `row_number() ORDER BY units DESC, catalog_sold DESC, toInt64(product_id)` |

**Engine:** `MergeTree()`

**Order by:** `(ParentCategory, Brand, PriceBand, CellRank)`

**Logic tạo:**
- Ba đặc trưng (nhóm × hãng × tầm giá) tạo ra vài trăm ô. Mọi món cùng ô có điểm content-based bằng nhau → chỉ cần vài đại diện.
- `CellRank <= cb_candidates_per_cell` (mặc định 20) HOẶC món đã có người mua (`units > 0`).
- Xếp theo: `units DESC` (fact, doanh số thật) → `catalog_sold DESC` (phá hoà) → `product_id ASC` (tất định).
- **Thứ tự này PHẢI khớp `build_candidates()` trong `ai-rec/models/content_based.py`** — benchmark dựng lại ứng viên từ CSV theo doanh số trong cửa sổ train (không dùng bảng này vì CellRank xếp theo doanh số toàn bộ lịch sử — rò rỉ tương lai).

**Lưu ý:**
- Kích thước bảng: với 8 nhóm × 91 hãng × 4 tầng giá = 2.912 ô × 20 đại + mọi món đã bán ≈ 6.152 dòng (theo ghi chú benchmark).

---

### 2.5 `serving.purchase_events_for_AI_rec`

> **Trạng thái:** ❌ chưa tồn tại trong ClickHouse

**Mục đích:** Lịch sử mua theo TỪNG ĐƠN cho kênh mua lại của AI-Rec. Khác với `processed_data_for_AI_rec` (gộp theo cặp), bảng này giữ **một dòng cho mỗi (khách, món, đơn)**.

| Cột | Kiểu | Mô tả |
|---|---|---|
| `CustomerID` | `String` | Khách hàng |
| `ProductID` | `String` | Sản phẩm |
| `OrderID` | `String` | Mã đơn hàng |
| `OrderedAt` | `DateTime` (alias) | Ngày đặt đơn (`min(order_date)`) — AI-Rec tính `DaysSince` ở query runtime |
| `Quantity` | `Int32` | Tổng số lượng trong đơn đó |

**Engine:** `MergeTree()`

**Order by:** `(CustomerID, ProductID, OrderedAt)`

**Materialization:** `table` (không incremental — dựng lại toàn bộ mỗi lượt dbt vì dữ liệu nhỏ)

**Logic tạo:**
```sql
SELECT
    toString(f.customer_id) AS CustomerID,
    toString(f.product_id)  AS ProductID,
    toString(f.order_id)    AS OrderID,
    min(f.order_date)       AS OrderedAt,
    sum(f.quantity)         AS Quantity
FROM fact_orders_detail f FINAL
INNER JOIN dim_products p ON p.product_id = toString(f.product_id) AND p.is_deleted = 0
WHERE f._is_deleted = 0
  AND f.customer_id != 0
  AND f.product_id  != 0
  AND f.order_status  != 'CANCELLED'
  AND f.payment_status = 'PAID'
GROUP BY CustomerID, ProductID, OrderID
HAVING Quantity > 0
```

**Lưu ý:**
- Cùng định nghĩa "một lần mua" với `pairs_customer_product`: đọc `FINAL`, bỏ bản ghi xoá, bỏ đơn huỷ, chỉ đơn đã thanh toán, sản phẩm còn bán.
- **KHÔNG lọc ngưỡng số người mua** (khác với `processed_data_for_AI_rec`): ngưỡng đó chống cosine bị thổi lên ở món ít người mua, còn điểm mua lại chỉ dựa vào lịch sử của chính khách.
- Tại sao cần bảng này: `processed_data_for_AI_rec` gộp theo cặp → mất thông tin "bao nhiêu lần mua". Ba đơn lẻ gần đây là tín hiệu mua lại mạnh hơn một đơn sỉ 5 cái (Anderson et al., 2014).
- Half-life nằm phía AI-Rec (`models/repeat.py`), ở đây chỉ trả `OrderedAt` chứ không tính sẵn trọng số.

---

### 2.6 `serving.customer_preference_signals`

> **Trạng thái:** ❌ chưa tồn tại trong ClickHouse

**Mục đích:** Sở thích onboarding dạng **dài** (long format) — một dòng là một tín hiệu `(khách, dimension, value, polarity)`. Đã làm sạch: bỏ trùng, bỏ mã mồ côi (danh mục không phải gốc, hãng đã xoá, tầm giá không hợp lệ), xử lý xung đột "vừa thích vừa không quan tâm".

| Cột | Kiểu | Mô tả |
|---|---|---|
| `CustomerID` | `String` | Khách hàng |
| `Dimension` | `String` | Một trong: `category` \| `brand` \| `price_band` |
| `Value` | `String` | Mã danh mục gốc / mã hãng / mã tầm giá |
| `Polarity` | `Int8` | `1` = thích, `-1` = không quan tâm (AI-Rec **LỌC CỨNG** trên mọi kênh) |

**Engine:** `MergeTree()`

**Order by:** `(CustomerID, Dimension, Value)`

**Logic tạo (rút gọn từ file dbt):**
```sql
WITH p AS (
    SELECT * FROM dim_customer_preferences WHERE status = 'completed'
)
-- 5 nguồn UNION ALL: liked_categories, disliked_categories, liked_brands,
-- disliked_brands, price_band (chỉ 1 giá trị, luôn Polarity = 1)
SELECT
    toString(customer_id) AS CustomerID,
    dimension             AS Dimension,
    value                 AS Value,
    toInt8(polarity)      AS Polarity
FROM signals
WHERE (dimension = 'category'   AND value IN (SELECT category_id FROM dim_categories WHERE parent_id = ''))
   OR (dimension = 'brand'      AND value IN (SELECT brand_id    FROM dim_brands     WHERE is_deleted = 0))
   OR (dimension = 'price_band' AND value IN ('lt5','5to15','15to30','gt30'))
```

**Lưu ý:**
- **Bảng chứ không phải view**: ClickHouse view kiểm quyền trên bảng gốc theo người gọi, tài khoản `ai_rec` chỉ SELECT `serving` → view trỏ vào `masterdata.*` bị Code 497 (Not enough privileges).
- File dbt dùng `arrayDistinct` + `arrayFilter` để bỏ trùng và xử lý xung đột: nếu một giá trị vừa thích vừa không quan tâm → bỏ khỏi THÍCH, giữ lại ở KHÔNG QUAN TÂM. Lý do: gợi ý món khách đã nói không muốn tệ hơn bỏ lỡ một món có thể họ thích.
- Khách có `status = 'skipped'` (bỏ qua onboarding) → không sinh dòng nào → `onboarded_customers = 0` cho khách đó.

---

### 2.7 `serving.customer_product_events`

> **Trạng thái:** ✓ đúng schema, **0 dòng** (vì `analytics.user_events` chưa có dữ liệu thật)

**Mục đích:** Tín hiệu hành vi phụ theo cặp (khách, món) cho ma trận hồ sơ CF của AI-Rec (xem `models/behavior.py`).

| Cột | Kiểu | Mô tả |
|---|---|---|
| `CustomerID` | `String` | Khách hàng |
| `ProductID` | `String` | Sản phẩm |
| `Views` | `UInt32` | Số lượt xem từ nguồn KHÔNG phải ô gợi ý (referrer ≠ 'recommendation') |
| `ViewsFromRec` | `UInt32` | Số lượt xem từ chính ô gợi ý — **TÁCH RIÊNG**, không tính vào Views/DwellSec |
| `DwellSec` | `Float64` | Tổng thời gian xem (giây), mỗi lượt kẹp tối đa 600s (10 phút) |
| `Carts` | `UInt32` | Số lần thêm vào giỏ |
| `Wishlists` | `UInt32` | Số lần thêm vào yêu thích |
| `LastEventAt` | `DateTime64(3, 'Asia/Ho_Chi_Minh')` | Lần sự kiện cuối (không tính view từ rec) |

**Engine:** `MergeTree()`

**Order by:** `(CustomerID, ProductID)`

**Materialization:** `table` (không incremental — đọc thẳng từ `analytics.user_events` qua view `warehouse.user_events_stitched`)

**Logic tạo (rút gọn):**
```sql
WITH ev AS (
    SELECT
        assumeNotNull(e.customer_id) AS customer_id,
        assumeNotNull(e.product_id)  AS product_id,
        e.event_type, e.event_time, e.dwell_time_ms,
        (e.event_type = 'product_view' AND e.referrer = 'recommendation') AS from_rec
    FROM warehouse.user_events_stitched e
    WHERE e.customer_id IS NOT NULL
      AND e.product_id  IS NOT NULL
      AND e.event_type IN ('product_view', 'add_to_cart', 'add_to_wishlist')
)
SELECT
    toString(ev.customer_id)  AS CustomerID,
    toString(ev.product_id)   AS ProductID,
    countIf(event_type = 'product_view' AND NOT from_rec)  AS Views,
    countIf(from_rec)                                       AS ViewsFromRec,
    sumIf(least(ifNull(dwell_time_ms, 0), 600000) / 1000,
          event_type = 'product_view' AND NOT from_rec)     AS DwellSec,
    countIf(event_type = 'add_to_cart')                     AS Carts,
    countIf(event_type = 'add_to_wishlist')                 AS Wishlists,
    maxIf(event_time, NOT from_rec)                         AS LastEventAt
FROM ev
INNER JOIN dim_products p ON p.product_id = toString(ev.product_id) AND p.is_deleted = 0
GROUP BY CustomerID, ProductID
HAVING Views + Carts + Wishlists > 0
```

**Lưu ý:**
- **Lượt xem từ `referrer = 'recommendation'` tách riêng** vì train lại trên chúng là vòng tự củng cố (Chaney et al., 2018). AI-Rec sẽ chỉ dùng `Views` và `DwellSec` cho tín hiệu; `ViewsFromRec` để đánh giá, không dùng để train.
- `dwell_time_ms` được kẹp ở 600.000 ms (10 phút) cho mỗi lượt → tránh một phiên duyệt qua đêm làm thổi trọng số.
- Bảng đang **0 dòng** vì `analytics.user_events` chỉ chứa dữ liệu seed (`seed-behavior-data.js`), dòng chảy thật từ client chưa ghi được (3 lỗ hổng tracking — xem `ai-rec/doc/result-sep30.md` §7.2).
- Nguồn là view `warehouse.user_events_stitched` (không phải bảng thô `analytics.user_events`): view ghép session ẩn danh với khách đã đăng nhập, chỉ giữ session có đúng 1 khách.

---

### 2.8 `serving.mart_revenue`

> **Trạng thái:** ✓ đúng schema, 167.974 dòng

**Mục đích:** Doanh thu tổng hợp cho dashboard admin — gộp theo ngày × danh mục × hãng × phương thức thanh toán.

| Cột | Kiểu | Mô tả |
|---|---|---|
| `revenue_date` | `Date` | Ngày đặt đơn |
| `category_id` | `String` | Mã danhục (KHÔNG ép parent — giữ nguyên `category_id` để dashboard drill-down) |
| `brand_id` | `String` | Mã hãng |
| `payment_method` | `String` | Phương thức thanh toán |
| `orders` | `UInt64` | Số đơn khác nhau |
| `units` | `Int64` | Tổng số lượng sản phẩm bán |
| `gross_revenue` | `Int64` | Tổng doanh thu (gồm đơn PENDING_PAYMENT, CANCELLED) |
| `paid_revenue` | `Int64` | Doanh thu thật — chỉ đơn `payment_status = 'PAID'` |
| `cancelled_value` | `Int64` | Giá trị đơn bị huỷ |

**Engine:** `MergeTree()`

**Order by:** `(revenue_date, category_id, brand_id, payment_method)`

**Logic tạo:**
```sql
SELECT
    ifNull(toDate(order_date), toDate('1970-01-01')) AS revenue_date,
    ifNull(category_id, '')   AS category_id,
    ifNull(brand_id, '')      AS brand_id,
    ifNull(payment_method, '') AS payment_method,
    uniqExact(order_id)       AS orders,
    sum(quantity)             AS units,
    sum(net_amount)           AS gross_revenue,
    sumIf(net_amount, payment_status = 'PAID')    AS paid_revenue,
    sumIf(net_amount, order_status = 'CANCELLED') AS cancelled_value
FROM fact_orders_detail FINAL
WHERE _is_deleted = 0
GROUP BY revenue_date, category_id, brand_id, payment_method
```

**Lưu ý:**
- **`FINAL` bắt buộc** — `fact_orders_detail` là ReplacingMergeTree, merge chạy ngầm không đảm bảo thời điểm. Không có `FINAL` thì đếm cả bản cũ lẫn bản mới của cùng một dòng.
- Tách `gross` và `paid` vì đơn `PENDING_PAYMENT` và `CANCELLED` chưa phải tiền thật. **Dashboard phải đọc `paid_revenue`**, không phải `gross_revenue`.
- Tất cả cột trong ORDER BY được `ifNull` tường minh vì MergeTree từ chối Nullable key, mà dữ liệu CDC ra Nullable hết.
- Khác với `catalog_features` (dùng `parent_id`), `mart_revenue` giữ nguyên `category_id` (không ép parent) — dashboard muốn drill-down theo danh mục con.

---

## 3. So sánh cùng cặp "cơ sở ↔ dẫn xuất"

### 3.1 `pairs_customer_product` vs `processed_data_for_AI_rec`

| | `pairs_customer_product` | `processed_data_for_AI_rec` |
|---|---|---|
| Materialization | incremental table | view (theo file) / table (thực tế) |
| Engine | ReplacingMergeTree(updated_at) | ReplacingMergeTree(updated_at) |
| Số cột | 5 (CustomerID, ProductID, Quantity, LastPurchasedAt, updated_at) | 4 (bỏ updated_at) |
| Lọc ngưỡng | không | `HAVING uniqExact(CustomerID) >= 3` |
| FINAL | cần (khi đọc) | đã FINAL sẵn |
| AI-Rec đọc? | ❌ | ✓ |

### 3.2 `catalog_features` vs `product_features`

| | `catalog_features` | `product_features` |
|---|---|---|
| Phạm vi | MỌI sản phẩm (600k) | Chỉ ứng viên content-based (~6k) |
| Cột đặc trưng | ParentCategory, Brand, PriceBand, CatalogSold | thêm UnitsSold, Buyers, CellRank |
| Có UnitsSold? | ❌ | ✓ (từ fact_orders_detail) |
| CellRank? | ❌ | ✓ |
| AI-Rec đọc? | ❌ (chỉ product_features) | ✓ |

### 3.3 `processed_data_for_AI_rec` vs `purchase_events_for_AI_rec`

| | `processed_data_for_AI_rec` | `purchase_events_for_AI_rec` |
|---|---|---|
| Grain | 1 dòng / cặp (khách, món) | 1 dòng / (khách, món, đơn) |
| Thông tin | Tổng Quantity, lần mua cuối | Mỗi lần mua riêng |
| Có OrderID? | ❌ | ✓ |
| Lọc ngưỡng số người mua | ✓ (≥ 3) | ❌ |
| AI-Rec dùng cho | Ma trận CF (kênh khám phá) | Kênh mua lại |
| Tần suất đơn có giữ? | ❌ (mất khi gộp) | ✓ |

---

## 4. Quyền truy cập

| Bảng | Tài khoản `ai_rec` đọc? | Ghi chú |
|---|---|---|
| `serving.pairs_customer_product` | ❌ (chưa có) | chỉ dbt ghi |
| `serving.processed_data_for_AI_rec` | ✓ SELECT | AI-Rec training data |
| `serving.catalog_features` | ✓ SELECT | benchmark dùng (export_data.sh) |
| `serving.product_features` | ✓ SELECT | AI-Rec content-based |
| `serving.purchase_events_for_AI_rec` | ✓ SELECT | AI-Rec kênh mua lại |
| `serving.customer_preference_signals` | ✓ SELECT | AI-Rec onboarding |
| `serving.customer_product_events` | ✓ SELECT | AI-Rec hành vi phụ (đang tắt) |
| `serving.mart_revenue` | ✓ SELECT | dashboard dùng |

Tài khoản `ai_rec` chỉ có quyền `SELECT` trên database `serving`, **không được đọc `masterdata.*`, `warehouse.*`, `analytics.*`**. Vì vậy các bảng serving phải là **TABLE** chứ không được là VIEW (vì ClickHouse view kiểm quyền trên bảng gốc theo người gọi).

---

## 5. Lệnh chẩn đoán nhanh (copy-paste)

```bash
CH="http://localhost:8123/?user=ai_rec&password=$(grep AI_REC_CH_PASSWORD .env | cut -d= -f2)"

# 5.1 — Liệt kê bảng + engine + số dòng hiện tại
curl -sS "$CH" --data "SELECT name, engine, total_rows FROM system.tables WHERE database='serving' FORMAT TabSeparatedWithNames"

# 5.2 — Schema của 1 bảng
curl -sS "$CH" --data "DESCRIBE TABLE serving.processed_data_for_AI_rec FORMAT TabSeparatedWithNames"

# 5.3 — Vài dòng mẫu
curl -sS "$CH" --data "SELECT * FROM serving.processed_data_for_AI_rec LIMIT 3 FORMAT TabSeparatedWithNames"

# 5.4 — Đếm dòng
curl -sS "$CH" --data "SELECT count() FROM serving.processed_data_for_AI_rec"

# 5.5 — Kiểm tra đặc tả cột (nếu có quyền SHOW COLUMNS)
curl -sS "$CH" --data "SELECT name, type, comment FROM system.columns WHERE database='serving' AND table='product_features' ORDER BY position FORMAT TabSeparatedWithNames"

# 5.6 — Chạy dbt để tạo 4 bảng còn thiếu
cd local-infra-sandbox/dbt_warehouse
docker compose --profile dbt run --rm dbt run --select serving+
docker compose --profile dbt run --rm dbt test --select serving+
```

---

## 6. Việc cần làm (theo AGENTS.md — mọi thay đổi phải hỏi user trước)

| # | Việc | Hệ | Ghi chú |
|---|---|---|---|
| 1 | Chạy `dbt run --select serving+` để tạo 4 bảng còn thiếu | BigData | dbt_warehouse đã có đầy đủ mã SQL cho 4 bảng này. Sau khi chạy: `pairs_customer_product` (4M+ dòng), `product_features` (~6k dòng), `purchase_events_for_AI_rec` (tùy số đơn), `customer_preference_signals` (tùy số khách làm onboarding). |
| 2 | Thêm cột `LastPurchasedAt` vào `processed_data_for_AI_rec` | BigData | Cột đã có trong mã dbt hiện tại, bảng thực tế thiếu → cần `dbt run --full-refresh` cho 1 lần (hoặc `ALTER TABLE ... ADD COLUMN` nếu muốn giữ dữ liệu). |
| 3 | Sau khi (1) + (2), build lại image `kltn-ai-rec` từ code v0.4.0 mới | AI-Rec | Xem chi tiết ở `ai-rec/doc/status-report-2026-10-06.md` §7.1. |

> Mọi thay đổi schema đều ảnh hưởng đến contract với AI-Rec. Theo `AGENTS.md`, mọi thay đổi kiến trúc / luồng dữ liệu phải được user duyệt trước khi implement. Tôi chỉ liệt kê — không tự ý sửa.
