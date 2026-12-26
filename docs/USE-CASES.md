# Danh sách ca sử dụng của Getshopy

Danh sách được đối chiếu từ mã giao diện, API, model dbt, script vận hành và workflow triển khai. Mỗi use case được trình bày trong một bảng đặc tả. Dấu gạch ngang ở mục Luồng thay thế cho biết chưa xác định được nhánh riêng từ mã nguồn đã rà soát. Khách hàng đã đăng nhập cũng có thể sử dụng các chức năng công khai của khách vãng lai.

## 1. Cửa hàng trực tuyến

### UC-B2C-01 — Tìm kiếm bằng từ khóa

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-B2C-01 |
| Tên Use Case | Tìm kiếm bằng từ khóa |
| Tác nhân | Khách vãng lai |
| Mô tả | Khách nhập từ khóa trên cửa hàng. Giao diện gửi từ khóa cùng bộ lọc và phân trang để API truy vấn danh mục, sau đó hiển thị các sản phẩm tìm được. |
| Tiền điều kiện | Cửa hàng và API danh mục khả dụng. |
| Hậu điều kiện | Danh sách kết quả được hiển thị theo trang. |
| Luồng chính | 1. Khách nhập từ khóa.<br>2. Giao diện gửi từ khóa và bộ lọc.<br>3. API truy vấn và trả kết quả để hiển thị. |
| Luồng thay thế | Khách đổi bộ lọc hoặc chuyển trang. |
| Luồng ngoại lệ | Nếu không có sản phẩm khớp, danh sách kết quả rỗng. Lỗi truy vấn được trả về từ API. |
| Quy tắc nghiệp vụ | Kết quả áp dụng bộ lọc và cách sắp xếp của yêu cầu hiện tại. |

### UC-B2C-02 — Tìm kiếm theo mô tả

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-B2C-02 |
| Tên Use Case | Tìm kiếm theo mô tả |
| Tác nhân | Khách vãng lai |
| Mô tả | Khách mô tả nhu cầu bằng câu tự nhiên. AI-Bot phân tích yêu cầu để tìm sản phẩm theo từ khóa và các điều kiện phù hợp như loại sản phẩm hoặc ngân sách. |
| Tiền điều kiện | Khách có nội dung mô tả nhu cầu. |
| Hậu điều kiện | Giao diện hiển thị kết quả tìm kiếm theo mô tả. |
| Luồng chính | 1. Khách gửi mô tả.<br>2. AI-Bot phân tích từ khóa và điều kiện.<br>3. Dịch vụ truy vấn danh mục và trả sản phẩm. |
| Luồng thay thế | Dùng nhánh tìm kiếm dự phòng khi phân tích bằng mô hình lỗi. |
| Luồng ngoại lệ | Thiếu nội dung thì API từ chối. Khi mô hình ngôn ngữ lỗi, dịch vụ có nhánh tìm kiếm dự phòng. |
| Quy tắc nghiệp vụ | Kết quả được lấy từ danh mục sản phẩm. |

### UC-B2C-03 — Tìm kiếm bằng ảnh

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-B2C-03 |
| Tên Use Case | Tìm kiếm bằng ảnh |
| Tác nhân | Khách vãng lai |
| Mô tả | Khách chọn ảnh và gửi ảnh đã mã hóa. AI-Bot trích xuất tín hiệu từ ảnh để tìm và trả về danh sách sản phẩm liên quan. |
| Tiền điều kiện | Khách có ảnh để gửi từ giao diện. |
| Hậu điều kiện | Danh sách sản phẩm liên quan được trả về nếu tìm thấy. |
| Luồng chính | 1. Khách chọn ảnh.<br>2. Giao diện gửi ảnh đã mã hóa.<br>3. AI-Bot xử lý ảnh và tìm sản phẩm liên quan. |
| Luồng thay thế | Khách có thể chọn ảnh khác và thực hiện lại. |
| Luồng ngoại lệ | Thiếu ảnh hoặc định dạng ảnh sai thì API từ chối. Luồng tìm theo ảnh có thể trả danh sách rỗng khi không có từ khóa nhận diện phù hợp. |
| Quy tắc nghiệp vụ | API yêu cầu dữ liệu ảnh theo định dạng được hỗ trợ. |

### UC-B2C-04 — Tìm kiếm bằng giọng nói

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-B2C-04 |
| Tên Use Case | Tìm kiếm bằng giọng nói |
| Tác nhân | Khách vãng lai |
| Mô tả | Khách ghi âm yêu cầu tìm kiếm. AI-Bot chuyển âm thanh thành văn bản để giao diện sử dụng làm đầu vào tìm kiếm. |
| Tiền điều kiện | Trình duyệt hỗ trợ ghi âm và được cấp quyền dùng micro. |
| Hậu điều kiện | Văn bản nhận dạng được đưa vào luồng tìm kiếm. |
| Luồng chính | 1. Khách bắt đầu và kết thúc ghi âm.<br>2. Giao diện gửi âm thanh.<br>3. AI-Bot nhận dạng và trả văn bản. |
| Luồng thay thế | Khách có thể nhập từ khóa trực tiếp. |
| Luồng ngoại lệ | API từ chối âm thanh thiếu, sai định dạng, dài quá 15 giây hoặc khi yêu cầu vượt giới hạn tần suất. |
| Quy tắc nghiệp vụ | Đoạn ghi âm tối đa 15 giây. API giới hạn tần suất yêu cầu. |

### UC-B2C-05 — So sánh sản phẩm

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-B2C-05 |
| Tên Use Case | So sánh sản phẩm |
| Tác nhân | Khách vãng lai |
| Mô tả | Khách chọn sản phẩm trên trang so sánh, xem thông số đặt cạnh nhau và có thể yêu cầu AI tư vấn theo nhu cầu sử dụng. |
| Tiền điều kiện | Khách đã chọn các sản phẩm cần đối chiếu. |
| Hậu điều kiện | Thông số so sánh được hiển thị và có thể kèm tư vấn. |
| Luồng chính | 1. Khách mở trang so sánh.<br>2. Giao diện hiển thị thông số cạnh nhau.<br>3. Nếu khách yêu cầu tư vấn, giao diện gửi thông tin thiết bị đến AI-Bot. |
| Luồng thay thế | Khách có thể xem bảng thông số mà không yêu cầu tư vấn. |
| Luồng ngoại lệ | API tư vấn từ chối khi thiếu thông tin thiết bị hoặc không tìm thấy sản phẩm được chọn. |
| Quy tắc nghiệp vụ | Yêu cầu tư vấn phải có thông tin hai thiết bị có thể tra cứu. |

### UC-B2C-06 — Trò chuyện với trợ lý mua sắm

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-B2C-06 |
| Tên Use Case | Trò chuyện với trợ lý mua sắm |
| Tác nhân | Khách vãng lai |
| Mô tả | Khách nhập câu hỏi vào trợ lý. AI-Bot xác định ý định, tìm ngữ cảnh hoặc sản phẩm phù hợp rồi trả lời trong cửa sổ hội thoại. |
| Tiền điều kiện | Khách mở cửa sổ trợ lý và nhập câu hỏi. |
| Hậu điều kiện | Câu trả lời được hiển thị trong hội thoại. |
| Luồng chính | 1. Khách gửi câu hỏi.<br>2. AI-Bot xác định ý định và tìm ngữ cảnh.<br>3. Giao diện hiển thị phản hồi. |
| Luồng thay thế | AI-Bot có thể dùng câu trả lời dự phòng khi mô hình lỗi. |
| Luồng ngoại lệ | Tin nhắn rỗng bị từ chối. Khi mô hình ngôn ngữ không trả lời được, dịch vụ có thể phản hồi theo mẫu dự phòng. |
| Quy tắc nghiệp vụ | Nội dung tin nhắn là đầu vào bắt buộc. |

### UC-B2C-07 — Đăng ký tài khoản

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-B2C-07 |
| Tên Use Case | Đăng ký tài khoản |
| Tác nhân | Khách vãng lai |
| Mô tả | Khách gửi họ tên, email, mật khẩu và số điện thoại nếu có. Backend kiểm tra đầu vào và tạo tài khoản khách hàng. |
| Tiền điều kiện | Khách mở biểu mẫu đăng ký. |
| Hậu điều kiện | Tài khoản khách hàng được lưu và API trả token cùng thông tin người dùng. |
| Luồng chính | 1. Khách nhập họ tên, email, mật khẩu và số điện thoại nếu có.<br>2. Backend kiểm tra dữ liệu và email trùng.<br>3. Backend băm mật khẩu, tạo tài khoản và trả thông tin phiên. |
| Luồng thay thế | Khách có thể để trống số điện thoại. |
| Luồng ngoại lệ | Họ tên, email, mật khẩu hoặc số điện thoại sai điều kiện, hoặc email đã dùng, làm yêu cầu bị từ chối. |
| Quy tắc nghiệp vụ | Email phải chưa được sử dụng. Mật khẩu dài từ 6 đến 128 ký tự và được băm trước khi lưu. |

