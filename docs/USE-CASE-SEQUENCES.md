# Sơ đồ trình tự hệ thống Getshopy

Các sơ đồ được nhóm theo luồng xử lý từ [đặc tả 53 use case](USE-CASES.docx). Một sơ đồ có thể bao gồm nhiều use case khi chúng dùng chung thành phần hoặc cùng tham gia một quy trình. Các tên thao tác không có đường dẫn HTTP thể hiện lời gọi ở mức nghiệp vụ. Có thể sao chép từng khối Mermaid để dựng hình riêng.

PostgreSQL lưu giao dịch, tài khoản và danh mục. ClickHouse phục vụ truy vấn phân tích và cung cấp dữ liệu huấn luyện. AI-Rec xử lý gợi ý cá nhân hóa, AI-Bot xử lý tìm kiếm và hội thoại, còn AI Next Week cung cấp API dự đoán mua lại riêng.

## 1. Tìm kiếm theo từ khóa và qua AI

Use case liên quan: `UC-B2C-01`, `UC-B2C-02`, `UC-B2C-03`, `UC-B2C-04`, `UC-INT-04`.

```mermaid
sequenceDiagram
    autonumber
    actor U as Khách mua sắm
    participant UI as UI cửa hàng
    participant BE as Backend
    participant BOT as AI-Bot
    participant M as Nhà cung cấp AI
    participant PG as PostgreSQL
    U->>UI: Nhập từ khóa, mô tả, ảnh hoặc ghi âm
    alt Tìm bằng từ khóa
        UI->>BE: GET /api/b2c/products với từ khóa và bộ lọc
        BE->>PG: Truy vấn danh mục theo điều kiện
        PG-->>BE: Danh sách sản phẩm
    else Tìm theo mô tả, ảnh hoặc giọng nói
        opt Khách dùng giọng nói
            UI->>BE: POST /api/ai/transcribe
            BE->>BOT: Chuyển tiếp bản ghi âm
            BOT->>M: Yêu cầu nhận dạng giọng nói nếu được cấu hình
            M-->>BOT: Văn bản nhận dạng
            BOT-->>BE: Kết quả nhận dạng
            BE-->>UI: Văn bản làm đầu vào tìm kiếm
        end
        UI->>BE: Gửi mô tả hoặc ảnh đến API tìm kiếm tương ứng
        BE->>BOT: Chuyển tiếp yêu cầu tìm kiếm
        opt Luồng cần suy luận qua nhà cung cấp
            BOT->>M: Phân tích mô tả hoặc ảnh
            M-->>BOT: Tín hiệu dùng để tìm kiếm
        end
        BOT->>PG: Tra cứu sản phẩm theo tín hiệu tìm được
        PG-->>BOT: Sản phẩm phù hợp hoặc danh sách rỗng
        BOT-->>BE: Kết quả tìm kiếm
    end
    BE-->>UI: Kết quả hoặc lỗi của yêu cầu
    UI-->>U: Hiển thị kết quả hoặc thông báo
```

## 2. So sánh sản phẩm và trợ lý mua sắm

Use case liên quan: `UC-B2C-05`, `UC-B2C-06`, `UC-INT-04`.

```mermaid
sequenceDiagram
    autonumber
    actor U as Khách mua sắm
    participant UI as UI cửa hàng
    participant BE as Backend
    participant BOT as AI-Bot
    participant PG as PostgreSQL
    participant M as Nhà cung cấp AI
    alt So sánh sản phẩm
        U->>UI: Chọn sản phẩm để so sánh
        UI-->>U: Hiển thị thông số cạnh nhau
        opt Khách yêu cầu tư vấn
            U->>UI: Gửi nhu cầu sử dụng
            UI->>BE: POST /api/b2c/compare-advice
            BE->>BOT: Chuyển tiếp sản phẩm và nhu cầu
            BOT->>PG: Nạp thông tin sản phẩm cần đối chiếu
            PG-->>BOT: Thông số hoặc kết quả không tìm thấy
            opt Dữ liệu phù hợp để tư vấn
                BOT->>M: Yêu cầu tư vấn dựa trên thông số
                M-->>BOT: Kết quả suy luận
            end
            BOT-->>BE: Tư vấn hoặc lỗi
            BE-->>UI: Kết quả tư vấn
        end
    else Trò chuyện với trợ lý
        U->>UI: Gửi câu hỏi
        UI->>BE: POST /api/b2c/chat
        BE->>BOT: Chuyển tiếp câu hỏi và ngữ cảnh
        opt Cần tra cứu dữ liệu
            BOT->>PG: Tìm sản phẩm hoặc thông tin liên quan
            PG-->>BOT: Ngữ cảnh tra cứu
        end
        opt Cần gọi mô hình
            BOT->>M: Yêu cầu phân tích hoặc sinh câu trả lời
            M-->>BOT: Kết quả hoặc lỗi mô hình
        end
        BOT-->>BE: Câu trả lời hoặc phản hồi dự phòng
        BE-->>UI: Nội dung hội thoại
        UI-->>U: Hiển thị câu trả lời
    end
```

