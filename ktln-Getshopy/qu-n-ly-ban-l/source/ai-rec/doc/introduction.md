# Giới Thiệu Mô Hình AI — Hệ Thống Gợi Ý Sản Phẩm

> **Phiên bản:** 1.0  
> **Ngày:** 2026-10-11  
> **Phạm vi:** Tổng quan kiến trúc, nguyên lý hoạt động và các thành phần chính của hệ thống gợi ý sản phẩm hybrid.

---

## Mục Lục

1. [Tổng Quan Hệ Thống](#1-tổng-quan-hệ-thống)
2. [Tại Sao Cần Hệ Thống Gợi Ý](#2-tại-sao-cần-hệ-thống-gợi-ý)
3. [Kiến Trúc Mô Hình Hybrid](#3-kiến-trúc-mô-hình-hybrid)
   - 3.1 [Item-based Collaborative Filtering](#31-item-based-collaborative-filtering)
   - 3.2 [Content-Based Filtering](#32-content-based-filtering)
   - 3.3 [Kênh Mua Lại (Repeat Model)](#33-kênh-mua-lại-repeat-model)
   - 3.4 [Công Thức Trộn Hybrid](#34-công-thức-trộn-hybrid)
4. [Dữ Liệu Đầu Vào](#4-dữ-liệu-đầu-vào)
5. [Luồng Vận Hành](#5-luồng-vận-hành)
   - 5.1 [Chu Kỳ Train](#51-chu-kỳ-train)
   - 5.2 [Phục Vụ Gợi Ý](#52-phục-vụ-gợi-ý)
   - 5.3 [Xử Lý Các Case Biên](#53-xử-lý-các-case-biên)
6. [Chỉ Số Đánh Giá](#6-chỉ-số-đánh-giá)
7. [Tham Số Hiện Tại](#7-tham-số-hiện-tại)
8. [Kết Quả Benchmark](#8-kết-quả-benchmark)
9. [Những Lợi Thế & Hạn Chế](#9-những-lợi-thế--hạn-chế)
10. [Hướng Phát Triển Tiếp Theo](#10-hướng-phát-triển-tiếp-theo)
11. [Tài Liệu Tham Khảo](#11-tài-liệu-tham-khảo)

---

## 1. Tổng Quan Hệ Thống

### 1.1 Mục Tiêu

Hệ thống AI-Rec là một **công cụ gợi ý sản phẩm thông minh** dành cho nền tảng thương mại điện tử GetShopy. Mục tiêu chính:

- **Cá nhân hóa trải nghiệm**: Mỗi khách hàng nhìn thấy những sản phẩm phù hợp với gu của họ.
- **Tăng doanh số**: Khám phá sản phẩm mới, mua lại hàng cũ, giảm tỷ lệ "không tìm thấy gì".
- **Hiệu suất cao**: Đáp ứng yêu cầu real-time với độ trễ < 200ms.
- **Độ tin cậy**: Không im lặng khi lỗi, luôn có cách dự phòng.

### 1.2 Vị Trí Trong Kiến Trúc Toàn Hệ

```
┌─────────────────────────────────────────────────────────────┐
│          ECOMMERCE PLATFORM - GetShopy                       │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Frontend (Next.js / React)                          │   │
│  │  - Trang chủ: "Dành riêng cho bạn" (8 sản phẩm)     │   │
│  │  - Trang sản phẩm: "Khách hàng mua cùng cũng mua"    │   │
│  │  - Trang lịch sử: "Có thể bạn muốn mua lại"         │   │
│  └─────────────────────────────┬──────────────────────┘   │
│                                │ REST API call             │
│  ┌─────────────────────────────▼──────────────────────┐   │
│  │  Backend (Node.js)                                 │   │
│  │  - RecommendationService (cấp độ dịch vụ)         │   │
│  │  - Lấy danh tính từ JWT token khách               │   │
│  └─────────────────────────────┬──────────────────────┘   │
│                                │ HTTP GET                  │
└────────────────────────────────┼──────────────────────────┘
                                 │
                     ┌───────────▼────────────┐
                     │   AI-REC SERVICE       │
                     │   (Python + FastAPI)   │
                     │                        │
                     │  /api/v1/recommend/*   │
                     │  /health               │
                     │  /docs                 │
                     └───────────┬────────────┘
                                 │ SELECT (HTTP)
                     ┌───────────▼────────────────────┐
                     │   CLICKHOUSE (serving.*)        │
                     │   - processed_data_for_AI_rec   │
                     │   - product_features            │
                     │   - purchase_events_for_AI_rec  │
                     │   - customer_preference_signals │
                     │   - customer_product_events     │
                     └────────────────────────────────┘
```

---

## 2. Tại Sao Cần Hệ Thống Gợi Ý

### 2.1 Bài Toán Kinh Doanh

Trên nền tảng ecommerce với **600.000+ sản phẩm**, khách hàng gặp phải:
- **Quá tải thông tin**: Không biết sản phẩm nào phù hợp
- **Mua lặp lại**: Quên tên hàng hôm trước, phải tìm lại
- **Khám phá hạn chế**: Chỉ mua những gì đã biết, không thử gì mới

**Hệ thống gợi ý là giải pháp**:
- Giảm thời gian tìm kiếm → tăng conversion
- Tăng giỏ hàng trung bình → tăng AOV (Average Order Value)
- Khách hàng mới được tiếp cận sâu hơn → churn thấp hơn

### 2.2 Phương Pháp Hổn Hợp (Hybrid)

Không có thuật toán nào "tốt nhất" cho mọi tình huống:
- **Collaborative Filtering** giỏi ở khám phá (khách giống nhau thích những thứ giống nhau).
- **Content-Based** giỏi ở onboarding (khách mới, dùng sở thích + đặc trưng sản phẩm).
- **Repeat Model** giỏi ở việc dự đoán mua lại (khách thường mua lại hàng cũ).

**Giải pháp: Trộn ba kênh với trọng số thích ứng** → mỗi khách được xử lý tối ưu theo tình huống.

---

## 3. Kiến Trúc Mô Hình Hybrid

### 3.1 Item-based Collaborative Filtering

#### Nguyên Lý

**CF dựa trên giả định**: Nếu khách A và B mua những sản phẩm giống nhau, thì sản phẩm X mà A thích nhưng B chưa mua sẽ cũng được B thích.

**Cách hoạt động**:
1. Xây dựng **ma trận User-Item**: hàng = khách, cột = sản phẩm, giá trị = số lượng mua
2. Tính **độ tương đồng giữa các sản phẩm** (cosine similarity trên vector chuẩn hóa)
3. Với mỗi khách, lấy sản phẩm đã mua → tìm sản phẩm tương tự → xếp hạng

#### Ví Dụ Cụ Thể

```
Khách A: mua {Điện Thoại, Pin Dự Phòng, Cáp Sạc}
Khách B: mua {Điện Thoại, Tai Nghe, Cáp Sạc}
Khách C: mua {Pin Dự Phòng, Tai Nghe}

Gợi ý cho C: 
  - Điện Thoại (vì C mua Pin Dự Phòng & Tai Nghe, cách người mua Điện Thoại tương tự)
  - Cáp Sạc (vì tương tự với Điện Thoại)
```

#### Tham Số Chính

| Tham Số | Giá Trị | Ý Nghĩa |
|---|---|---|
| `half_life_days` | 7 | Giảm trọng số theo thời gian: mua cách đây 7 ngày = 0.5 điểm so với mua hôm nay |
| `input_scale` | `log` | log(1 + x) thay vì x — chống skew từ mua sỉ |
| `min_buyers_per_product` | 3 | Chỉ gợi ý sản phẩm có ≥ 3 người mua (loại hàng quá hiếm) |

#### Ưu Điểm

✅ Khám phá tốt — khách cấu tạo giống nhau thích những thứ giống nhau  
✅ Không cần dữ liệu đặc trưng sản phẩm chi tiết  
✅ Có thể phát hiện xu hướng ẩn (khách không biết mình thích)

#### Hạn Chế

❌ **User cold-start**: Khách mới (0 lần mua) → không có vector → không thể tính toán  
❌ **Item cold-start**: Sản phẩm mới (0 người mua) → không xuất hiện trong ma trận  
❌ **Sparsity**: Ma trận thưa (hầu hết khách chỉ mua 0,01% sản phẩm)

---

### 3.2 Content-Based Filtering

#### Nguyên Lý

**CB dựa trên giả định**: Nếu khách thích **Danh Mục X + Hãng Y + Tầm Giá Z**, họ sẽ thích mọi sản phẩm có cùng đặc trưng.

**Cách hoạt động**:
1. Định nghĩa **đặc trưng sản phẩm**: danh mục gốc, hãng, tầm giá
2. Xây dựng **hồ sơ khách**: phân phối xác suất trên mỗi đặc trưng (từ lịch sử mua + onboarding)
3. Tính điểm sản phẩm = tích vô hướng(hồ sơ khách, vector sản phẩm)

#### Ví Dụ Cụ Thể

```
Khách D (lịch sử mua): 
  - 60% Danh Mục "Điện Tử"
  - 70% Hãng "Samsung"
  - 80% Tầm Giá "5-15 triệu"

Gợi ý sản phẩm:
  - Tai Nghe Samsung (Điện Tử, 7 triệu) → điểm cao
  - Quạt Samsung (Điện Tử, 2 triệu) → điểm trung bình (tầm giá khác)
  - Ố Đĩa Toshiba (Điện Tử, 12 triệu) → điểm thấp (hãng khác)
```

#### Tín Hiệu

| Tín Hiệu | Ý Nghĩa | Ưu / Hạn |
|---|---|---|
| Lịch sử mua | Đã mua sản phẩm nào → thích danh mục/hãng/giá đó | ✅ Chính xác ✅ Dễ lấy |
| Onboarding | Khách chọn sở thích khi đăng ký | ✅ Có ngay cho khách mới ❌ Khách thường bỏ qua |
| Hành vi duyệt | Khách xem / thêm giỏ / yêu thích | ✅ Tín hiệu mạnh ❌ Chưa có dữ liệu thật |

#### Ưu Điểm

✅ Xử lý **user cold-start** tốt (chỉ cần onboarding)  
✅ Xử lý **item cold-start** tốt (chỉ cần biết đặc trưng)  
✅ Giải thích được: "vì bạn thích Samsung"

#### Hạn Chế

❌ **Item cold-start thực sự**: Sản phẩm mới chưa được admin đưa vào danh sách ứng viên → bị ẩn  
❌ **Nghèo tín hiệu**: Nếu chỉ có 3 đặc trưng cơ bản, không phát hiện được xu hướng ẩn  
❌ **Serendipity thấp**: Khách chỉ được gợi ý cái "có thể họ thích", hiếm khi bất ngờ tốt

---

### 3.3 Kênh Mua Lại (Repeat Model)

#### Nguyên Lý

**Repeat dựa trên giả định**: Khách có xu hướng mua **lại** những sản phẩm cần thay thế (pin, mực, thức ăn) hoặc yêu thích (sách, nhạc).

**Cách hoạt động**:
```
rep(u, i) = Σ_{mỗi lần khách u mua sản phẩm i}  0.5^(ngày_từ_khi_mua / half_life)
```

- Mỗi **lần mua được đếm riêng** (không phải tổng số lượng lần cuối)
- Độ gần đây được tính bằng **time decay** (cùng cách với CF)
- Mua cách đây **7 ngày = 50% trọng số** so với mua hôm nay

#### Ví Dụ Cụ Thể

```
Khách E mua Pin Dự Phòng:
  - Lần 1: 30 ngày trước → 0.5^(30/7) ≈ 0.10
  - Lần 2: 14 ngày trước → 0.5^(14/7) = 0.25
  - Lần 3: 2 ngày trước  → 0.5^(2/7) ≈ 0.82
  
  Tổng rep = 0.10 + 0.25 + 0.82 = 1.17

Gợi ý: Pin Dự Phòng có điểm repeat cao → có thể đó sản phẩm mua lại regular
```

#### Ưu Điểm

✅ Dự đoán rất chính xác cho sản phẩm mua lại  
✅ Không cần dữ liệu đặc trưng phức tạp  
✅ Sử dụng tín hiệu mạnh (lần mua trước → sẽ mua lại)

#### Hạn Chế

❌ **Chỉ hoạt động cho khách cũ**: Khách mới (0 lần mua) → rep = 0  
❌ **Khám phá = 0**: Chỉ gợi ý cái đã mua, không gợi ý cái mới

---

### 3.4 Công Thức Trộn Hybrid

#### Công Thức

```
final(u, i) = α · ĉf(u, i) + (1 − α) · ĉb(u, i) + γ · rêp(u, i)

với:
  α = n_items / (n_items + k)
  
Giải thích:
  - α: trọng số CF — càng nhiều lịch sử (n_items) càng tin CF
  - ĉf, ĉb, rêp: điểm chuẩn hóa [0,1] của mỗi kênh
  - γ: trọng số kênh mua lại (không phụ thuộc n_items)
```

#### Ví Dụ

```
Khách F có 10 sản phẩm trong lịch sử (n_items = 10), k = 5:
  α = 10 / (10 + 5) = 0.67

Sản phẩm G:
  ĉf = 0.8  (khách giống F cũng mua)
  ĉb = 0.3  (không khớp sở thích onboarding)
  rêp = 0.5 (F mua lại 50% tần suất)
  γ = 1.0

  final = 0.67 × 0.8 + (1 − 0.67) × 0.3 + 1.0 × 0.5
        = 0.536 + 0.099 + 0.5
        = 1.135 (sau chuẩn hóa lại [0,1])
```

#### Trọng Số Thích Ứng

| Tình Huống | α | Ý Nghĩa | Kênh Chiến Thắng |
|---|---|---|---|
| Khách mới (n=0) | 0 | Không tin CF | Content-Based |
| Khách ít lịch sử (n=1-2) | 0.17-0.29 | Tin CB hơn | Content-Based + Repeat |
| Khách nhiều lịch sử (n=10+) | 0.67+ | Tin CF hơn | Item-CF + Repeat |

---

## 4. Dữ Liệu Đầu Vào

### 4.1 Nguồn Dữ Liệu

Tất cả dữ liệu được **đọc từ ClickHouse** (schema `serving`) mỗi 5 phút:

| Bảng | Dòng | Mục Đích |
|---|---|---|
| `processed_data_for_AI_rec` | ~4M | Tập train CF (cặp khách-sản phẩm đã lọc) |
| `product_features` | ~6K | Đặc trưng nội dung (~20 ứng viên/ô tối đa) |
| `purchase_events_for_AI_rec` | ~4M | Lịch sử mua theo đơn (kênh repeat) |
| `customer_preference_signals` | ~1K | Sở thích onboarding (danh mục/hãng/giá) |
| `customer_product_events` | 0 | Tín hiệu hành vi (hiện không có dữ liệu thật) |

### 4.2 Luồng Dữ Liệu

```
Postgres (Ecommerce)
  ↓ CDC (Debezium/Kafka)
MinIO (Parquet files)
  ↓ ClickHouse Staging
fact_orders_detail, dim_products, dim_categories, dim_brands
  ↓ dbt transform (incremental)
ClickHouse serving.*
  ↓ HTTP SELECT (tài khoản ai_rec)
AI-Rec Service
  ↓ train lại mỗi 5 phút
HybridRecommender (ma trận + model)
  ↓ precompute cache + lưu đĩa
Ready for GET /api/v1/recommend/*
```

### 4.3 Độ Trễ Từ Đầu Đến Cuối

```
Khách mua hàng ở frontend
  │
  ├─ 0-1s: Thêm vào giỏ (analytics.user_events)
  │
  ├─ 5-60s: CDC Kafka → MinIO Parquet (trung bình 30s)
  │
  ├─ 1-5m: ClickHouse staging + dbt transform
  │
  └─ 5-10m: Tận cùng → khách phía AI-Rec
  
  Tổng: ~10-20 phút từ mua → gợi ý được cập nhật
```

---

## 5. Luồng Vận Hành

### 5.1 Chu Kỳ Train

```
┌─ Khởi động ─┐
│             │
├─ Khởi tạo model từ đĩa (nhanh)
├─ Delay 20s (chờ CDC + dbt chạy xong)
├─ Chu kỳ train:
│  ├─ Tải dữ liệu từ ClickHouse (2-5s)
│  ├─ Train Item-CF (5-15s)
│  ├─ Train Content-Based (3-10s)
│  ├─ Train Repeat Model (1-2s)
│  ├─ Trộn Hybrid (1-2s)
│  ├─ Precompute cache (30-60s, có giới hạn)
│  ├─ Lưu model ra đĩa (1-2s)
│  ├─ Atomic swap bản cũ ↔ bản mới
│  └─ Đợi 300s (5 phút) → lặp lại
│
└─ Lỗi không chết → giữ bản cũ → chờ chu kỳ sau thử lại
```

**Tổng thời gian / chu kỳ**: ~45-90s

### 5.2 Phục Vụ Gợi Ý

```
Request: GET /api/v1/recommend/customer/CUST_0001?top_k=10
  │
  ├─ Chụp bundle hiện tại (atomic snapshot)
  │
  ├─ Kiểm tra cache:
  │  ├─ Có → trả ngay (~0.1ms)
  │  └─ Không → tính tại chỗ (~5-50ms)
  │
  ├─ Ranking:
  │  ├─ Trừ sản phẩm đã mua (nếu allow_repeat=False)
  │  ├─ Trừ sản phẩm "không quan tâm" (lọc cứng)
  │  ├─ Tính final = α·cf + (1-α)·cb + γ·rep
  │  ├─ Sắp xếp, lấy top-K
  │  └─ Gán lý do (reason): cf / content / repeat / popular
  │
  └─ Response: [{product_id, reason}, ...]
```

**Tổng độ trễ**: < 200ms (p95)

### 5.3 Xử Lý Các Case Biên

#### User Cold-Start (Khách Mới)

| Case | Xử Lý | Kết Quả |
|---|---|---|
| Khách mới, không onboarding, không hành vi | final = 0 → trả Popular | reason: `popular` |
| Khách mới + onboarding (chọn danh mục) | final = cb > 0 → trả top CB | reason: `content` |
| Khách mới + hành vi duyệt (nếu bật) | Behavior → CF matrix → final > 0 | reason: `cf` |

#### Item Cold-Start (Sản Phẩm Mới)

| Case | Xử Lý |
|---|---|
| Sản phẩm mới, không ai mua | Loại khỏi CF (~3 người mua threshold) |
| Sản phẩm mới, có trong product_features | Có thể được gợi ý qua CB (nếu khớp onboarding) |
| Sản phẩm mới, không trong product_features | Bị ẩn (chưa được admin thêm vào ứng viên) |

#### Sản Phẩm Đã Mua

| Chính Sách | Ý Nghĩa | Tác Động |
|---|---|---|
| `allow_repeat=True` | Có thể gợi ý lại mon đã mua | Kênh mua lại có thể lọt top |
| `allow_repeat=False` | Chỉ gợi ý sản phẩm mới | Khám phá ↑, mua lại ↓ |

---

## 6. Chỉ Số Đánh Giá

### 6.1 Định Nghĩa

| Chỉ Số | Công Thức | Ý Nghĩa |
|---|---|---|
| **Precision@K** | # đúng / K | Tỷ lệ gợi ý đúng trong top-K |
| **Recall@K** | # đúng / tổng sản phẩm khách mua | Phần trăm sản phẩm khách mua được gợi ý |
| **HitRate@K** | tỷ lệ khách ≥1 sản phẩm đúng | Tỷ lệ khách được gợi ý tốt |
| **NDCG@K** | Ranked metric với trọng số vị trí | Xếp hạng tốt (vị trí đầu cao giá trị) |
| **Coverage** | # sản phẩm duy nhất gợi ý / tổng | Độ đa dạng danh sách ứng viên |

### 6.2 Tách Bài Toán

Vì 63% test là sản phẩm đã mua, ta tách đánh giá thành 3 bài toán:

| Bài Toán | Ground Truth | Ý Nghĩa |
|---|---|---|
| **overall** | Mọi sản phẩm khách mua | Tổng thể |
| **discovery** | Chỉ sản phẩm CHƯA từng mua | Khám phá mới |
| **repurchase** | Chỉ sản phẩm ĐÃ từng mua | Mua lại |

---

## 7. Tham Số Hiện Tại

### 7.1 Cấu Hình Sản Phẩm (01/10/2026)

| Tham Số | Giá Trị | Lý Do Chọn |
|---|---|---|
| `half_life_days` | 7 | Validation: NDCG@10 +0.055 so với 30 ngày |
| `cf_input_scale` | `log` | log(1+x) chống skew từ mua sỉ |
| `repeat_score` | `order_freq` | Tần suất đơn tốt hơn cách cũ (tổng số lượng) |
| `cf_shrink_k` | 0 | Khách cũ dùng CF thuần, khách mới dùng CB |
| `repeat_weight (γ)` | 1.0 | Ràng buộc: 2-3 sản phẩm đã mua trong top-10 |
| `allow_repeat` | True | Cho phép gợi ý sản phẩm đã mua (mua lại) |
| `train_interval_seconds` | 300 | Train lại mỗi 5 phút |
| `precompute_top_k` | 20 | Tính sẵn top-20 cho khách đã biết |
| `precompute_budget_seconds` | 60 | Trân thời gian tính sẵn |

### 7.2 Các Tham Số Khác

| Biến Môi Trường | Mặc Định | Ý Nghĩa |
|---|---|---|
| `CLICKHOUSE_URL` | — | Endpoint HTTP ClickHouse |
| `CLICKHOUSE_USER` | `ai_rec` | Tài khoản chỉ SELECT |
| `CLICKHOUSE_PASSWORD` | — | Mật khẩu (từ `.env`) |
| `CF_BEHAVIOR_MODE` | `none` | Tín hiệu hành vi (off/count/dwell/dwell+cart) |
| `CB_ONBOARDING_PSEUDO_COUNT` | 1 | 1 lựa chọn onboarding = 1 lần mua |

---

## 8. Kết Quả Benchmark

### 8.1 Hiệu Suất Trên Test (01/10/2026)

| Bài Toán | Chỉ Số | Giá Trị | Cách Đây | Δ |
|---|---|---|---|---|
| **Overall** | NDCG@10 | 0.356 | 0.309 | **+0.047** [+0.018; +0.074] |
| | Precision@10 | 0.149 | 0.130 | +0.019 |
| | HitRate@10 | 0.790 | 0.767 | +0.023 |
| **Discovery** | NDCG@10 | 0.267 | 0.258 | +0.008 |
| | Coverage | 68 | 73 | −5 |
| **Repurchase** | NDCG@10 | 0.332 | 0.264 | **+0.068** [+0.029; +0.106] |

### 8.2 So Sánh Với Baseline

| Mô Hình | Discovery NDCG@10 | vs Item-CF |
|---|---|---|
| Most-Popular | 0.148 | −0.203 |
| Item-CF (cũ) | 0.350 | — |
| EASE^R | 0.359 | +0.009 |
| iALS | 0.373 | +0.022 |
| **Item-CF (half-life 7, log)** | **0.377** | **+0.026** |

**Kết luận**: Item-CF sau tinh chỉnh không thua baseline mạnh → lựa chọn có cơ sở

### 8.3 Độ Bền

Hai cửa sổ trước validation (15/09 15:29 → 16/09 14:36):

| Bài Toán | Δ so với trước | CI 95% |
|---|---|---|
| Overall | +0.100 | [+0.075; +0.126] |
| Discovery | +0.013 | [−0.007; +0.033] |

---

## 9. Những Lợi Thế & Hạn Chế

### 9.1 Lợi Thế

| Lợi Thế | Chi Tiết |
|---|---|
| **Hybrid** | Kết hợp 3 kênh → mỗi khách được xử lý tối ưu |
| **Thích Ứng** | Trọng số α thay đổi theo lịch sử khách |
| **Độ Trễ Thấp** | < 200ms p95, cache precompute |
| **Không Chết** | Fallback chain, lỗi từng nguồn không ảnh hưởng |
| **Giải Thích Được** | Mỗi gợi ý kèm `reason` (cf/content/repeat/popular) |
| **Tinh Chỉnh Trên Validation** | Tham số chọn trên 1.920 bộ với bootstrap CI 95% |

### 9.2 Hạn Chế

| Hạn Chế | Lý Do | Dự Phòng |
|---|---|---|
| **User Cold-Start** | Khách mới → không có lịch sử → CF = 0 | Onboarding, Content-Based |
| **Item Cold-Start** | Sản phẩm mới < 3 người mua | Content-Based nếu có đặc trưng |
| **Dữ Liệu Seed** | Dữ liệu huấn luyện là sinh ngẫu nhiên | Giữ validate để chờ dữ liệu thật |
| **Behavior Phụ Tắt** | Chưa có dữ liệu view/click thật | Sẵn sàng thêm khi có dữ liệu |
| **Sparsity** | 234 khách × 73 sản phẩm = 0,14% ma trận | CF không còn quá thưa với ClickHouse |

---

## 10. Hướng Phát Triển Tiếp Theo

### 10.1 Ngắn Hạn (1-2 tuần)

- [ ] **Bật tín hiệu hành vi phụ** khi có dữ liệu thật (view/click/dwell)
- [ ] **Category-Aware Half-Life**: Sử dụng half-life riêng cho từng danh mục (cosmetics vs laptop)
- [ ] **A/B Test**: So sánh cấu hình hiện tại với nhánh thử nghiệm trên production
- [ ] **Monitoring Dashboard**: Track NDCG, cache hit rate, train time qua Prometheus/Grafana

### 10.2 Trung Hạn (1 tháng)

- [ ] **Matrix Factorization**: Thử iALS hoặc factorization machines nếu dữ liệu lớn hơn
- [ ] **Graph Neural Networks**: GNN trên user-product graph (optional)
- [ ] **Contextual Bandits**: Thử Contextual Thompson Sampling để online learning
- [ ] **Diverse Recommendations**: Lọc KNN để tăng diversity trong top-K

### 10.3 Dài Hạn (2+ tháng)

- [ ] **Real-Time Inference**: Stream processing từ Kafka + model serving (Ray/vLLM)
- [ ] **Multi-Armed Bandit**: Exploration-exploitation trade-off
- [ ] **Causal Inference**: Đánh giá tác động thực của gợi ý (nicht chỉ correlation)
- [ ] **LLM Integration**: Gợi ý kèm mô tả AI-generated (nếu có LLM)

---

## 11. Tài Liệu Tham Khảo

### 11.1 Tài Liệu Trong Dự Án

1. **`domain.md`** — Mô tả domain, dữ liệu, schema serving
2. **`item-based.md`** — Chi tiết toán học Item-CF, cosine similarity, time decay
3. **`content-based.md`** — Chi tiết Content-Based, onboarding, blocked items
4. **`repeat-channel.md`** — Chi tiết Repeat Model, tần suất đơn, half-life
5. **`hybrid.md`** — Công thức trộn, trọng số thích ứng, ranking
6. **`service-flow.md`** — Kiến trúc service, lifespan, train loop, health check
7. **`evaluation/README.md`** — Giao thức đánh giá, benchmark, khoảng tin cậy

### 11.2 Tài Liệu Học Thuật

1. **Sarwar, B., et al. (2001)**. Item-based collaborative filtering recommendation algorithms. *WWW '01*.
2. **Pazzani, M. J., & Billsus, D. (2007)**. Content-based recommendation systems. *The Adaptive Web*.
3. **Burke, R. (2002)**. Hybrid recommender systems: Survey and experiments. *UMUAI*, 12(4).
4. **Anderson, A., et al. (2014)**. The dynamics of repeat consumption. *WWW '14*.
5. **Bhagat, R., et al. (2018)**. Buy It Again: Modeling repeat purchase recommendations. *KDD '18*.
6. **Hu, Y., et al. (2008)**. Collaborative filtering for implicit feedback datasets. *ICDM '08*.
7. **Campos, P. G., et al. (2014)**. Time-aware recommender systems: A comprehensive survey. *UMUAI*.

### 11.3 Công Cụ & Thư Viện

| Công Cụ | Vai Trò |
|---|---|
| **FastAPI** | REST API server |
| **NumPy + SciPy** | Ma trận thưa, cosine similarity |
| **Pandas** | Xử lý dataframe |
| **Joblib** | Lưu/nạp model dạng binary |
| **ClickHouse** | Data warehouse |
| **dbt** | Transform logic |

---

## Kết Luận

Hệ thống AI-Rec là một **mô hình hybrid hiện đại** kết hợp ưu điểm của ba kênh gợi ý:
- **Item-CF** cho khám phá (collaborative signal)
- **Content-Based** cho onboarding & item cold-start (content signal)
- **Repeat Model** cho mua lại (temporal signal)

Với **tham số được tinh chỉnh trên validation** và **benchmark so sánh với baseline mạnh**, mô hình này đạt hiệu suất **NDCG@10 = 0.356** (khám phá 0.267 + mua lại 0.332) — một **bước tiến +0.047** so với phiên bản trước.

Hệ thống được thiết kế để:
- ✅ Phục vụ real-time với độ trễ < 200ms
- ✅ Không im lặng khi lỗi (fallback dự phòng)
- ✅ Tự train lại định kỳ mà không cần can thiệp
- ✅ Giải thích được mỗi gợi ý (reason field)

Tiếp theo, dự án sẽ tích hợp tín hiệu hành vi thực từ client (view/click/dwell) và thử nghiệm các mô hình tiên tiến hơn trên dữ liệu production.

---

**Liên hệ & Hỗ Trợ**: Xem `service-flow.md` §Health Endpoint để monitor trạng thái service, hoặc `evaluation/README.md` để tái lập benchmark.