### UC-B2C-08 — Đăng nhập

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-B2C-08 |
| Tên Use Case | Đăng nhập |
| Tác nhân | Khách vãng lai |
| Mô tả | Khách xác thực bằng email và mật khẩu hoặc đăng nhập qua Google. Backend kiểm tra thông tin xác thực và cấp token phiên cho tài khoản đang hoạt động. |
| Tiền điều kiện | Khách có thông tin đăng nhập hoặc thông tin định danh Google. |
| Hậu điều kiện | API cấp token phiên khách hàng. |
| Luồng chính | 1. Khách gửi email và mật khẩu.<br>2. Backend kiểm tra tài khoản và mật khẩu.<br>3. Backend cấp token khi xác thực thành công. |
| Luồng thay thế | Khách có thể dùng Google khi đã cấu hình tích hợp. |
| Luồng ngoại lệ | Sai thông tin đăng nhập, tài khoản bị vô hiệu hóa hoặc token Google sai hay hết hạn thì đăng nhập thất bại. Tài khoản Google chưa có mật khẩu cần dùng luồng Google. |
| Quy tắc nghiệp vụ | Tài khoản bị vô hiệu hóa không được cấp phiên. |

### UC-B2C-09 — Khôi phục mật khẩu

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-B2C-09 |
| Tên Use Case | Khôi phục mật khẩu |
| Tác nhân | Khách vãng lai |
| Mô tả | Khách yêu cầu mã OTP theo email, sau đó gửi mã và mật khẩu mới. Backend kiểm tra mã và điều kiện mật khẩu trước khi cập nhật. |
| Tiền điều kiện | Khách biết email của tài khoản cần khôi phục. |
| Hậu điều kiện | Mật khẩu mới được lưu sau khi OTP hợp lệ. |
| Luồng chính | 1. Khách gửi yêu cầu OTP.<br>2. Khách nhận mã qua email.<br>3. Khách gửi mã cùng mật khẩu mới để hệ thống xác minh và cập nhật. |
| Luồng thay thế | Khách có thể yêu cầu mã mới theo giới hạn gửi lại. |
| Luồng ngoại lệ | OTP sai, hết hạn hoặc bị khóa do quá số lần thử sẽ bị từ chối. Yêu cầu gửi lại chịu giới hạn tần suất và có thể lỗi khi SMTP không sẵn sàng. |
| Quy tắc nghiệp vụ | OTP gồm sáu chữ số, có thời hạn và giới hạn số lần thử. |

### UC-B2C-10 — Quản lý giỏ hàng

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-B2C-10 |
| Tên Use Case | Quản lý giỏ hàng |
| Tác nhân | Khách vãng lai, khách hàng |
| Mô tả | Khách chọn biến thể, thêm sản phẩm vào giỏ, sửa số lượng hoặc bỏ dòng hàng. Giao diện dùng các dòng còn lại để chuẩn bị thanh toán. |
| Tiền điều kiện | Khách đã chọn sản phẩm hoặc mở giỏ hiện có. |
| Hậu điều kiện | Giỏ phản ánh số lượng và các dòng hàng đã chọn. |
| Luồng chính | 1. Khách thêm biến thể vào giỏ.<br>2. Giao diện cập nhật các dòng hàng.<br>3. Khách chỉnh số lượng hoặc tiếp tục thanh toán. |
| Luồng thay thế | Khách có thể xóa một dòng khỏi giỏ. |
| Luồng ngoại lệ | Giỏ trống thì không thể tiếp tục tạo đơn. Tồn kho được kiểm tra lại khi đặt hàng, nên số lượng chọn trong giỏ có thể bị từ chối ở bước xác nhận. |
| Quy tắc nghiệp vụ | Máy chủ kiểm tra lại tồn kho khi tạo đơn. |

### UC-B2C-11 — Quản lý phiên và thông tin tài khoản

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-B2C-11 |
| Tên Use Case | Quản lý phiên và thông tin tài khoản |
| Tác nhân | Khách hàng |
| Mô tả | Khách dùng phiên đăng nhập để xem hồ sơ. Trang tài khoản cho phép đặt mật khẩu khi có tùy chọn tương ứng và cho phép đăng xuất. |
| Tiền điều kiện | Khách có phiên đăng nhập hợp lệ. |
| Hậu điều kiện | Thông tin hồ sơ được hiển thị hoặc thao tác tài khoản hoàn thành. |
| Luồng chính | 1. Khách mở trang tài khoản.<br>2. Giao diện lấy thông tin hồ sơ từ API.<br>3. Khách xem hồ sơ và thực hiện thao tác cần thiết. |
| Luồng thay thế | Khách có thể đặt mật khẩu nếu giao diện cung cấp tùy chọn hoặc đăng xuất. |
| Luồng ngoại lệ | Phiên thiếu hoặc hết hạn bị từ chối ở API cần đăng nhập. API đặt mật khẩu báo lỗi khi thiếu mật khẩu mới hoặc tài khoản không còn tồn tại. |
| Quy tắc nghiệp vụ | API hồ sơ và đặt mật khẩu yêu cầu xác thực khách hàng. |

### UC-B2C-12 — Đặt hàng

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-B2C-12 |
| Tên Use Case | Đặt hàng |
| Tác nhân | Khách hàng |
| Mô tả | Khách xác nhận giỏ, địa chỉ, voucher hoặc điểm thưởng và phương thức thanh toán. Máy chủ xác thực khách hàng, tính lại số tiền và xử lý tồn kho theo phương thức đã chọn. Các nhánh VietQR, COD, hủy đơn và tải PDF được mô tả bên dưới. |
| Tiền điều kiện | Khách đã đăng nhập và giỏ có ít nhất một dòng hàng. |
| Hậu điều kiện | Đơn được ghi nhận với trạng thái tương ứng phương thức thanh toán. |
| Luồng chính | 1. Khách xác nhận sản phẩm, địa chỉ và phương thức thanh toán.<br>2. Máy chủ tính lại số tiền, kiểm tra ưu đãi và tồn kho.<br>3. Máy chủ tạo đơn, xử lý tồn kho và trả thông tin đặt hàng. |
| Luồng thay thế | Các nhánh VietQR, COD, hủy đơn và tải hóa đơn PDF được mô tả ngay sau bảng. |
| Luồng ngoại lệ | Phiên không hợp lệ, giỏ trống, tồn kho thiếu hoặc voucher không đạt điều kiện làm thao tác tương ứng thất bại. Đơn VietQR chưa thanh toán có thể hết hạn. Đổi COD hoặc hủy đơn bị từ chối khi trạng thái hoặc quyền sở hữu không phù hợp. |
| Quy tắc nghiệp vụ | VietQR giữ chỗ kho khi chờ thanh toán. COD xác nhận đơn và ghi nhận xuất tồn kho theo luồng đặt hàng. |

#### Chi tiết luồng thay thế của UC-B2C-12

- **Chuyển khoản VietQR.** Khách chọn chuyển khoản, xem mã QR và thông tin giao dịch, rồi theo dõi trạng thái xác nhận thanh toán.
- **Thanh toán khi nhận hàng (COD).** Khách chọn COD khi đặt hàng hoặc chuyển đơn đang chờ chuyển khoản sang COD nếu đủ điều kiện.
- **Hủy đơn hàng.** Sau khi đặt hàng, khách có thể yêu cầu hủy. Hệ thống xử lý yêu cầu theo trạng thái hiện tại của đơn.
- **Tải hóa đơn PDF.** Sau khi đặt hàng, khách có thể tạo và tải bản PDF từ thông tin đơn trên trang tài khoản.

### UC-B2C-13 — Xem và theo dõi đơn hàng

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-B2C-13 |
| Tên Use Case | Xem và theo dõi đơn hàng |
| Tác nhân | Khách hàng |
| Mô tả | Khách mở trang tài khoản, tải danh sách đơn của mình, xem chi tiết và tiến độ giao nhận. Bản đồ minh họa vị trí và chuyển động giao hàng. |
| Tiền điều kiện | Khách đã đăng nhập. |
| Hậu điều kiện | Lịch sử hoặc chi tiết đơn thuộc tài khoản được hiển thị. |
| Luồng chính | 1. Khách mở lịch sử đơn.<br>2. API trả danh sách đơn của tài khoản.<br>3. Khách chọn đơn để xem chi tiết và tiến độ. |
| Luồng thay thế | Khách có thể mở bản đồ minh họa giao nhận. |
| Luồng ngoại lệ | Phiên không hợp lệ thì API lịch sử đơn từ chối. API trạng thái thanh toán trả không tìm thấy nếu mã đơn không tồn tại hoặc đơn thuộc khách khác. |
| Quy tắc nghiệp vụ | API trạng thái thanh toán chỉ trả thông tin đơn của đúng khách hàng. |