## 3. Đăng ký và đăng nhập

Use case liên quan: `UC-B2C-07`, `UC-B2C-08`, `UC-ADM-01`, `UC-INT-02`.

```mermaid
sequenceDiagram
    autonumber
    actor U as Khách hoặc quản trị viên
    participant UI as UI Getshopy
    participant BE as Backend
    participant PG as PostgreSQL
    participant G as Google
    alt Đăng ký khách hàng
        U->>UI: Nhập thông tin và gửi đăng ký
        UI->>BE: POST /api/b2c/auth/register
        BE->>PG: Kiểm tra email đã được sử dụng
        PG-->>BE: Kết quả tra cứu
        opt Dữ liệu hợp lệ và email chưa dùng
            BE->>BE: Băm mật khẩu
            BE->>PG: Tạo tài khoản khách hàng
            PG-->>BE: Tài khoản đã lưu
        end
    else Đăng nhập bằng mật khẩu
        U->>UI: Nhập thông tin đăng nhập
        UI->>BE: Gọi API đăng nhập khách hoặc quản trị
        BE->>PG: Tra cứu tài khoản theo nhóm người dùng
        PG-->>BE: Thông tin dùng để xác thực
        BE->>BE: Kiểm tra mật khẩu và điều kiện cấp phiên
    else Đăng nhập Google
        U->>UI: Chọn đăng nhập bằng Google
        UI->>G: Xác thực người dùng
        G-->>UI: Token định danh
        UI->>BE: POST /api/b2c/auth/social
        BE->>G: Xác minh token bằng thư viện Google
        G-->>BE: Thông tin xác minh
        opt Token và email hợp lệ
            BE->>PG: Tra cứu, tạo hoặc liên kết tài khoản
            PG-->>BE: Thông tin khách hàng
        end
    end
    alt Thành công
        BE-->>UI: Token phiên và thông tin tài khoản
        UI-->>U: Mở khu vực tương ứng
    else Dữ liệu sai hoặc không đủ điều kiện
        BE-->>UI: Lỗi xác thực hoặc lỗi dữ liệu
        UI-->>U: Hiển thị thông báo
    end
```

## 4. Khôi phục mật khẩu và gửi email

Use case liên quan: `UC-B2C-09`, `UC-INT-03`.

```mermaid
sequenceDiagram
    autonumber
    actor U as Khách hàng
    participant UI as UI cửa hàng
    participant BE as Backend
    participant PG as PostgreSQL
    participant S as Máy chủ SMTP
    participant R as Redis
    U->>UI: Yêu cầu mã xác nhận theo email
    UI->>BE: POST /api/b2c/auth/forgot-password
    BE->>R: Kiểm tra giới hạn gửi mã
    BE->>PG: Tra cứu tài khoản
    PG-->>BE: Kết quả tra cứu
    opt Tài khoản đủ điều kiện gửi mã
        BE->>R: Lưu thông tin OTP có thời hạn
        BE->>S: Gửi email chứa OTP
        S-->>BE: Kết quả gửi
    end
    BE-->>UI: Phản hồi yêu cầu khôi phục
    U->>UI: Nhập mã nhận được và mật khẩu mới
    UI->>BE: POST /api/b2c/auth/reset-password
    BE->>R: Kiểm tra OTP, thời hạn và số lần thử
    alt OTP hợp lệ
        BE->>PG: Lưu mật khẩu đã băm
        BE-->>UI: Đổi mật khẩu thành công
    else OTP sai, hết hạn hoặc bị khóa
        BE-->>UI: Từ chối yêu cầu đặt lại
    end
```

## 5. Giỏ hàng, hồ sơ và đánh giá

Use case liên quan: `UC-B2C-10`, `UC-B2C-11`, `UC-B2C-14`.