### UC-B2C-14 — Đánh giá sản phẩm

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-B2C-14 |
| Tên Use Case | Đánh giá sản phẩm |
| Tác nhân | Khách hàng |
| Mô tả | Khách mở trang sản phẩm, chọn số sao và nhập nhận xét. Giao diện yêu cầu đăng nhập trước khi gửi đánh giá. |
| Tiền điều kiện | Khách đã đăng nhập trên giao diện và mở trang sản phẩm. |
| Hậu điều kiện | Điểm và nhận xét được lưu vào đánh giá sản phẩm. |
| Luồng chính | 1. Khách chọn số sao.<br>2. Khách nhập nhận xét và gửi.<br>3. API ghi nhận đánh giá. |
| Luồng thay thế | Khách chưa đăng nhập được yêu cầu đăng nhập trên giao diện. |
| Luồng ngoại lệ | Thiếu điểm hoặc nhận xét thì API từ chối. Lỗi ghi đánh giá trả về lỗi máy chủ. |
| Quy tắc nghiệp vụ | API yêu cầu điểm và nội dung nhận xét. |

### UC-B2C-15 — Xem gợi ý cá nhân hóa

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-B2C-15 |
| Tên Use Case | Xem gợi ý cá nhân hóa |
| Tác nhân | Khách hàng |
| Mô tả | Trang chủ gọi API gợi ý để hiển thị sản phẩm phù hợp với khách hàng. Giao diện dùng sản phẩm bán chạy khi không lấy được danh sách gợi ý khả dụng. |
| Tiền điều kiện | Khách mở trang chủ với phiên mua sắm của mình. |
| Hậu điều kiện | Trang chủ hiển thị danh sách sản phẩm ở khu vực gợi ý. |
| Luồng chính | 1. Trang chủ yêu cầu gợi ý.<br>2. Backend lấy kết quả gợi ý và dữ liệu sản phẩm.<br>3. Giao diện hiển thị danh sách. |
| Luồng thay thế | Khi thiếu gợi ý khả dụng, giao diện truy vấn sản phẩm bán chạy. |
| Luồng ngoại lệ | Khi kết quả rỗng hoặc yêu cầu gợi ý lỗi, trang chủ chuyển sang truy vấn sản phẩm bán chạy. |
| Quy tắc nghiệp vụ | Danh sách cá nhân hóa dùng kết quả theo tài khoản khi có dữ liệu phù hợp. |


Nguồn mã gồm [Tuyến giao diện](../ktln-Getshopy/qu-n-ly-ban-l/source/client/src/App.jsx), [API B2C](../ktln-Getshopy/qu-n-ly-ban-l/source/server/src/routes/b2c.js), [Trang tài khoản](../ktln-Getshopy/qu-n-ly-ban-l/source/client/src/pages/b2c/Account.jsx), [Trang đặt hàng](../ktln-Getshopy/qu-n-ly-ban-l/source/client/src/pages/b2c/Checkout.jsx).

## 2. Trang quản trị

### UC-ADM-01 — Đăng nhập và quản lý phiên quản trị

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-ADM-01 |
| Tên Use Case | Đăng nhập và quản lý phiên quản trị |
| Tác nhân | Quản trị viên |
| Mô tả | Quản trị viên gửi thông tin đăng nhập để nhận token, dùng phiên đó truy cập các màn hình quản trị và đăng xuất khi hoàn tất. |
| Tiền điều kiện | Quản trị viên có thông tin đăng nhập. |
| Hậu điều kiện | Phiên quản trị được cấp và màn hình được bảo vệ có thể truy cập. |
| Luồng chính | 1. Quản trị viên gửi thông tin đăng nhập.<br>2. Backend kiểm tra và cấp token.<br>3. Giao diện mở khu vực quản trị. |
| Luồng thay thế | Quản trị viên có thể đăng xuất để kết thúc phiên trên giao diện. |
| Luồng ngoại lệ | Sai thông tin đăng nhập hoặc token hết hạn làm yêu cầu bị từ chối. Token khách hàng không đủ quyền truy cập API quản trị. |
| Quy tắc nghiệp vụ | API quản trị yêu cầu token có quyền quản trị. |

### UC-ADM-02 — Quản lý chi nhánh

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-ADM-02 |
| Tên Use Case | Quản lý chi nhánh |
| Tác nhân | Quản trị viên |
| Mô tả | Quản trị viên mở danh sách chi nhánh, nhập thông tin để tạo mới hoặc chọn một chi nhánh hiện có để cập nhật hay xóa. |
| Tiền điều kiện | Có phiên quản trị hợp lệ. |
| Hậu điều kiện | Danh sách hoặc bản ghi chi nhánh phản ánh kết quả thao tác. |
| Luồng chính | 1. Mở danh sách chi nhánh.<br>2. Chọn thêm hoặc sửa.<br>3. Gửi thông tin và nhận kết quả lưu. |
| Luồng thay thế | Có thể chọn xóa chi nhánh hiện có. |
| Luồng ngoại lệ | Thiếu tên khi tạo bị từ chối. Sửa hoặc xóa chi nhánh không tồn tại trả lỗi không tìm thấy. |
| Quy tắc nghiệp vụ | Tên là trường bắt buộc khi tạo. |

### UC-ADM-03 — Quản lý thương hiệu

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-ADM-03 |
| Tên Use Case | Quản lý thương hiệu |
| Tác nhân | Quản trị viên |
| Mô tả | Quản trị viên xem danh sách thương hiệu và thực hiện thêm, sửa hoặc xóa bản ghi được chọn. |
| Tiền điều kiện | Có phiên quản trị hợp lệ. |
| Hậu điều kiện | Danh sách hoặc bản ghi thương hiệu phản ánh kết quả thao tác. |
| Luồng chính | 1. Mở danh sách thương hiệu.<br>2. Chọn thêm hoặc sửa.<br>3. Gửi thông tin và nhận kết quả lưu. |
| Luồng thay thế | Có thể chọn xóa thương hiệu hiện có. |
| Luồng ngoại lệ | Thiếu tên khi tạo bị từ chối. Sửa hoặc xóa thương hiệu không tồn tại trả lỗi không tìm thấy. |
| Quy tắc nghiệp vụ | Tên là trường bắt buộc khi tạo. |

### UC-ADM-04 — Quản lý sản phẩm

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-ADM-04 |
| Tên Use Case | Quản lý sản phẩm |
| Tác nhân | Quản trị viên |
| Mô tả | Quản trị viên tìm sản phẩm trong danh sách và dùng biểu mẫu để tạo hoặc sửa tên, giá, danh mục, thương hiệu và các thuộc tính được hỗ trợ. Có thể xóa sản phẩm đã chọn. |
| Tiền điều kiện | Có phiên quản trị hợp lệ. |
| Hậu điều kiện | Thông tin sản phẩm được trả về hoặc thay đổi được lưu thành công. |
| Luồng chính | 1. Mở danh sách và tìm sản phẩm.<br>2. Chọn tạo hoặc mở hồ sơ để sửa.<br>3. Gửi thông tin sản phẩm để lưu. |
| Luồng thay thế | Có thể xóa sản phẩm đã chọn. |
| Luồng ngoại lệ | Tạo sản phẩm thiếu tên hoặc giá bị từ chối. Sửa hoặc xóa mã sản phẩm không tồn tại trả lỗi không tìm thấy. |
| Quy tắc nghiệp vụ | Tạo sản phẩm yêu cầu tên và giá. |

### UC-ADM-05 — Quản lý flash sale

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-ADM-05 |
| Tên Use Case | Quản lý flash sale |
| Tác nhân | Quản trị viên |
| Mô tả | Quản trị viên cấu hình thời gian, điều kiện và sản phẩm áp dụng của chương trình flash sale, sau đó lưu, chỉnh sửa hoặc xóa chương trình. |
| Tiền điều kiện | Có phiên quản trị hợp lệ và có sản phẩm áp dụng khi tạo chương trình. |
| Hậu điều kiện | Chương trình được lưu hoặc cập nhật theo thao tác. |
| Luồng chính | 1. Mở danh sách chương trình.<br>2. Nhập thời gian, điều kiện và đối tượng.<br>3. Gửi cấu hình để kiểm tra và lưu. |
| Luồng thay thế | Có thể chỉnh sửa hoặc xóa chương trình đã có. |
| Luồng ngoại lệ | Khi tạo, API từ chối nếu thiếu trường bắt buộc, không tìm thấy sản phẩm áp dụng hoặc sản phẩm trùng chương trình khác trong cùng thời điểm. Sửa hoặc xóa mã không tồn tại trả lỗi. |
| Quy tắc nghiệp vụ | Khi tạo, sản phẩm không được trùng chương trình giảm giá khác trong cùng thời điểm. |

### UC-ADM-06 — Quản lý khách hàng

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-ADM-06 |
| Tên Use Case | Quản lý khách hàng |
| Tác nhân | Quản trị viên |
| Mô tả | Quản trị viên lọc danh sách khách, xem hồ sơ và thống kê mua hàng, tạo hoặc sửa tài khoản, điều chỉnh điểm và bật hoặc tắt trạng thái hoạt động. |
| Tiền điều kiện | Có phiên quản trị hợp lệ. |
| Hậu điều kiện | Hồ sơ được hiển thị hoặc thay đổi tài khoản được lưu. |
| Luồng chính | 1. Tìm hoặc lọc khách hàng.<br>2. Mở hồ sơ để xem thống kê hoặc chỉnh thông tin.<br>3. Gửi thay đổi và nhận phản hồi. |
| Luồng thay thế | Có thể tạo tài khoản, điều chỉnh điểm hoặc bật và tắt tài khoản. |
| Luồng ngoại lệ | Dữ liệu hoặc mã khách không hợp lệ bị từ chối. Email đã dùng trả lỗi xung đột, mã khách không tồn tại trả lỗi không tìm thấy. |
| Quy tắc nghiệp vụ | Email tài khoản không được trùng. |

### UC-ADM-07 — Phản hồi đánh giá sản phẩm

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-ADM-07 |
| Tên Use Case | Phản hồi đánh giá sản phẩm |
| Tác nhân | Quản trị viên |
| Mô tả | Quản trị viên mở danh sách đánh giá, chọn một nhận xét, nhập nội dung phản hồi và gửi để lưu cùng đánh giá. |
| Tiền điều kiện | Có phiên quản trị và đánh giá cần phản hồi. |
| Hậu điều kiện | Nội dung phản hồi được lưu cùng đánh giá. |
| Luồng chính | 1. Mở danh sách đánh giá.<br>2. Chọn nhận xét và nhập phản hồi.<br>3. Gửi phản hồi để lưu. |
| Luồng thay thế | — |
| Luồng ngoại lệ | Nội dung trống bị từ chối. Nếu đánh giá không còn tồn tại, API trả lỗi không tìm thấy. |
| Quy tắc nghiệp vụ | Phản hồi phải có nội dung. |

### UC-ADM-08 — Theo dõi thực hiện đơn hàng

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-ADM-08 |
| Tên Use Case | Theo dõi thực hiện đơn hàng |
| Tác nhân | Quản trị viên |
| Mô tả | Quản trị viên mở trang giao nhận để xem dữ liệu thực hiện đơn và các chỉ số SLA được truy vấn từ API giao nhận. |
| Tiền điều kiện | Có phiên quản trị và API giao nhận khả dụng. |
| Hậu điều kiện | Màn hình hiển thị số liệu thực hiện đơn và SLA. |
| Luồng chính | 1. Mở trang giao nhận.<br>2. Giao diện yêu cầu dữ liệu thực hiện đơn và SLA.<br>3. Hiển thị số liệu trả về. |
| Luồng thay thế | — |
| Luồng ngoại lệ | Nếu phiên không hợp lệ hoặc truy vấn thống kê lỗi, API trả lỗi và lần tải đó không có kết quả mới. |
| Quy tắc nghiệp vụ | Hai nhóm số liệu được lấy qua các API giao nhận riêng. |

### UC-ADM-09 — Xác nhận đã giao hàng

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-ADM-09 |
| Tên Use Case | Xác nhận đã giao hàng |
| Tác nhân | Quản trị viên |
| Mô tả | Quản trị viên gửi mã đơn để xác nhận hoàn tất giao hàng. Dịch vụ kiểm tra trạng thái và ghi nhận kết quả xử lý đơn. |
| Tiền điều kiện | Có phiên quản trị và mã đơn hàng. |
| Hậu điều kiện | Hệ thống ghi nhận đơn đã giao nếu kiểm tra thành công. |
| Luồng chính | 1. Gửi yêu cầu xác nhận đã giao.<br>2. Dịch vụ kiểm tra đơn và trạng thái.<br>3. Dịch vụ ghi nhận kết quả. |
| Luồng thay thế | — |
| Luồng ngoại lệ | API từ chối nếu thiếu quyền, mã đơn không tồn tại hoặc trạng thái hiện tại không cho phép xác nhận. |
| Quy tắc nghiệp vụ | Chỉ xác nhận khi đơn ở trạng thái được dịch vụ cho phép. |

### UC-ADM-10 — Đối soát thanh toán

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-ADM-10 |
| Tên Use Case | Đối soát thanh toán |
| Tác nhân | Quản trị viên |
| Mô tả | Quản trị viên xem số liệu đối soát và truy vấn hàng đợi giao dịch cần xử lý. Kết quả giúp xác định giao dịch cần xem xét theo trạng thái. |
| Tiền điều kiện | Có phiên quản trị hợp lệ. |
| Hậu điều kiện | Số liệu đối soát hoặc hàng đợi giao dịch được hiển thị. |
| Luồng chính | 1. Yêu cầu số liệu đối soát.<br>2. Backend truy vấn dữ liệu.<br>3. Quản trị viên xem kết quả và các giao dịch cần kiểm tra. |
| Luồng thay thế | Có thể tra cứu hàng đợi riêng theo API thanh toán. |
| Luồng ngoại lệ | Yêu cầu thiếu quyền bị từ chối. Lỗi khi truy vấn thống kê hoặc hàng đợi trả lỗi từ API. |
| Quy tắc nghiệp vụ | Việc ghi nhận hoàn tiền thuộc UC-ADM-11. |

### UC-ADM-11 — Ghi nhận hoàn tiền

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-ADM-11 |
| Tên Use Case | Ghi nhận hoàn tiền |
| Tác nhân | Quản trị viên |
| Mô tả | Quản trị viên chọn giao dịch trong diện hoàn tiền và gửi yêu cầu ghi nhận. API kiểm tra giao dịch trước khi cập nhật kết quả. |
| Tiền điều kiện | Có phiên quản trị và mã giao dịch cần xử lý. |
| Hậu điều kiện | Kết quả hoàn tiền được ghi nhận trong hệ thống. |
| Luồng chính | 1. Chọn giao dịch cần hoàn.<br>2. Gửi yêu cầu ghi nhận.<br>3. Backend kiểm tra và cập nhật giao dịch. |
| Luồng thay thế | — |
| Luồng ngoại lệ | API từ chối khi giao dịch không tồn tại, đã được ghi nhận hoàn hoặc ở trạng thái không cho phép hoàn. |
| Quy tắc nghiệp vụ | Giao dịch phải thuộc diện được hoàn và chưa được ghi nhận hoàn trước đó. |

### UC-ADM-12 — Xem dashboard kinh doanh

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-ADM-12 |
| Tên Use Case | Xem dashboard kinh doanh |
| Tác nhân | Quản trị viên |
| Mô tả | Quản trị viên xem KPI và các biểu đồ doanh thu. API cung cấp thống kê theo thời gian, chi nhánh và danh mục để dựng dashboard. |
| Tiền điều kiện | Có phiên quản trị hợp lệ. |
| Hậu điều kiện | Dashboard hiển thị KPI và biểu đồ có kết quả truy vấn. |
| Luồng chính | 1. Mở dashboard.<br>2. Giao diện gọi API KPI và doanh thu.<br>3. Hiển thị các số liệu và biểu đồ. |
| Luồng thay thế | Có thể xem doanh thu theo thời gian, chi nhánh hoặc danh mục. |
| Luồng ngoại lệ | Phiên không hợp lệ hoặc lỗi truy vấn thống kê khiến yêu cầu lấy chỉ số thất bại. |
| Quy tắc nghiệp vụ | Các nhóm chỉ số được lấy qua API theo từng loại thống kê. |

### UC-ADM-13 — Tra cứu dữ liệu đơn hàng phân tích

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-ADM-13 |
| Tên Use Case | Tra cứu dữ liệu đơn hàng phân tích |
| Tác nhân | Quản trị viên |
| Mô tả | Quản trị viên gọi API phân tích để lấy danh sách đơn theo trang. Trang Data Lake dùng dữ liệu trả về để minh họa tra cứu dữ liệu đơn hàng. |
| Tiền điều kiện | Có phiên quản trị hợp lệ. |
| Hậu điều kiện | API trả về một trang dữ liệu đơn hàng. |
| Luồng chính | 1. Yêu cầu trang dữ liệu đơn.<br>2. Backend truy vấn kho phân tích.<br>3. Trả kết quả để giao diện hiển thị. |
| Luồng thay thế | Có thể yêu cầu trang dữ liệu kế tiếp. |
| Luồng ngoại lệ | Yêu cầu thiếu xác thực bị từ chối. Lỗi truy vấn được trả về từ API thay vì một trang dữ liệu mới. |
| Quy tắc nghiệp vụ | Danh sách phân tích được trả theo cơ chế phân trang. |