```mermaid
sequenceDiagram
    autonumber
    actor U as Khách mua sắm
    participant UI as UI cửa hàng
    participant LS as Lưu trữ trình duyệt
    participant BE as Backend
    participant PG as PostgreSQL
    alt Quản lý giỏ hàng
        U->>UI: Thêm biến thể, đổi số lượng hoặc xóa dòng
        UI->>LS: Lưu trạng thái giỏ
        UI-->>U: Hiển thị giỏ đã cập nhật
    else Xem hồ sơ và quản lý phiên
        U->>UI: Mở trang tài khoản
        UI->>BE: GET /api/b2c/me
        BE->>PG: Đọc hồ sơ khách hàng đã xác thực
        PG-->>BE: Hồ sơ tài khoản
        BE-->>UI: Dữ liệu hồ sơ
        opt Khách chọn đặt mật khẩu
            UI->>BE: POST /api/b2c/auth/set-password
            BE->>PG: Cập nhật mật khẩu theo yêu cầu hợp lệ
            BE-->>UI: Kết quả cập nhật
        end
        opt Khách chọn đăng xuất
            UI->>LS: Xóa thông tin phiên
        end
    else Gửi đánh giá
        U->>UI: Chọn số sao và nhập nhận xét
        UI->>BE: POST /api/b2c/products/{id}/reviews
        alt Đủ điểm và nhận xét
            BE->>PG: Ghi đánh giá
            BE-->>UI: Kết quả lưu
        else Thiếu thông tin
            BE-->>UI: Báo dữ liệu không hợp lệ
        end
    end
```

## 6. Đặt hàng, thanh toán và thông báo SePay

Use case liên quan: `UC-B2C-12`, `UC-INT-01`.

```mermaid
sequenceDiagram
    autonumber
    actor U as Khách hàng
    participant UI as UI cửa hàng
    participant BE as Backend
    participant PG as PostgreSQL
    participant S as SePay
    U->>UI: Chọn địa chỉ, ưu đãi và phương thức thanh toán
    UI->>BE: POST /api/b2c/checkout
    BE->>PG: Đọc giá, điều kiện ưu đãi và tồn kho
    PG-->>BE: Dữ liệu để kiểm tra đơn
    alt Đơn không đủ điều kiện
        BE-->>UI: Trả lỗi về dữ liệu, ưu đãi hoặc tồn kho
    else Thanh toán COD
        BE->>PG: Tạo đơn đã xác nhận và ghi nhận xuất tồn kho
        PG-->>BE: Đơn đã lưu
        BE-->>UI: Thông tin xác nhận đơn COD
    else Chuyển khoản VietQR
        BE->>PG: Tạo đơn chờ thanh toán và giữ chỗ kho
        PG-->>BE: Đơn đã lưu
        BE-->>UI: Mã QR và thông tin chuyển khoản
        UI-->>U: Hiển thị mã QR
        Note over U,S: Khách thực hiện chuyển khoản qua ứng dụng ngân hàng
        opt SePay ghi nhận giao dịch
            S->>BE: POST /api/payment/webhook/sepay
            alt Thông báo không hợp lệ
                BE-->>S: Từ chối thông báo
            else Thông báo hợp lệ
                BE->>PG: Ghi nhận giao dịch và đối soát đơn
                alt Giao dịch khớp và đủ điều kiện
                    BE->>PG: Cập nhật thanh toán và chốt giữ chỗ
                else Cần kiểm tra thêm
                    BE->>PG: Ghi trạng thái đối soát
                end
                BE-->>S: Phản hồi tiếp nhận
            end
        end
        loop Khi hộp thanh toán còn theo dõi
            UI->>BE: GET /api/b2c/orders/{id}/payment-status
            BE->>PG: Đọc trạng thái đơn thuộc khách hàng
            PG-->>BE: Trạng thái hiện tại
            BE-->>UI: Trạng thái thanh toán
        end
    end
    opt Đơn chờ chuyển khoản hết hạn
        BE->>PG: Đóng đơn quá hạn và giải phóng giữ chỗ theo trạng thái
    end
```

## 7. Theo dõi đơn, đổi COD, hủy và tải hóa đơn

Use case liên quan: `UC-B2C-12`, `UC-B2C-13`, `UC-INT-05`.