### UC-ADM-14 — Xem báo cáo tài chính và voucher

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-ADM-14 |
| Tên Use Case | Xem báo cáo tài chính và voucher |
| Tác nhân | Quản trị viên |
| Mô tả | Quản trị viên mở trang tài chính để xem các số liệu tổng hợp và thống kê sử dụng voucher từ các API tương ứng. |
| Tiền điều kiện | Có phiên quản trị hợp lệ. |
| Hậu điều kiện | Số liệu tài chính hoặc voucher được hiển thị. |
| Luồng chính | 1. Mở trang tài chính.<br>2. Giao diện gọi API tương ứng.<br>3. Hiển thị số liệu tổng hợp. |
| Luồng thay thế | Có thể xem riêng thống kê sử dụng voucher. |
| Luồng ngoại lệ | Phiên không hợp lệ hoặc truy vấn kho phân tích thất bại làm yêu cầu tải báo cáo lỗi. |
| Quy tắc nghiệp vụ | Số liệu lấy từ các API báo cáo tương ứng. |

### UC-ADM-15 — Theo dõi cảnh báo

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-ADM-15 |
| Tên Use Case | Theo dõi cảnh báo |
| Tác nhân | Quản trị viên |
| Mô tả | Quản trị viên truy cập màn hình cảnh báo để xem các mục đang hoạt động và tra cứu lịch sử. |
| Tiền điều kiện | Có phiên quản trị hợp lệ. |
| Hậu điều kiện | Màn hình hiển thị cảnh báo hoặc lịch sử cảnh báo. |
| Luồng chính | 1. Mở mục cảnh báo.<br>2. Giao diện yêu cầu cảnh báo đang hoạt động.<br>3. Hiển thị kết quả. |
| Luồng thay thế | Có thể chuyển sang xem lịch sử. |
| Luồng ngoại lệ | Nếu xác thực thất bại hoặc nguồn cảnh báo trả lỗi, API không cung cấp dữ liệu của lần truy vấn. |
| Quy tắc nghiệp vụ | Cảnh báo hiện tại và lịch sử được truy vấn qua các API riêng. |

### UC-ADM-16 — Phân tích hành vi khách hàng

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-ADM-16 |
| Tên Use Case | Phân tích hành vi khách hàng |
| Tác nhân | Quản trị viên |
| Mô tả | Quản trị viên xem tổng quan hành vi, phễu chuyển đổi, sản phẩm nổi bật, từ khóa, thiết bị, nguồn truy cập, xu hướng và chỉ số sử dụng AI qua các truy vấn riêng. |
| Tiền điều kiện | Có phiên quản trị hợp lệ. |
| Hậu điều kiện | Các biểu đồ hành vi có dữ liệu thành công được hiển thị. |
| Luồng chính | 1. Mở trang phân tích hành vi.<br>2. Chọn nhóm hoặc khoảng dữ liệu phù hợp.<br>3. Giao diện gọi các API và hiển thị kết quả. |
| Luồng thay thế | Có thể chuyển giữa phễu, sản phẩm, tìm kiếm và các chiều phân tích khác. |
| Luồng ngoại lệ | Mỗi truy vấn có thể thất bại nếu quyền không hợp lệ hoặc truy vấn dữ liệu hành vi lỗi. Các mục lấy dữ liệu từ những API riêng. |
| Quy tắc nghiệp vụ | Mỗi nhóm thống kê lấy dữ liệu qua API tương ứng. |

### UC-ADM-17 — Kiểm duyệt dữ liệu chatbot

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-ADM-17 |
| Tên Use Case | Kiểm duyệt dữ liệu chatbot |
| Tác nhân | Quản trị viên |
| Mô tả | Quản trị viên lọc nhật ký hội thoại, xem thống kê và gửi lại nhãn ý định đã hiệu chỉnh cho câu hỏi được chọn. |
| Tiền điều kiện | Có phiên quản trị và nhật ký hội thoại để xem. |
| Hậu điều kiện | Danh sách hoặc thống kê được hiển thị, nhãn hiệu chỉnh được lưu khi gửi hợp lệ. |
| Luồng chính | 1. Mở danh sách nhật ký.<br>2. Lọc và chọn hội thoại.<br>3. Gửi nhãn ý định đã hiệu chỉnh. |
| Luồng thay thế | Có thể chỉ xem thống kê hoặc danh sách chưa được gán nhãn. |
| Luồng ngoại lệ | API từ chối ghi chú nếu thiếu nhãn hiệu chỉnh. Lỗi khi đọc hoặc ghi nhật ký được trả về từ API. |
| Quy tắc nghiệp vụ | Nhãn ý định hiệu chỉnh là bắt buộc khi gửi chú thích. |

### UC-ADM-20 — Quản lý đơn hàng

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-ADM-20 |
| Tên Use Case | Quản lý đơn hàng |
| Tác nhân | Quản trị viên |
| Mô tả | Quản trị viên tra cứu đơn (UC-ADM-13), theo dõi tình trạng xử lý (UC-ADM-08) và có thể xác nhận đã giao qua API quản trị (UC-ADM-09). |
| Tiền điều kiện | Có phiên quản trị. Cần mã đơn để xác nhận giao hàng. |
| Hậu điều kiện | Kết quả tra cứu được hiển thị hoặc trạng thái giao hàng được ghi nhận. |
| Luồng chính | 1. Tra cứu đơn qua chức năng phân tích.<br>2. Xem tình trạng xử lý.<br>3. Gọi chức năng xác nhận đã giao khi đủ điều kiện. |
| Luồng thay thế | Có thể dừng sau khi tra cứu hoặc theo dõi tiến độ. |
| Luồng ngoại lệ | Lỗi tra cứu hoặc thiếu quyền làm yêu cầu tương ứng thất bại. Đơn ở trạng thái không phù hợp bị từ chối khi xác nhận giao hàng. |
| Quy tắc nghiệp vụ | Tra cứu và xác nhận lần lượt dùng UC-ADM-13 và UC-ADM-09. Điều kiện xác nhận áp dụng theo trạng thái đơn. |


Nguồn mã gồm [API quản trị](../ktln-Getshopy/qu-n-ly-ban-l/source/server/src/routes/b2b.js), [API dashboard và tài chính](../ktln-Getshopy/qu-n-ly-ban-l/source/server/src/index.js), [API thanh toán](../ktln-Getshopy/qu-n-ly-ban-l/source/server/src/routes/payment.js), [API phân tích hành vi](../ktln-Getshopy/qu-n-ly-ban-l/source/server/src/routes/behavior-analytics.js), [API chatbot](../ktln-Getshopy/qu-n-ly-ban-l/source/server/src/routes/aiAdmin.js).

## 3. Thanh toán và tích hợp bên ngoài

### UC-INT-01 — Thông báo giao dịch chuyển khoản

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-INT-01 |
| Tên Use Case | Thông báo giao dịch chuyển khoản |
| Tác nhân | SePay |
| Mô tả | SePay gửi webhook khi ghi nhận giao dịch. Getshopy xác thực thông báo, kiểm tra mã giao dịch và đối chiếu với đơn trước khi cập nhật thanh toán hoặc đưa giao dịch vào diện xem xét. |
| Tiền điều kiện | Getshopy đã cấu hình xác thực webhook cho SePay. |
| Hậu điều kiện | Giao dịch được ghi nhận, đối soát hoặc chuyển vào diện cần xem xét. |
| Luồng chính | 1. SePay gửi thông báo.<br>2. Getshopy xác thực và đọc dữ liệu.<br>3. Getshopy đối chiếu và xử lý giao dịch. |
| Luồng thay thế | Giao dịch cần đối soát thêm được đưa vào hàng đợi. |
| Luồng ngoại lệ | Thông báo không qua xác thực, không đọc được hoặc thiếu mã giao dịch bị từ chối. Giao dịch cần đối soát thêm có thể được đưa vào hàng đợi. |
| Quy tắc nghiệp vụ | Thông báo phải qua xác thực và có mã giao dịch. |

### UC-INT-02 — Hỗ trợ đăng nhập Google

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-INT-02 |
| Tên Use Case | Hỗ trợ đăng nhập Google |
| Tác nhân | Google |
| Mô tả | Google cấp thông tin định danh cho luồng đăng nhập. Getshopy xác minh token và email rồi tìm, liên kết hoặc tạo tài khoản trước khi cấp phiên (UC-B2C-08). |
| Tiền điều kiện | Getshopy đã cấu hình tích hợp Google. |
| Hậu điều kiện | Tài khoản được tìm, liên kết hoặc tạo và API cấp phiên. |
| Luồng chính | 1. Google cấp token định danh.<br>2. Getshopy xác minh token và email.<br>3. Backend xử lý tài khoản và cấp phiên. |
| Luồng thay thế | Có thể liên kết với tài khoản hiện có khi đáp ứng điều kiện. |
| Luồng ngoại lệ | Token sai, hết hạn hoặc email Google chưa xác minh bị từ chối. Thiếu cấu hình Google làm tích hợp không khả dụng. |
| Quy tắc nghiệp vụ | Email Google phải qua xác minh và tài khoản Getshopy phải đang hoạt động. |

### UC-INT-03 — Gửi email giao dịch

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-INT-03 |
| Tên Use Case | Gửi email giao dịch |
| Tác nhân | Dịch vụ email SMTP |
| Mô tả | Getshopy yêu cầu máy chủ SMTP gửi email OTP hoặc email chào mừng theo thao tác tương ứng (UC-B2C-09, UC-ADM-06). |
| Tiền điều kiện | SMTP được cấu hình và có địa chỉ nhận. |
| Hậu điều kiện | Yêu cầu gửi thư được chuyển tới máy chủ SMTP khi thành công. |
| Luồng chính | 1. Luồng nghiệp vụ yêu cầu gửi email.<br>2. Getshopy tạo nội dung thư.<br>3. Dịch vụ gửi qua SMTP. |
| Luồng thay thế | Có thể gửi OTP hoặc email chào mừng tùy nghiệp vụ. |
| Luồng ngoại lệ | Thiếu cấu hình SMTP hoặc gửi email thất bại. Luồng khôi phục mật khẩu có phản hồi riêng khi dịch vụ email không khả dụng. |
| Quy tắc nghiệp vụ | SMTP được sử dụng theo cấu hình của môi trường. |

### UC-INT-04 — Hỗ trợ các chức năng AI

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-INT-04 |
| Tên Use Case | Hỗ trợ các chức năng AI |
| Tác nhân | Nhà cung cấp mô hình bên ngoài |
| Mô tả | AI-Bot gửi dữ liệu đầu vào phù hợp đến nhà cung cấp mô hình theo cấu hình và dùng kết quả cho tìm kiếm hoặc trợ lý trên cửa hàng. |
| Tiền điều kiện | Luồng AI và nhà cung cấp mô hình đã được cấu hình. |
| Hậu điều kiện | Kết quả suy luận được trả về cho luồng gọi. |
| Luồng chính | 1. AI-Bot chuẩn bị dữ liệu đầu vào.<br>2. Gửi yêu cầu suy luận.<br>3. Dùng kết quả cho chức năng đang xử lý. |
| Luồng thay thế | Một số luồng dùng phản hồi dự phòng khi mô hình lỗi. |
| Luồng ngoại lệ | Thiếu cấu hình, mô hình lỗi hoặc quá thời gian chờ có thể dẫn tới phản hồi dự phòng ở các luồng hỗ trợ, như tìm theo mô tả và hội thoại. |
| Quy tắc nghiệp vụ | Nhà cung cấp và loại đầu vào phụ thuộc chức năng và cấu hình hiện hành. |

### UC-INT-05 — Cung cấp bản đồ cho luồng giao nhận

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-INT-05 |
| Tên Use Case | Cung cấp bản đồ cho luồng giao nhận |
| Tác nhân | Dịch vụ bản đồ |
| Mô tả | Trình duyệt tải các ô bản đồ từ dịch vụ bên ngoài. Giao diện đặt điểm và mô phỏng di chuyển trên bản đồ theo dõi đơn (UC-B2C-13). |
| Tiền điều kiện | Người dùng mở bản đồ theo dõi đơn. |
| Hậu điều kiện | Lớp nền bản đồ hiển thị khi các ô bản đồ tải thành công. |
| Luồng chính | 1. Trình duyệt yêu cầu các ô bản đồ.<br>2. Dịch vụ bản đồ trả dữ liệu.<br>3. Giao diện hiển thị lớp nền và các điểm minh họa. |
| Luồng thay thế | — |
| Luồng ngoại lệ | Nếu trình duyệt không tải được ô bản đồ, lớp nền có thể không hiển thị. |
| Quy tắc nghiệp vụ | Vị trí chuyển động của người giao hàng là dữ liệu mô phỏng trên giao diện. |


Nguồn mã gồm [Webhook](../ktln-Getshopy/qu-n-ly-ban-l/source/server/src/routes/payment.js), [Xác thực Google](../ktln-Getshopy/qu-n-ly-ban-l/source/server/src/routes/b2c.js), [Email](../ktln-Getshopy/qu-n-ly-ban-l/source/server/src/services/mailService.js), [AI-Bot](../ktln-Getshopy/qu-n-ly-ban-l/source/ai-bot/src), [Bản đồ](../ktln-Getshopy/qu-n-ly-ban-l/source/client/src/components/b2c/OrderTrackingMap.jsx).

## 4. Nền tảng dữ liệu

### UC-DATA-01 — Khởi tạo luồng đồng bộ

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-DATA-01 |
| Tên Use Case | Khởi tạo luồng đồng bộ |
| Tác nhân | Kỹ sư dữ liệu |
| Mô tả | Kỹ sư chạy bootstrap để chuẩn bị bucket, cấu hình dữ liệu và connector. Quá trình này đồng bộ dữ liệu danh mục và thiết lập đường đi của sự kiện thay đổi. |
| Tiền điều kiện | Các dịch vụ dữ liệu và cấu hình kết nối sẵn sàng. |
| Hậu điều kiện | Tài nguyên và connector cần cho đồng bộ được thiết lập. |
| Luồng chính | 1. Khởi chạy bootstrap.<br>2. Kiểm tra và chuẩn bị tài nguyên lưu trữ.<br>3. Đồng bộ dữ liệu danh mục và cấu hình connector. |
| Luồng thay thế | — |
| Luồng ngoại lệ | Bootstrap dừng khi MinIO từ chối thông tin xác thực hoặc không kiểm tra được bucket. |
| Quy tắc nghiệp vụ | Thông tin truy cập phải có quyền thao tác với tài nguyên được cấu hình. |

### UC-DATA-02 — Vận hành luồng CDC

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-DATA-02 |
| Tên Use Case | Vận hành luồng CDC |
| Tác nhân | Kỹ sư dữ liệu |
| Mô tả | Debezium đọc thay đổi từ PostgreSQL và phát sự kiện vào Kafka. Connector đích chuyển dữ liệu sang Parquet trên MinIO, còn kỹ sư theo dõi trạng thái connector và vị trí đã xử lý. |
| Tiền điều kiện | Connector nguồn và đích đã được cấu hình. |
| Hậu điều kiện | Thay đổi được chuyển đến MinIO dưới dạng Parquet khi luồng hoạt động. |
| Luồng chính | 1. Debezium thu nhận thay đổi.<br>2. Kafka chuyển sự kiện cho connector đích.<br>3. Connector ghi Parquet và kỹ sư theo dõi tiến độ. |
| Luồng thay thế | Kỹ sư kiểm tra offset khi cần xác định tiến độ. |
| Luồng ngoại lệ | Connector hoặc MinIO lỗi làm chặng tương ứng gián đoạn. Kiểm tra trạng thái và offset giúp xác định chỗ cần xử lý trước khi dữ liệu tiếp tục chảy. |
| Quy tắc nghiệp vụ | Offset thể hiện vị trí xử lý của luồng tương ứng. |

### UC-DATA-03 — Dựng dữ liệu phân tích và dữ liệu phục vụ AI

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-DATA-03 |
| Tên Use Case | Dựng dữ liệu phân tích và dữ liệu phục vụ AI |
| Tác nhân | Kỹ sư dữ liệu |
| Mô tả | dbt đọc dữ liệu đầu vào và xây dựng lần lượt staging, bảng đơn hàng, mart doanh thu và các model phục vụ AI. Kỹ sư có thể chạy build hoặc theo dõi lượt chạy theo lịch. |
| Tiền điều kiện | ClickHouse, dbt và dữ liệu nguồn có thể truy cập. |
| Hậu điều kiện | Các model thành công có thể dùng cho phân tích và AI. |
| Luồng chính | 1. Khởi chạy dbt build.<br>2. dbt dựng model theo quan hệ phụ thuộc.<br>3. Kỹ sư kiểm tra kết quả build. |
| Luồng thay thế | Có thể chạy thủ công hoặc theo lịch. |
| Luồng ngoại lệ | Lượt chạy theo lịch được bỏ qua nếu lượt trước chưa xong. Lỗi kết nối hoặc lỗi dựng model cần được xem trong kết quả của lượt chạy. |
| Quy tắc nghiệp vụ | Lượt chạy theo lịch được cấu hình để tránh chồng lấn. |