```mermaid
sequenceDiagram
    autonumber
    actor U as Khách hàng
    participant UI as UI cửa hàng
    participant BE as Backend
    participant PG as PostgreSQL
    participant MAP as Dịch vụ bản đồ
    U->>UI: Mở trang lịch sử mua hàng
    UI->>BE: GET /api/b2c/orders/me
    BE->>PG: Đọc đơn thuộc tài khoản
    PG-->>BE: Lịch sử và chi tiết đơn
    BE-->>UI: Danh sách đơn
    alt Theo dõi trên bản đồ
        UI->>MAP: Tải các ô bản đồ
        MAP-->>UI: Dữ liệu lớp nền
        UI-->>U: Hiển thị tiến độ và chuyển động mô phỏng
    else Yêu cầu đổi sang COD hoặc hủy đơn
        U->>UI: Chọn thao tác trên đơn
        UI->>BE: POST switch-to-cod hoặc cancel cho đơn đã chọn
        BE->>PG: Kiểm tra quyền sở hữu và trạng thái đơn
        alt Đủ điều kiện
            BE->>PG: Cập nhật đơn và tồn kho theo thao tác
            BE-->>UI: Trạng thái đơn mới
        else Yêu cầu bị từ chối
            BE-->>UI: Thông báo lỗi tương ứng
        end
    else Tải hóa đơn PDF
        U->>UI: Chọn tải PDF tại đơn có tùy chọn
        UI->>UI: Tạo PDF từ thông tin đơn đang hiển thị
        UI-->>U: Tải tệp PDF
    end
```

## 8. Gợi ý cá nhân hóa trên trang chủ

Use case liên quan: `UC-B2C-15`, `UC-AI-03`.

```mermaid
sequenceDiagram
    autonumber
    actor U as Khách hàng
    participant UI as UI trang chủ
    participant BE as Backend
    participant PG as PostgreSQL
    participant CH as ClickHouse
    participant REC as AI-Rec
    U->>UI: Mở trang chủ
    UI->>BE: GET /api/b2c/recommendations với token nếu có
    BE->>BE: Xác định khách hàng từ phiên
    opt Có khách hàng, AI-Rec đã cấu hình và cần thêm gợi ý
        BE->>PG: Đọc lượt mua và dữ liệu khách liên quan
        PG-->>BE: Tín hiệu mua hàng
        opt Bật sử dụng tín hiệu hành vi
            BE->>CH: Truy vấn hành vi gần đây
            CH-->>BE: Tín hiệu hành vi nếu khả dụng
        end
        alt Có đầu vào suy luận thời gian thực phù hợp
            BE->>REC: Gọi realtime-behavior hoặc realtime
            REC-->>BE: Sản phẩm xếp hạng hoặc lỗi
        else Dùng kết quả đã tính
            BE->>REC: GET gợi ý theo mã khách hàng
            REC-->>BE: Sản phẩm xếp hạng hoặc danh sách rỗng
        end
    end
    BE->>PG: Lấy thông tin sản phẩm và bổ sung ứng viên theo quy tắc
    PG-->>BE: Sản phẩm có thể hiển thị
    BE-->>UI: Danh sách đề xuất
    opt Kết quả thiếu hoặc lỗi theo điều kiện giao diện
        UI->>BE: Yêu cầu danh sách bán chạy
        BE->>PG: Truy vấn sản phẩm bán chạy
        PG-->>BE: Danh sách bán chạy
        BE-->>UI: Kết quả dự phòng
    end
    UI-->>U: Hiển thị danh sách sản phẩm
```

## 9. Quản trị danh mục, khách hàng và đánh giá

Use case liên quan: `UC-ADM-02`, `UC-ADM-03`, `UC-ADM-04`, `UC-ADM-05`, `UC-ADM-06`, `UC-ADM-07`, `UC-INT-03`.

```mermaid
sequenceDiagram
    autonumber
    actor A as Quản trị viên
    participant UI as UI quản trị
    participant BE as Backend
    participant PG as PostgreSQL
    participant S as Máy chủ SMTP
    A->>UI: Mở danh sách cần quản lý
    UI->>BE: Gọi API B2B kèm token
    BE->>PG: Truy vấn dữ liệu theo phân hệ
    PG-->>BE: Danh sách hoặc hồ sơ
    BE-->>UI: Hiển thị dữ liệu
    A->>UI: Chọn thao tác và nhập thông tin
    UI->>BE: Gửi yêu cầu cập nhật theo phân hệ
    BE->>BE: Kiểm tra phiên quản trị và đầu vào
    alt Yêu cầu hợp lệ
        alt Chi nhánh, thương hiệu, sản phẩm hoặc flash sale
            BE->>PG: Tạo, cập nhật hoặc xóa bản ghi
        else Khách hàng
            BE->>PG: Tạo, sửa hồ sơ hoặc cập nhật trạng thái
            opt Tạo tài khoản có yêu cầu gửi email
                BE->>S: Gửi email chào mừng
            end
        else Phản hồi đánh giá
            BE->>PG: Lưu phản hồi cho đánh giá được chọn
        end
        PG-->>BE: Kết quả thực thi
        BE-->>UI: Trả kết quả thao tác
    else Thiếu quyền hoặc đầu vào sai
        BE-->>UI: Từ chối thay đổi
    end
```

## 10. Quản trị đơn hàng, giao nhận và thanh toán

Use case liên quan: `UC-ADM-08`, `UC-ADM-09`, `UC-ADM-10`, `UC-ADM-11`, `UC-ADM-13`, `UC-ADM-20`.

```mermaid
sequenceDiagram
    autonumber
    actor A as Quản trị viên
    participant UI as UI hoặc công cụ gọi API
    participant BE as Backend
    participant CH as ClickHouse
    participant PG as PostgreSQL
    A->>UI: Chọn chức năng tra cứu hoặc xử lý
    UI->>BE: Gửi yêu cầu kèm phiên quản trị
    alt Tra cứu đơn phân tích, giao nhận hoặc tổng hợp đối soát
        BE->>CH: Truy vấn danh sách đơn, SLA hoặc số liệu đối soát
        CH-->>BE: Dữ liệu phân tích
    else Xem hàng đợi thanh toán
        BE->>PG: Đọc giao dịch cần đối soát
        PG-->>BE: Các giao dịch trong hàng đợi
    else Xác nhận giao hàng hoặc ghi nhận hoàn tiền
        BE->>PG: Kiểm tra đơn hoặc giao dịch được chọn
        alt Trạng thái phù hợp
            BE->>PG: Ghi nhận đã giao hoặc đã xử lý hoàn tiền
            PG-->>BE: Trạng thái cập nhật
        else Sai trạng thái hoặc không tìm thấy
            BE->>BE: Tạo phản hồi từ chối
        end
    end
    BE-->>UI: Dữ liệu, kết quả thao tác hoặc lỗi
    UI-->>A: Hiển thị kết quả
```

## 11. Báo cáo, cảnh báo và phân tích hành vi

Use case liên quan: `UC-ADM-12`, `UC-ADM-14`, `UC-ADM-15`, `UC-ADM-16`.

```mermaid
sequenceDiagram
    autonumber
    actor A as Quản trị viên
    participant UI as UI quản trị
    participant BE as Backend
    participant CH as ClickHouse
    participant PG as PostgreSQL
    A->>UI: Mở dashboard, tài chính, cảnh báo hoặc hành vi
    UI->>BE: Yêu cầu chỉ số tương ứng
    BE->>BE: Kiểm tra phiên và tham số truy vấn
    BE->>CH: Truy vấn các bảng hoặc view phân tích phù hợp
    CH-->>BE: Chỉ số và dữ liệu tổng hợp
    opt Cần bổ sung thông tin sản phẩm cho thống kê hành vi
        BE->>PG: Tra cứu thông tin sản phẩm
        PG-->>BE: Dữ liệu bổ sung
    end
    BE-->>UI: Số liệu hoặc phản hồi lỗi
    UI-->>A: Hiển thị biểu đồ, báo cáo hoặc cảnh báo
```

## 12. Kiểm duyệt dữ liệu chatbot

Use case liên quan: `UC-ADM-17`.

```mermaid
sequenceDiagram
    autonumber
    actor A as Quản trị viên
    participant UI as UI quản trị chatbot
    participant BE as Backend
    participant PG as PostgreSQL
    A->>UI: Mở nhật ký hội thoại và chọn bộ lọc
    UI->>BE: GET /api/b2b/chat-logs hoặc stats
    BE->>PG: Truy vấn nhật ký và thống kê
    PG-->>BE: Danh sách hoặc số liệu
    BE-->>UI: Kết quả truy vấn
    A->>UI: Chọn hội thoại và nhập nhãn hiệu chỉnh
    UI->>BE: PUT /api/b2b/chat-logs/{id}/annotate
    alt Có nhãn hiệu chỉnh hợp lệ
        BE->>PG: Lưu nhãn cho nhật ký
        PG-->>BE: Kết quả lưu
        BE-->>UI: Xác nhận thao tác
    else Thiếu nhãn hiệu chỉnh
        BE-->>UI: Báo lỗi đầu vào
    end
```