### UC-DATA-04 — Kiểm thử và đối soát dữ liệu

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-DATA-04 |
| Tên Use Case | Kiểm thử và đối soát dữ liệu |
| Tác nhân | Kỹ sư dữ liệu |
| Mô tả | Kỹ sư chạy kiểm thử dbt và đọc kết quả model checksum để đối chiếu dữ liệu ở các tầng có tham gia kiểm tra. |
| Tiền điều kiện | Có dữ liệu ở các tầng cần đối chiếu. |
| Hậu điều kiện | Có kết quả kiểm thử và thông tin sai lệch nếu phát hiện. |
| Luồng chính | 1. Chạy kiểm thử và model audit.<br>2. Đọc kết quả checksum.<br>3. Đối chiếu kết quả giữa các tầng. |
| Luồng thay thế | Kiểm tra thêm chặng liên quan nếu kết quả lệch. |
| Luồng ngoại lệ | Khi kết quả không khớp, kỹ sư kiểm tra nguồn và chặng xử lý liên quan. Nếu model hoặc kiểm thử không chạy thành công, chưa thể kết luận dữ liệu khớp. |
| Quy tắc nghiệp vụ | Chỉ kết luận trên phạm vi dữ liệu đã được kiểm tra thành công. |

### UC-DATA-05 — Tiếp tục hoặc chạy lại xử lý sau gián đoạn

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-DATA-05 |
| Tên Use Case | Tiếp tục hoặc chạy lại xử lý sau gián đoạn |
| Tác nhân | Kỹ sư dữ liệu |
| Mô tả | Sau gián đoạn, kỹ sư kiểm tra trạng thái connector, offset và dữ liệu đã có, chạy lại bước cần thiết rồi kiểm tra kết quả đối soát. |
| Tiền điều kiện | Có gián đoạn và có thể kiểm tra trạng thái dữ liệu, connector hoặc offset. |
| Hậu điều kiện | Luồng tiếp tục hoặc được dựng lại, sau đó có kết quả đối soát. |
| Luồng chính | 1. Xác định bước gián đoạn.<br>2. Kiểm tra offset và dữ liệu đã ghi.<br>3. Chạy lại bước cần thiết và đối soát. |
| Luồng thay thế | Luồng tương ứng có thể tiếp tục từ offset đã ghi. |
| Luồng ngoại lệ | Nếu connector chưa hoạt động hoặc dữ liệu nguồn và kho còn lệch, việc phục hồi chưa hoàn tất. Bootstrap có nhánh tiếp tục từ offset đã ghi cho luồng tương ứng. |
| Quy tắc nghiệp vụ | Kết quả đối soát là căn cứ xác nhận phạm vi phục hồi. |

### UC-DATA-06 — Xuất và khôi phục dữ liệu

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-DATA-06 |
| Tên Use Case | Xuất và khôi phục dữ liệu |
| Tác nhân | Kỹ sư dữ liệu |
| Mô tả | Kỹ sư xuất dữ liệu PostgreSQL thành tệp dump và dùng script nhập để khôi phục dữ liệu vào môi trường đích. |
| Tiền điều kiện | PostgreSQL nguồn hoạt động khi xuất. Có tệp dump khi nhập. |
| Hậu điều kiện | Tạo được bản dump hoặc có kết quả khôi phục để kiểm tra. |
| Luồng chính | 1. Chạy script xuất tạo bản dump.<br>2. Cung cấp dump cho môi trường đích.<br>3. Chạy script nhập và kiểm tra kết quả. |
| Luồng thay thế | Có thể chỉ xuất để lưu bản sao. |
| Luồng ngoại lệ | Script xuất dừng khi PostgreSQL chưa chạy. Script nhập có thể tiếp tục sau mã thoát của pg_restore, vì vậy cần đọc kết quả để xác định dữ liệu đã phục hồi đủ. |
| Quy tắc nghiệp vụ | Cần kiểm tra đầu ra pg_restore để xác định mức độ hoàn tất. |

### UC-DATA-07 — Chuẩn bị dữ liệu thử nghiệm

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-DATA-07 |
| Tên Use Case | Chuẩn bị dữ liệu thử nghiệm |
| Tác nhân | Kỹ sư dữ liệu |
| Mô tả | Kỹ sư chạy tác vụ seed danh mục hoặc trình sinh dữ liệu demo để chuẩn bị dữ liệu thử nghiệm. |
| Tiền điều kiện | Có môi trường cơ sở dữ liệu dùng cho thử nghiệm. |
| Hậu điều kiện | Dữ liệu đã chọn được sinh hoặc nạp cho thử nghiệm. |
| Luồng chính | 1. Chọn tác vụ seed.<br>2. Cấu hình lượt chạy.<br>3. Kiểm tra dữ liệu sau khi nạp. |
| Luồng thay thế | Có thể chọn seed danh mục hoặc sinh bộ demo. |
| Luồng ngoại lệ | Trình sinh từ chối khi đã có dữ liệu demo, trừ khi chạy với tùy chọn đặt lại dữ liệu demo. |
| Quy tắc nghiệp vụ | Bộ demo đã tồn tại cần tùy chọn đặt lại nếu muốn sinh lại. |


Nguồn mã gồm [Khởi tạo](../scripts/bootstrap-bigdata.sh), [Model dbt](../local-infra-sandbox/dbt_warehouse/models), [Xuất dữ liệu](../scripts/export-data.sh), [Nhập dữ liệu](../scripts/import-data.sh).

## 5. Dịch vụ AI

### UC-AI-01 — Huấn luyện lại mô hình gợi ý

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-AI-01 |
| Tên Use Case | Huấn luyện lại mô hình gợi ý |
| Tác nhân | Người phát triển AI |
| Mô tả | Người phát triển AI kích hoạt huấn luyện qua API hoặc theo lịch. AI-Rec đọc dữ liệu ClickHouse, xây dựng mô hình và cập nhật kết quả phục vụ. |
| Tiền điều kiện | Có dịch vụ AI-Rec và dữ liệu phục vụ trong ClickHouse. |
| Hậu điều kiện | Mô hình được cập nhật khi lượt huấn luyện thành công. |
| Luồng chính | 1. Kích hoạt lượt huấn luyện.<br>2. Dịch vụ tải dữ liệu và xây dựng mô hình.<br>3. Kiểm tra kết quả hoặc trạng thái chạy. |
| Luồng thay thế | Chạy theo lịch hoặc gọi API thủ công. |
| Luồng ngoại lệ | API báo bỏ qua nếu đang huấn luyện hoặc không có dữ liệu mới. Lỗi trong quá trình huấn luyện được trả từ API khi chạy thủ công. |
| Quy tắc nghiệp vụ | Lượt huấn luyện có thể được bỏ qua nếu đã có lượt chạy hoặc thiếu dữ liệu mới. |

### UC-AI-02 — Đánh giá ngoại tuyến mô hình gợi ý

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-AI-02 |
| Tên Use Case | Đánh giá ngoại tuyến mô hình gợi ý |
| Tác nhân | Người phát triển AI |
| Mô tả | Người phát triển AI chuẩn bị dữ liệu, chạy benchmark xếp hạng, so sánh với phương pháp cơ sở và dùng kịch bản riêng để đo độ trễ suy luận. |
| Tiền điều kiện | Có bộ dữ liệu và cấu hình benchmark. |
| Hậu điều kiện | Có chỉ số đánh giá từ lần chạy thành công. |
| Luồng chính | 1. Chuẩn bị dữ liệu đánh giá.<br>2. Chạy mô hình và các phương pháp cơ sở.<br>3. Tổng hợp chỉ số để so sánh. |
| Luồng thay thế | Có thể chạy kịch bản đo độ trễ riêng. |
| Luồng ngoại lệ | Nếu thiếu dữ liệu đầu vào hoặc một bước benchmark thất bại, lần chạy đó không cung cấp bộ kết quả đầy đủ để so sánh. |
| Quy tắc nghiệp vụ | Các cấu hình đem so sánh cần được chạy theo cùng giao thức đánh giá. |

### UC-AI-03 — Tra cứu kết quả gợi ý

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-AI-03 |
| Tên Use Case | Tra cứu kết quả gợi ý |
| Tác nhân | Ứng dụng Ecommerce |
| Mô tả | Ecommerce gọi AI-Rec để lấy danh sách gợi ý theo khách hàng. Luồng suy luận tương ứng có thể gửi lượt mua mới hoặc tín hiệu hành vi để cập nhật đầu vào xếp hạng. |
| Tiền điều kiện | Ứng dụng có định danh khách hàng và gọi được AI-Rec. |
| Hậu điều kiện | API trả danh sách gợi ý hoặc danh sách rỗng. |
| Luồng chính | 1. Gửi yêu cầu theo khách hàng.<br>2. Dịch vụ tính hoặc lấy kết quả.<br>3. Trả danh sách xếp hạng cho ứng dụng. |
| Luồng thay thế | Có thể gửi thêm lượt mua mới hoặc tín hiệu hành vi qua luồng tương ứng. |
| Luồng ngoại lệ | AI-Rec có thể trả danh sách rỗng nếu không tạo được gợi ý cho khách. Lỗi xử lý tại API suy luận trả phản hồi lỗi. |
| Quy tắc nghiệp vụ | Đầu vào bổ sung phụ thuộc endpoint suy luận được chọn. |