## 13. Khởi tạo, đồng bộ CDC, dựng và đối soát dữ liệu

Use case liên quan: `UC-DATA-01`, `UC-DATA-02`, `UC-DATA-03`, `UC-DATA-04`, `UC-DATA-05`.

```mermaid
sequenceDiagram
    autonumber
    actor E as Kỹ sư dữ liệu
    participant B as Bootstrap
    participant PG as PostgreSQL
    participant D as Debezium
    participant K as Kafka
    participant S as Sink connector
    participant L as MinIO
    participant T as dbt
    participant CH as ClickHouse
    E->>B: Chạy bootstrap và kiểm tra cấu hình
    B->>L: Kiểm tra hoặc chuẩn bị bucket
    B->>PG: Đọc dữ liệu danh mục cần đồng bộ
    B->>CH: Đồng bộ dữ liệu danh mục
    B->>D: Đăng ký connector nguồn
    B->>S: Đăng ký connector đích
    loop Khi có thay đổi dữ liệu
        D->>PG: Đọc thay đổi từ PostgreSQL
        PG-->>D: Bản ghi thay đổi từ WAL
        D->>K: Ghi sự kiện vào topic
        S->>K: Đọc sự kiện theo offset
        K-->>S: Sự kiện CDC
        S->>L: Ghi dữ liệu Parquet
    end
    E->>T: Chạy dbt build hoặc theo dõi lượt định kỳ
    T->>CH: Thực thi model staging, warehouse, serving và audit
    CH->>L: Đọc dữ liệu Parquet
    L-->>CH: Dữ liệu đầu vào
    CH-->>T: Kết quả dựng model và kiểm thử
    E->>CH: Kiểm tra kết quả checksum
    CH-->>E: Kết quả đối soát
    opt Có gián đoạn hoặc sai lệch
        E->>K: Kiểm tra trạng thái và tiến độ xử lý
        E->>T: Chạy lại bước biến đổi cần thiết
        E->>CH: Kiểm tra lại kết quả đối soát
    end
```

## 14. Sao lưu, khôi phục và chuẩn bị dữ liệu thử nghiệm

Use case liên quan: `UC-DATA-06`, `UC-DATA-07`.

```mermaid
sequenceDiagram
    autonumber
    actor E as Kỹ sư dữ liệu
    participant S as Script hoặc tác vụ seed
    participant PG as PostgreSQL
    participant F as Tệp dump
    alt Xuất dữ liệu
        E->>S: Chạy script xuất
        S->>PG: Yêu cầu xuất dữ liệu
        PG-->>S: Dữ liệu sao lưu
        S->>F: Lưu tệp dump
    else Khôi phục
        E->>S: Chạy script nhập
        S->>F: Đọc bản dump
        S->>PG: Khôi phục dữ liệu vào môi trường đích
        PG-->>S: Kết quả pg_restore
        S-->>E: Log để kiểm tra mức độ hoàn tất
    else Nạp dữ liệu thử nghiệm
        E->>S: Chạy seed danh mục hoặc trình sinh demo
        S->>PG: Kiểm tra và nạp dữ liệu
        PG-->>S: Kết quả thao tác
        S-->>E: Trạng thái hoàn tất hoặc dữ liệu demo đã tồn tại
    end
```

## 15. Huấn luyện và đánh giá AI-Rec

Use case liên quan: `UC-AI-01`, `UC-AI-02`.

```mermaid
sequenceDiagram
    autonumber
    actor E as Người phát triển AI
    participant R as AI-Rec
    participant CH as ClickHouse
    participant F as Kết quả huấn luyện
    participant B as Benchmark
    alt Huấn luyện
        E->>R: POST /api/v1/train hoặc chờ lượt định kỳ
        R->>CH: Đọc dữ liệu từ schema serving
        CH-->>R: Lịch sử mua và đặc trưng
        alt Đủ điều kiện chạy
            R->>R: Huấn luyện và xây dựng kết quả phục vụ
            R->>F: Lưu artifact
            R-->>E: Trạng thái lượt huấn luyện
        else Lượt đang chạy hoặc không có dữ liệu mới
            R-->>E: Trạng thái bỏ qua khi gọi thủ công
        end
    else Đánh giá ngoại tuyến
        E->>B: Chuẩn bị dữ liệu và chạy kịch bản đánh giá
        B->>B: Chạy mô hình gợi ý và các phương pháp cơ sở
        B-->>E: Chỉ số xếp hạng và số đo độ trễ nếu có đo
    end
```

## 16. Dự đoán mua lại và đánh giá AI Next Week

Use case liên quan: `UC-AI-04`, `UC-AI-05`.

```mermaid
sequenceDiagram
    autonumber
    actor E as Bên gọi API hoặc người phát triển AI
    participant G as Gateway khi truy cập qua URL công bố
    participant N as AI Next Week
    participant CH as ClickHouse
    participant B as Benchmark
    alt Tra cứu dự đoán
        E->>G: Yêu cầu dự đoán với khách hàng và khoảng thời gian
        G->>N: Chuyển tiếp GET theo khách hoặc POST dữ liệu mua mới
        N->>N: Kiểm tra đầu vào và tính xác suất mua lại
        N-->>G: Kết quả hoặc lỗi API
        G-->>E: Trả phản hồi
    else Huấn luyện và đánh giá
        E->>N: POST /admin/train trực tiếp tới dịch vụ
        N-->>E: Phản hồi tiếp nhận tác vụ nền
        N->>CH: Đọc lịch sử mua và đặc trưng danh mục
        CH-->>N: Dữ liệu huấn luyện
        N->>N: Huấn luyện và cập nhật artifact
        opt Chạy benchmark
            E->>B: Chạy kịch bản đánh giá
            B-->>E: Kết quả đánh giá
        end
    end
```

## 17. Giám sát, triển khai và kiểm thử tải

Use case liên quan: `UC-OPS-01`, `UC-OPS-02`, `UC-OPS-03`.

```mermaid
sequenceDiagram
    autonumber
    actor O as Người vận hành
    participant M as Công cụ giám sát
    participant G as GitHub Actions
    participant D as Tác vụ triển khai
    participant S as Dịch vụ đích
    participant K as k6 hoặc Kubernetes demo
    alt Giám sát
        M->>S: Thu thập chỉ số và kiểm tra dịch vụ
        S-->>M: Chỉ số hoặc trạng thái lỗi
        O->>M: Mở dashboard và kiểm tra dữ liệu
        M-->>O: Trạng thái, độ trễ và lỗi quan sát được
    else Triển khai
        O->>G: Kích hoạt từ PR đủ điều kiện hoặc chạy thủ công
        G->>G: Kiểm tra quyền và chọn hoặc build phiên bản
        G->>D: Yêu cầu triển khai
        D->>S: Cập nhật và kiểm tra sức khỏe dịch vụ
        alt Kiểm tra thành công
            D-->>O: Báo triển khai hoàn tất
        else Kiểm tra thất bại
            D->>S: Thử quay về bản trước
            D-->>O: Báo kết quả khôi phục
        end
    else Kiểm thử tải hoặc diễn tập
        O->>K: Chạy kịch bản theo mục tiêu
        K->>S: Gửi tải hoặc triển khai tài nguyên demo
        S-->>K: Phản hồi hoặc trạng thái thực thi
        K-->>O: Chỉ số kiểm thử hoặc kết quả diễn tập
    end
```

## Mã nguồn đối chiếu

- [Tuyến API và chuyển tiếp sang AI-Bot](../ktln-Getshopy/qu-n-ly-ban-l/source/server/src/index.js)
- [API thanh toán](../ktln-Getshopy/qu-n-ly-ban-l/source/server/src/routes/payment.js) và [xử lý webhook](../ktln-Getshopy/qu-n-ly-ban-l/source/server/src/services/payment/webhookService.js)
- [Dịch vụ gợi ý phía backend](../ktln-Getshopy/qu-n-ly-ban-l/source/server/src/services/RecommendationService.js), [AI-Rec](../ktln-Getshopy/qu-n-ly-ban-l/source/ai-rec/api/main.py) và [AI Next Week](../ktln-Getshopy/qu-n-ly-ban-l/source/ai-next-week/api/main.py)
- [Bootstrap dữ liệu](../scripts/bootstrap-bigdata.sh), [model dbt](../local-infra-sandbox/dbt_warehouse/models) và [workflow triển khai](../.github/workflows/rebuild-deploy.yml)