### UC-AI-04 — Dự đoán mua lại trong một khoảng thời gian

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-AI-04 |
| Tên Use Case | Dự đoán mua lại trong một khoảng thời gian |
| Tác nhân | Người phát triển AI, bên gọi API |
| Mô tả | Bên gọi API yêu cầu dự đoán theo khách hàng và khoảng thời gian hoặc gửi lượt mua mới để tính điểm dự đoán mua lại qua ai-next-week. |
| Tiền điều kiện | Dịch vụ ai-next-week khả dụng và đầu vào đáp ứng ràng buộc API. |
| Hậu điều kiện | API trả kết quả dự đoán trong khoảng thời gian yêu cầu. |
| Luồng chính | 1. Gửi định danh khách và tham số khoảng dự đoán.<br>2. Dịch vụ tính xác suất mua lại.<br>3. API trả kết quả. |
| Luồng thay thế | Có thể gửi dữ liệu mua mới qua API dự đoán tương ứng. |
| Luồng ngoại lệ | Tham số sai ràng buộc bị FastAPI từ chối. Lỗi suy luận trả lỗi máy chủ. |
| Quy tắc nghiệp vụ | Khoảng dự đoán và các tham số phải nằm trong giới hạn của API. |

### UC-AI-05 — Huấn luyện và đánh giá mô hình dự đoán mua lại

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-AI-05 |
| Tên Use Case | Huấn luyện và đánh giá mô hình dự đoán mua lại |
| Tác nhân | Người phát triển AI |
| Mô tả | Người phát triển AI kích hoạt yêu cầu huấn luyện nền hoặc dùng lịch chạy, sau đó chạy benchmark của dịch vụ dự đoán mua lại. |
| Tiền điều kiện | Có dịch vụ ai-next-week, dữ liệu huấn luyện và cấu hình đánh giá. |
| Hậu điều kiện | Lượt huấn luyện có trạng thái theo dõi và benchmark thành công cung cấp số đo. |
| Luồng chính | 1. Kích hoạt lượt huấn luyện.<br>2. Theo dõi kết quả thực thi.<br>3. Chạy benchmark và đọc số đo. |
| Luồng thay thế | Có thể lập lịch huấn luyện thay cho yêu cầu thủ công. |
| Luồng ngoại lệ | Phản hồi tiếp nhận yêu cầu huấn luyện nền chưa xác nhận kết quả huấn luyện. Khi dữ liệu hoặc lượt benchmark lỗi, cần xem log và kết quả chạy. |
| Quy tắc nghiệp vụ | Yêu cầu huấn luyện nền được tiếp nhận trước khi có kết quả chạy. |


Nguồn mã gồm [API AI-Rec](../ktln-Getshopy/qu-n-ly-ban-l/source/ai-rec/api/main.py), [Benchmark AI-Rec](../ktln-Getshopy/qu-n-ly-ban-l/source/ai-rec/evaluation/benchmark.py), [API dự đoán mua lại](../ktln-Getshopy/qu-n-ly-ban-l/source/ai-next-week/api/main.py), [Benchmark dự đoán mua lại](../ktln-Getshopy/qu-n-ly-ban-l/source/ai-next-week/evaluation/benchmark_next_week.py).

## 6. Vận hành và triển khai

### UC-OPS-01 — Giám sát tình trạng hệ thống

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-OPS-01 |
| Tên Use Case | Giám sát tình trạng hệ thống |
| Tác nhân | Người vận hành |
| Mô tả | Người vận hành xem dashboard, chỉ số kiểm tra dịch vụ và nhật ký để theo dõi lưu lượng, thời gian phản hồi và lỗi. |
| Tiền điều kiện | Có quyền truy cập các công cụ giám sát được cấu hình. |
| Hậu điều kiện | Người vận hành xem được số liệu hoặc tình trạng nguồn thu thập. |
| Luồng chính | 1. Mở dashboard.<br>2. Chọn dịch vụ hoặc khoảng thời gian.<br>3. Xem chỉ số và đối chiếu nhật ký. |
| Luồng thay thế | Có thể đối chiếu kiểm tra tình trạng dịch vụ với nhật ký. |
| Luồng ngoại lệ | Khi dịch vụ mất kết nối hoặc nguồn thu thập không cung cấp mẫu, chỉ số có thể báo lỗi hoặc thiếu dữ liệu. |
| Quy tắc nghiệp vụ | Chỉ số phụ thuộc nguồn thu thập và khoảng thời gian được chọn. |

### UC-OPS-02 — Build và triển khai ứng dụng

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-OPS-02 |
| Tên Use Case | Build và triển khai ứng dụng |
| Tác nhân | Người có quyền triển khai |
| Mô tả | Người có quyền kích hoạt workflow từ PR đủ điều kiện hoặc chạy thủ công. Quy trình chọn bản build, triển khai và kiểm tra tình trạng dịch vụ. |
| Tiền điều kiện | Có quyền triển khai và đáp ứng điều kiện workflow. |
| Hậu điều kiện | Bản triển khai có kết quả kiểm tra hoặc trạng thái xử lý lỗi. |
| Luồng chính | 1. Kích hoạt workflow.<br>2. Quy trình chọn bản build và triển khai.<br>3. Script kiểm tra tình trạng sau triển khai. |
| Luồng thay thế | Có thể kích hoạt từ PR đủ điều kiện hoặc chạy workflow thủ công. |
| Luồng ngoại lệ | Thiếu quyền hoặc PR sai điều kiện làm workflow dừng. Khi kiểm tra sau triển khai thất bại, script thử quay về bản trước và ghi nhận nếu thao tác này chưa hoàn tất. |
| Quy tắc nghiệp vụ | Luồng từ PR kiểm tra quyền, nhánh đích và trạng thái đã hợp nhất. |

### UC-OPS-03 — Kiểm thử tải và diễn tập triển khai

| Thuộc tính | Mô tả |
| --- | --- |
| Use Case ID | UC-OPS-03 |
| Tên Use Case | Kiểm thử tải và diễn tập triển khai |
| Tác nhân | Người vận hành |
| Mô tả | Người vận hành chạy kịch bản k6 để đo cân bằng tải và độ trễ, hoặc dùng cấu hình Kubernetes demo để diễn tập triển khai. |
| Tiền điều kiện | Có môi trường demo và công cụ kiểm thử tương ứng. |
| Hậu điều kiện | Có kết quả đo tải hoặc kết quả diễn tập. |
| Luồng chính | 1. Chuẩn bị môi trường đích.<br>2. Chạy kịch bản kiểm thử hoặc diễn tập.<br>3. Đọc chỉ số và trạng thái hoàn tất. |
| Luồng thay thế | Có thể chạy k6, đo độ trễ hoặc dùng cấu hình Kubernetes demo theo mục tiêu. |
| Luồng ngoại lệ | k6 báo không đạt khi chỉ số vượt ngưỡng đã cấu hình. Kết quả diễn tập phụ thuộc vào khả năng khởi tạo các tài nguyên ở môi trường demo. |
| Quy tắc nghiệp vụ | k6 đánh giá kết quả theo các ngưỡng đặt trong kịch bản. |


Nguồn mã gồm [Docker Compose](../docker-compose.yml), [Workflow triển khai](../.github/workflows/rebuild-deploy.yml), [Kịch bản kiểm thử tải](../scripts/loadtest/k6-lb.js), [Kubernetes demo](../deploy/k8s-demo).

## Ghi chú khi lập sơ đồ use case

- **Giao nhận.** Mã nguồn có màn hình theo dõi thực hiện đơn, chức năng xác nhận đã giao qua API quản trị và bản đồ mô phỏng. Chưa xác định được giao diện riêng cho shipper hoặc thao tác riêng để chuyển qua từng mốc đóng gói và đang giao.
- **Xử lý tự động.** Giữ chỗ tồn kho, tính lại giá, hết hạn đơn, cộng điểm, ghi sự kiện hành vi và làm mới dữ liệu theo lịch được mô tả trong luồng xử lý của ca sử dụng liên quan.
- **Phạm vi xác minh.** Danh sách phản ánh mã nguồn tại thời điểm rà soát. API dự đoán mua lại có trong bản làm việc và chưa được kiểm chứng đầu cuối trên môi trường triển khai.
