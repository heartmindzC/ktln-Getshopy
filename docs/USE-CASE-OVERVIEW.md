# Sơ đồ use case của Getshopy

Phạm vi bao gồm cửa hàng trực tuyến, trang quản trị, nền tảng dữ liệu và dịch vụ AI của Getshopy. Các thành phần như cơ sở dữ liệu, AI-Bot, AI-Rec và trình điều phối nội bộ là bộ phận thực thi bên trong hệ thống.

## Sáu tác nhân

| Tác nhân | Phạm vi tham gia |
| --- | --- |
| **Khách vãng lai** | Dùng các chức năng công khai, tìm kiếm, so sánh, hỏi trợ lý, quản lý giỏ và thực hiện các bước xác thực tài khoản. |
| **Khách hàng** | Sử dụng các chức năng công khai và các chức năng gắn với tài khoản, gồm đặt hàng, thanh toán, theo dõi đơn, đánh giá và xem gợi ý. |
| **Bên cung cấp dịch vụ thứ 3** | Đại diện cho Google, SMTP, SePay, nhà cung cấp mô hình AI và dịch vụ bản đồ hoặc tra địa chỉ. Mỗi dịch vụ chỉ tham gia vào luồng cần đến nó. SePay là bên chủ động gửi webhook. |
| **Quản trị viên** | Quản lý dữ liệu nghiệp vụ, đơn hàng, báo cáo và nhật ký chatbot. Các thao tác kỹ thuật triển khai hoặc vận hành thuộc phạm vi này khi người thực hiện được cấp quyền tương ứng. |
| **Kỹ sư dữ liệu** | Thiết lập CDC, dựng và đối soát dữ liệu, vận hành luồng đồng bộ, phục hồi và chuẩn bị dữ liệu thử nghiệm. |
| **Kỹ sư AI** | Huấn luyện, đánh giá mô hình và gọi API dự đoán để kiểm tra kết quả. |

Các vai trò vận hành và triển khai được quy về Quản trị viên trong sơ đồ, với quyền kỹ thuật riêng theo công cụ. Điểm gọi API từ bên ngoài chỉ áp dụng khi có tích hợp được công bố, còn ứng dụng Ecommerce gọi dịch vụ AI bên trong Getshopy.

## Cách đọc các quan hệ

- `«include»` đi từ chức năng chính đến hành vi được thực hiện trong luồng chính.
- `«extend»` đi từ hành vi bổ sung về chức năng cơ sở và có điều kiện kích hoạt.
- Các lựa chọn thay thế được ghi bằng quan hệ **chuyên biệt hóa** ở sơ đồ chi tiết, mũi tên hướng từ cách thực hiện cụ thể đến chức năng chung. Mermaid biểu diễn quan hệ này bằng mũi tên có nhãn.
- Các thao tác như xem, thêm, sửa, xóa trong màn hình quản trị được ghi như nhánh lựa chọn trong bảng chức năng. Các bước tuần tự, lỗi và phương án dự phòng được mô tả theo luồng xử lý.

[OMG UML 2.5.1, Chương 18](https://www.omg.org/spec/UML/2.5.1/PDF)

## Sơ đồ tổng quát một trang

Sơ đồ tổng quát bao quát 53 mục chức năng đã đối chiếu. Các quan hệ của đăng nhập, địa chỉ giao hàng và những chức năng có nhiều nhánh được trình bày ở sơ đồ phân rã bên dưới.

```mermaid
---
config:
  theme: base
  themeVariables:
    fontFamily: Arial
    fontSize: 16px
    lineColor: "#222222"
  block:
    padding: 4
---
block-beta
  columns 5
  space:2 admin["◯<br/>╱│╲<br/>╱ ╲<br/>Quản trị viên"] space:2
  block:left
    columns 1
    guest["◯<br/>╱│╲<br/>╱ ╲<br/>Khách vãng lai"]
    customer["◯<br/>╱│╲<br/>╱ ╲<br/>Khách hàng"]
  end
  block:system:3
    columns 3
    feature1(["Tìm kiếm bằng từ khóa"]) feature16(["Quản lý phiên quản trị"]) feature34(["Nhận giao dịch chuyển khoản"])
    feature2(["Tìm kiếm theo mô tả"]) feature17(["Quản lý chi nhánh"]) feature35(["Hỗ trợ đăng nhập Google"])
    feature3(["Tìm kiếm bằng ảnh"]) feature18(["Quản lý thương hiệu"]) feature36(["Gửi email giao dịch"])
    feature4(["Tìm kiếm bằng giọng nói"]) feature19(["Quản lý sản phẩm"]) feature37(["Hỗ trợ các chức năng AI"])
    feature5(["So sánh sản phẩm"]) feature20(["Quản lý flash sale"]) feature38(["Cung cấp bản đồ"])
    feature6(["Trò chuyện với trợ lý"]) feature21(["Quản lý khách hàng"]) feature39(["Khởi tạo luồng đồng bộ"])
    feature7(["Đăng ký tài khoản"]) feature22(["Phản hồi đánh giá"]) feature40(["Vận hành luồng CDC"])
    feature8(["Đăng nhập"]) feature23(["Theo dõi thực hiện đơn"]) feature41(["Dựng dữ liệu phân tích và AI"])
    feature9(["Khôi phục mật khẩu"]) feature24(["Xác nhận đã giao hàng"]) feature42(["Kiểm thử và đối soát dữ liệu"])
    feature10(["Quản lý giỏ hàng"]) feature25(["Đối soát thanh toán"]) feature43(["Phục hồi sau gián đoạn"])
    feature11(["Quản lý phiên và hồ sơ"]) feature26(["Ghi nhận hoàn tiền"]) feature44(["Xuất và khôi phục dữ liệu"])
    feature12(["Đặt hàng"]) feature27(["Xem dashboard kinh doanh"]) feature45(["Chuẩn bị dữ liệu thử nghiệm"])
    feature13(["Xem và theo dõi đơn"]) feature28(["Tra cứu đơn từ kho phân tích"]) feature46(["Huấn luyện lại mô hình gợi ý"])
    feature14(["Đánh giá sản phẩm"]) feature29(["Báo cáo tài chính và voucher"]) feature47(["Đánh giá ngoại tuyến mô hình gợi ý"])
    feature15(["Xem gợi ý cá nhân hóa"]) feature30(["Theo dõi cảnh báo"]) feature48(["Tra cứu kết quả gợi ý"])
    validate_order(["Kiểm tra đơn và tính lại tiền"]) feature31(["Phân tích hành vi"]) feature49(["Dự đoán mua lại"])
    voucher(["Áp dụng voucher"]) feature32(["Kiểm duyệt chatbot"]) feature50(["Huấn luyện và đánh giá mua lại"])
    cancel(["Hủy đơn hàng"]) feature33(["Quản lý đơn hàng"]) feature51(["Giám sát tình trạng hệ thống"])
    invoice(["Tải hóa đơn PDF"]) space feature52(["Build và triển khai ứng dụng"])
    space space feature53(["Kiểm thử tải và diễn tập"])
  end
  block:right
    columns 1


    third["◯<br/>╱│╲<br/>╱ ╲<br/>Bên cung cấp dịch vụ thứ 3"]


    engineer["◯<br/>╱│╲<br/>╱ ╲<br/>Kỹ sư dữ liệu"]
    ai_dev["◯<br/>╱│╲<br/>╱ ╲<br/>Kỹ sư AI"]



  end
  guest --- feature1
  guest --- feature2
  guest --- feature3
  guest --- feature4
  guest --- feature5
  guest --- feature6
  guest --- feature7
  guest --- feature8
  guest --- feature9
  guest --- feature10
  customer --- feature10
  customer --- feature11
  customer --- feature12
  customer --- feature13
  customer --- feature14
  customer --- feature15
  admin --- feature16
  admin --- feature17
  admin --- feature18
  admin --- feature19
  admin --- feature20
  admin --- feature21
  admin --- feature22
  admin --- feature23
  admin --- feature24
  admin --- feature25
  admin --- feature26
  admin --- feature27
  admin --- feature28
  admin --- feature29
  admin --- feature30
  admin --- feature31
  admin --- feature32
  admin --- feature33
  third --- feature34
  third --- feature35
  third --- feature36
  third --- feature37
  third --- feature38
  engineer --- feature39
  engineer --- feature40
  engineer --- feature41
  engineer --- feature42
  engineer --- feature43
  engineer --- feature44
  engineer --- feature45
  ai_dev --- feature46
  ai_dev --- feature47
  ai_dev --- feature49
  ai_dev --- feature50
  admin --- feature51
  admin --- feature52
  admin --- feature53
  feature12 -. "«include»" .-> validate_order
  voucher -. "«extend»" .-> feature12
  cancel -. "«extend»" .-> feature13
  invoice -. "«extend»" .-> feature13
  classDef actor fill:transparent,stroke:transparent,color:#111111
  classDef usecase fill:#ffffff,stroke:#222222,color:#111111
  classDef boundary fill:#ffffff,stroke:#111111,stroke-width:2px
  classDef open fill:transparent,stroke:transparent
  class admin,guest,customer,third,engineer,ai_dev actor
  class feature1,feature2,feature3,feature4,feature5,feature6,feature7,feature8,feature9,feature10,feature11,feature12,feature13,feature14,feature15,feature16,feature17,feature18,feature19,feature20,feature21,feature22,feature23,feature24,feature25,feature26,feature27,feature28,feature29,feature30,feature31,feature32,feature33,feature34,feature35,feature36,feature37,feature38,feature39,feature40,feature41,feature42,feature43,feature44,feature45,feature46,feature47,feature48,feature49,feature50,feature51,feature52,feature53,validate_order,voucher,cancel,invoice usecase
  class system boundary
  class left,right open
```

[Ảnh sơ đồ tổng quát để chèn Word](diagrams/use-case-overview.png). Dùng A4 ngang, lề 1,5 cm và chiều rộng ảnh 25,8 cm.

## Sơ đồ phân rã

### Đăng nhập, khôi phục tài khoản và tư vấn

```mermaid
flowchart LR
  guest["◯<br/>╱│╲<br/>╱ ╲<br/>Khách vãng lai"]
  customer["◯<br/>╱│╲<br/>╱ ╲<br/>Khách hàng"]
  third["◯<br/>╱│╲<br/>╱ ╲<br/>Bên cung cấp dịch vụ thứ 3"]
  subgraph app["Getshopy"]
    login(["Đăng nhập khách hàng"])
    pwd(["Đăng nhập bằng email và mật khẩu"])
    google(["Đăng nhập bằng Google"])
    reset(["Khôi phục mật khẩu"])
    request(["Yêu cầu mã OTP"])
    send(["Gửi email chứa OTP"])
    account(["Quản lý phiên và thông tin tài khoản"])
    setpwd(["Đặt mật khẩu"])
    compare(["So sánh sản phẩm"])
    advice(["Tư vấn theo nhu cầu"])
  end
  guest --- login
  guest --- reset
  guest --- compare
  customer --- account
  customer --- compare
  third ---|Google| google
  third ---|SMTP| send
  third ---|Dịch vụ AI khi được gọi| advice
  pwd -->|"chuyên biệt hóa"| login
  google -->|"chuyên biệt hóa"| login
  reset -.->|"«extend» · chọn quên mật khẩu"| login
  reset -.->|"«include»"| request
  send -.->|"«extend» · tài khoản đủ điều kiện nhận OTP"| request
  setpwd -.->|"«extend» · có tùy chọn đặt mật khẩu"| account
  advice -.->|"«extend» · gửi nhu cầu riêng"| compare
```

### Đặt hàng, địa chỉ và vòng đời đơn

```mermaid
flowchart LR
  customer["◯<br/>╱│╲<br/>╱ ╲<br/>Khách hàng"]
  third["◯<br/>╱│╲<br/>╱ ╲<br/>Bên cung cấp dịch vụ thứ 3"]
  subgraph app["Getshopy"]
    order(["Đặt hàng"])
    address(["Xác định địa chỉ giao hàng"])
    manual(["Nhập địa chỉ"])
    saved(["Dùng địa chỉ đã lưu"])
    map(["Chọn địa chỉ trên bản đồ"])
    geo(["Dùng vị trí hiện tại"])
    geocode(["Tra địa chỉ từ tọa độ"])
    check(["Kiểm tra đơn và tính lại tiền"])
    voucher(["Áp dụng voucher"])
    points(["Dùng điểm thưởng"])
    vietqr(["Đặt hàng qua VietQR"])
    cod(["Đặt hàng thanh toán COD"])
    switch(["Chuyển đơn chờ sang COD"])
    webhook(["Tiếp nhận thông báo chuyển khoản"])
    history(["Xem và theo dõi đơn hàng"])
    details(["Mở chi tiết đơn"])
    tracking(["Hiển thị bản đồ theo dõi"])
    cancel(["Hủy đơn"])
    invoice(["Tải hóa đơn PDF"])
  end
  customer --- order
  customer --- history
  third ---|Dịch vụ bản đồ| map
  third ---|Nominatim| geocode
  third ---|SePay| webhook
  third ---|Dịch vụ bản đồ| tracking
  order -.->|"«include»"| address
  order -.->|"«include»"| check
  manual -->|"chuyên biệt hóa"| address
  saved -->|"chuyên biệt hóa"| address
  map -->|"chuyên biệt hóa"| address
  geo -.->|"«extend» · thử tự động hoặc bấm định vị"| map
  geocode -.->|"«extend» · đã ghim điểm hợp lệ"| map
  voucher -.->|"«extend» · khách nhập mã"| order
  points -.->|"«extend» · có điểm và khách chọn dùng"| order
  vietqr -->|"chuyên biệt hóa"| order
  cod -->|"chuyên biệt hóa"| order
  switch -.->|"«extend» · đóng hộp QR và đơn đủ điều kiện"| vietqr
  details -.->|"«extend» · chọn một đơn"| history
  details -.->|"«include»"| tracking
  cancel -.->|"«extend» · đơn cho phép hủy"| history
  invoice -.->|"«extend» · chọn tải PDF"| history
```

### Quản lý khách hàng và email

```mermaid
flowchart LR
  admin["◯<br/>╱│╲<br/>╱ ╲<br/>Quản trị viên"]
  third["◯<br/>╱│╲<br/>╱ ╲<br/>Bên cung cấp dịch vụ thứ 3"]
  subgraph app["Getshopy"]
    manage(["Quản lý khách hàng"])
    create(["Tạo tài khoản khách hàng"])
    welcome(["Gửi email chào mừng"])
  end
  admin --- manage
  admin --- create
  third ---|SMTP| welcome
  create -->|"chuyên biệt hóa thao tác quản lý"| manage
  welcome -.->|"«extend» · chọn gửi email lúc tạo"| create
```

### Điều kiện quan trọng trong checkout

- Nếu địa chỉ còn trống, khi mở bản đồ giao diện có thể thử định vị tự động. Khách cũng có thể bấm lấy vị trí hoặc tự chạm bản đồ để ghim. Nếu trình duyệt từ chối quyền hoặc định vị quá thô, khách có thể chọn điểm hoặc nhập địa chỉ. Khi tra địa chỉ lỗi, giao diện giữ tọa độ và yêu cầu khách bổ sung nội dung còn thiếu.
- VietQR tạo đơn chờ thanh toán và giữ chỗ tồn kho. COD tạo đơn đã xác nhận và ghi nhận xuất tồn kho. Webhook do SePay khởi phát độc lập sau khi nhận giao dịch.
- Khi khách đóng hộp QR, giao diện gửi yêu cầu đổi sang COD. Nếu đơn đã được thanh toán, hệ thống có thể trả kết quả đã thanh toán thay cho chuyển phương thức.

Nguồn đối chiếu gồm [đăng nhập và khôi phục](../ktln-Getshopy/qu-n-ly-ban-l/source/client/src/components/b2c/AuthModal.jsx), [API khôi phục](../ktln-Getshopy/qu-n-ly-ban-l/source/server/src/routes/passwordReset.js), [checkout và chọn vị trí](../ktln-Getshopy/qu-n-ly-ban-l/source/client/src/pages/b2c/Checkout.jsx), [xử lý tạo đơn](../ktln-Getshopy/qu-n-ly-ban-l/source/server/src/services/payment/checkoutService.js), [lịch sử đơn](../ktln-Getshopy/qu-n-ly-ban-l/source/client/src/pages/b2c/Account.jsx), [API thanh toán](../ktln-Getshopy/qu-n-ly-ban-l/source/server/src/routes/payment.js), [so sánh sản phẩm](../ktln-Getshopy/qu-n-ly-ban-l/source/client/src/pages/b2c/Compare.jsx) và [API quản trị khách hàng](../ktln-Getshopy/qu-n-ly-ban-l/source/server/src/routes/b2b.js).

## Đối chiếu từng chức năng

| Chức năng | Tác nhân hoặc bên tham gia | Luồng chính | Lựa chọn, mở rộng hoặc ngoại lệ |
| --- | --- | --- | --- |
| Tìm kiếm bằng từ khóa | Khách vãng lai | 1. Khách nhập từ khóa. 2. Giao diện gửi từ khóa và bộ lọc. 3. API truy vấn và trả kết quả để hiển thị. | Chọn bộ lọc, đổi cách sắp xếp và chuyển trang là các biến thể của tìm kiếm. Danh sách có thể rỗng. |
| Tìm kiếm theo mô tả | Khách vãng lai, bên cung cấp dịch vụ thứ 3 nếu được gọi | 1. Khách gửi mô tả. 2. AI-Bot phân tích từ khóa và điều kiện. 3. Dịch vụ truy vấn danh mục và trả sản phẩm. | AI-Bot phân tích nhu cầu rồi tra danh mục. Nếu mô hình ngôn ngữ lỗi, dùng cách phân tích dự phòng khi khả dụng. |
| Tìm kiếm bằng ảnh | Khách vãng lai, bên cung cấp dịch vụ thứ 3 nếu được gọi | 1. Khách chọn ảnh. 2. Giao diện gửi ảnh đã mã hóa. 3. AI-Bot xử lý ảnh và tìm sản phẩm liên quan. | Có thể tìm chỉ từ ảnh hoặc dùng nhánh kết hợp mô tả và ảnh ở điểm nhập có hỗ trợ. Ảnh sai định dạng bị từ chối. |
| Tìm kiếm bằng giọng nói | Khách vãng lai, bên cung cấp dịch vụ thứ 3 nếu được gọi | 1. Khách bắt đầu và kết thúc ghi âm. 2. Giao diện gửi âm thanh. 3. AI-Bot nhận dạng và trả văn bản. | Nhận dạng giọng nói là bước bắt buộc của luồng ghi âm. Khách dùng bàn phím qua luồng từ khóa khi không ghi âm được. |
| So sánh sản phẩm | Khách vãng lai, bên cung cấp dịch vụ thứ 3 nếu được gọi | 1. Khách mở trang so sánh. 2. Giao diện hiển thị thông số cạnh nhau. 3. Nếu khách yêu cầu tư vấn, giao diện gửi thông tin thiết bị đến AI-Bot. | So sánh cơ bản gọi tư vấn AI tự động. Tư vấn theo nhu cầu bổ sung mở rộng So sánh sản phẩm khi khách gửi nhu cầu riêng. |
| Trò chuyện với trợ lý mua sắm | Khách vãng lai, bên cung cấp dịch vụ thứ 3 nếu được gọi | 1. Khách gửi câu hỏi. 2. AI-Bot xác định ý định và tìm ngữ cảnh. 3. Giao diện hiển thị phản hồi. | Tra cứu sản phẩm và gọi mô hình phụ thuộc ý định. Phản hồi theo mẫu là luồng dự phòng khi mô hình lỗi. |
| Đăng ký tài khoản | Khách vãng lai | 1. Khách nhập họ tên, email, mật khẩu và số điện thoại nếu có. 2. Backend kiểm tra dữ liệu và email trùng. 3. Backend băm mật khẩu, tạo tài khoản và trả thông tin phiên. | Số điện thoại là dữ liệu tùy chọn. Tạo tài khoản thành công trả phiên ngay. Email trùng hoặc dữ liệu sai bị từ chối. |
| Đăng nhập | Khách vãng lai, bên cung cấp dịch vụ thứ 3 ở nhánh tích hợp | 1. Khách gửi email và mật khẩu. 2. Backend kiểm tra tài khoản và mật khẩu. 3. Backend cấp token khi xác thực thành công. | Email và mật khẩu hoặc Google là hai phương thức thay thế. Quên mật khẩu có thể mở từ màn hình đăng nhập rồi quay lại đăng nhập. |
| Khôi phục mật khẩu | Khách vãng lai, bên cung cấp dịch vụ thứ 3 ở nhánh tích hợp | 1. Khách gửi yêu cầu OTP. 2. Khách nhận mã qua email. 3. Khách gửi mã cùng mật khẩu mới để hệ thống xác minh và cập nhật. | Gửi email OTP là bước của nhánh đủ điều kiện. Có thể yêu cầu gửi lại theo giới hạn. OTP sai, hết hạn hoặc vượt số lần thử bị từ chối. |
| Quản lý giỏ hàng | Khách vãng lai, khách hàng | 1. Khách thêm biến thể vào giỏ. 2. Giao diện cập nhật các dòng hàng. 3. Khách chỉnh số lượng hoặc tiếp tục thanh toán. | Thêm biến thể, đổi số lượng và xóa dòng là các thao tác trên giỏ. Chuyển sang checkout do khách chọn. |
| Quản lý phiên và thông tin tài khoản | Khách hàng | 1. Khách mở trang tài khoản. 2. Giao diện lấy thông tin hồ sơ từ API. 3. Khách xem hồ sơ và thực hiện thao tác cần thiết. | Đặt mật khẩu mở rộng Quản lý phiên và thông tin tài khoản khi tùy chọn xuất hiện. Đăng xuất do khách chọn. |
| Đặt hàng | Khách hàng, bên cung cấp dịch vụ thứ 3 ở nhánh tích hợp | 1. Khách xác nhận sản phẩm, địa chỉ và phương thức thanh toán. 2. Máy chủ tính lại số tiền, kiểm tra ưu đãi và tồn kho. 3. Máy chủ tạo đơn, xử lý tồn kho và trả thông tin đặt hàng. | Đặt hàng bao gồm Xác định địa chỉ giao hàng và Kiểm tra đơn và tính lại tiền. Có thể dùng địa chỉ lưu, chọn trên bản đồ, áp dụng voucher hoặc dùng điểm. VietQR và COD là hai nhánh thanh toán. |
| Xem và theo dõi đơn hàng | Khách hàng, bên cung cấp dịch vụ thứ 3 ở nhánh tích hợp | 1. Khách mở lịch sử đơn. 2. API trả danh sách đơn của tài khoản. 3. Khách chọn đơn để xem chi tiết và tiến độ. | Mở chi tiết đơn, hủy đơn và tải PDF là các thao tác tùy chọn. Bản đồ theo dõi được hiển thị trong chi tiết đơn. |
| Đánh giá sản phẩm | Khách hàng | 1. Khách chọn số sao. 2. Khách nhập nhận xét và gửi. 3. API ghi nhận đánh giá. | Giao diện yêu cầu đăng nhập trước khi gửi. API yêu cầu có điểm đánh giá và nhận xét. |
| Xem gợi ý cá nhân hóa | Khách hàng | 1. Trang chủ yêu cầu gợi ý. 2. Backend lấy kết quả gợi ý và dữ liệu sản phẩm. 3. Giao diện hiển thị danh sách. | Danh sách bán chạy là kết quả dự phòng khi danh sách cá nhân hóa thiếu hoặc lỗi. |
| Đăng nhập và quản lý phiên quản trị | Quản trị viên | 1. Quản trị viên gửi thông tin đăng nhập. 2. Backend kiểm tra và cấp token. 3. Giao diện mở khu vực quản trị. | Đăng nhập quản trị dùng thông tin quản trị. Đăng xuất kết thúc phiên trên giao diện. |
| Quản lý chi nhánh | Quản trị viên | 1. Mở danh sách chi nhánh. 2. Chọn thêm hoặc sửa. 3. Gửi thông tin và nhận kết quả lưu. | Xem danh sách, thêm, sửa và xóa là các nhánh do quản trị viên chọn. Tên bắt buộc khi thêm. |
| Quản lý thương hiệu | Quản trị viên | 1. Mở danh sách thương hiệu. 2. Chọn thêm hoặc sửa. 3. Gửi thông tin và nhận kết quả lưu. | Xem danh sách, thêm, sửa và xóa là các nhánh do quản trị viên chọn. Tên bắt buộc khi thêm. |
| Quản lý sản phẩm | Quản trị viên | 1. Mở danh sách và tìm sản phẩm. 2. Chọn tạo hoặc mở hồ sơ để sửa. 3. Gửi thông tin sản phẩm để lưu. | Có thể chỉ tra cứu, tạo, sửa hoặc xóa. Tạo mới yêu cầu tên và giá. |
| Quản lý flash sale | Quản trị viên | 1. Mở danh sách chương trình. 2. Nhập thời gian, điều kiện và đối tượng. 3. Gửi cấu hình để kiểm tra và lưu. | Có thể xem, tạo, sửa hoặc xóa. Khi tạo, kiểm tra sản phẩm và thời gian giảm giá trùng. |
| Quản lý khách hàng | Quản trị viên, bên cung cấp dịch vụ thứ 3 ở nhánh tích hợp | 1. Tìm hoặc lọc khách hàng. 2. Mở hồ sơ để xem thống kê hoặc chỉnh thông tin. 3. Gửi thay đổi và nhận phản hồi. | Có thể lọc, xem hồ sơ, thêm, sửa, cập nhật điểm hoặc đổi trạng thái. Gửi thư chào mừng mở rộng nhánh tạo khách hàng khi được chọn. |
| Phản hồi đánh giá sản phẩm | Quản trị viên | 1. Mở danh sách đánh giá. 2. Chọn nhận xét và nhập phản hồi. 3. Gửi phản hồi để lưu. | Xem đánh giá trước khi gửi phản hồi. Nội dung trống hoặc đánh giá không còn tồn tại bị từ chối. |
| Theo dõi thực hiện đơn hàng | Quản trị viên | 1. Mở trang giao nhận. 2. Giao diện yêu cầu dữ liệu thực hiện đơn và SLA. 3. Hiển thị số liệu trả về. | Xem dữ liệu thực hiện đơn và SLA theo các truy vấn riêng. Xác nhận đã giao là thao tác riêng. |
| Xác nhận đã giao hàng | Quản trị viên | 1. Gửi yêu cầu xác nhận đã giao. 2. Dịch vụ kiểm tra đơn và trạng thái. 3. Dịch vụ ghi nhận kết quả. | Xác nhận chỉ được chấp nhận khi trạng thái đơn cho phép. Đơn không tồn tại hoặc trạng thái sai bị từ chối. |
| Đối soát thanh toán | Quản trị viên | 1. Yêu cầu số liệu đối soát. 2. Backend truy vấn dữ liệu. 3. Quản trị viên xem kết quả và các giao dịch cần kiểm tra. | Xem số liệu tổng hợp hoặc hàng đợi giao dịch. Ghi nhận hoàn tiền là thao tác có điều kiện và có thể gọi riêng. |
| Ghi nhận hoàn tiền | Quản trị viên | 1. Chọn giao dịch cần hoàn. 2. Gửi yêu cầu ghi nhận. 3. Backend kiểm tra và cập nhật giao dịch. | Kiểm tra giao dịch trước khi ghi nhận. Giao dịch không phù hợp hoặc đã ghi nhận hoàn bị từ chối. |
| Xem dashboard kinh doanh | Quản trị viên | 1. Mở dashboard. 2. Giao diện gọi API KPI và doanh thu. 3. Hiển thị các số liệu và biểu đồ. | Xem KPI và chọn chiều doanh thu theo thời gian, chi nhánh hoặc danh mục. |
| Tra cứu dữ liệu đơn hàng phân tích | Quản trị viên | 1. Yêu cầu trang dữ liệu đơn. 2. Backend truy vấn kho phân tích. 3. Trả kết quả để giao diện hiển thị. | Có thể xem trang tiếp theo. Truy vấn lỗi không có kết quả mới. |
| Xem báo cáo tài chính và voucher | Quản trị viên | 1. Mở trang tài chính. 2. Giao diện gọi API tương ứng. 3. Hiển thị số liệu tổng hợp. | Có thể xem tổng hợp tài chính hoặc thống kê voucher. |
| Theo dõi cảnh báo | Quản trị viên | 1. Mở mục cảnh báo. 2. Giao diện yêu cầu cảnh báo đang hoạt động. 3. Hiển thị kết quả. | Có thể xem cảnh báo đang hoạt động hoặc lịch sử. |
| Phân tích hành vi khách hàng | Quản trị viên | 1. Mở trang phân tích hành vi. 2. Chọn nhóm hoặc khoảng dữ liệu phù hợp. 3. Giao diện gọi các API và hiển thị kết quả. | Có thể xem phễu, sản phẩm, tìm kiếm, thiết bị, nguồn truy cập, thời gian và số liệu AI. |
| Kiểm duyệt dữ liệu chatbot | Quản trị viên | 1. Mở danh sách nhật ký. 2. Lọc và chọn hội thoại. 3. Gửi nhãn ý định đã hiệu chỉnh. | Có thể chỉ xem và lọc nhật ký, xem thống kê hoặc gửi nhãn hiệu chỉnh. Gửi nhãn yêu cầu có nội dung. |
| Quản lý đơn hàng | Quản trị viên | 1. Tra cứu đơn qua chức năng phân tích. 2. Xem tình trạng xử lý. 3. Gọi chức năng xác nhận đã giao khi đủ điều kiện. | Tra cứu, theo dõi và xác nhận giao là các mục tiêu riêng có thể được thực hiện tùy trạng thái và nhu cầu. |
| Thông báo giao dịch chuyển khoản | Bên cung cấp dịch vụ thứ 3 (SePay) | 1. SePay gửi thông báo. 2. Getshopy xác thực và đọc dữ liệu. 3. Getshopy đối chiếu và xử lý giao dịch. | Webhook hợp lệ được đối soát. Khi cần xác minh thêm, giao dịch vào diện xử lý. SePay là dịch vụ thuộc tác nhân bên thứ ba. |
| Hỗ trợ đăng nhập Google | Bên cung cấp dịch vụ thứ 3 (Google) | 1. Google cấp token định danh. 2. Getshopy xác minh token và email. 3. Backend xử lý tài khoản và cấp phiên. | Google chỉ tham gia khi khách chọn cách đăng nhập Google. Có thể tạo mới hoặc liên kết tài khoản theo điều kiện. |
| Gửi email giao dịch | Bên cung cấp dịch vụ thứ 3 (Dịch vụ email SMTP) | 1. Luồng nghiệp vụ yêu cầu gửi email. 2. Getshopy tạo nội dung thư. 3. Dịch vụ gửi qua SMTP. | SMTP gửi OTP hoặc thư chào mừng theo nghiệp vụ. SMTP thiếu cấu hình hoặc lỗi gửi làm nhánh gửi thư thất bại. |
| Hỗ trợ các chức năng AI | Bên cung cấp dịch vụ thứ 3 (Nhà cung cấp mô hình bên ngoài) | 1. AI-Bot chuẩn bị dữ liệu đầu vào. 2. Gửi yêu cầu suy luận. 3. Dùng kết quả cho chức năng đang xử lý. | Loại đầu vào và nhà cung cấp phụ thuộc tính năng và cấu hình. Một số luồng có phản hồi dự phòng. |
| Cung cấp bản đồ cho luồng giao nhận | Bên cung cấp dịch vụ thứ 3 (Dịch vụ bản đồ) | 1. Trình duyệt yêu cầu các ô bản đồ. 2. Dịch vụ bản đồ trả dữ liệu. 3. Giao diện hiển thị lớp nền và các điểm minh họa. | Dịch vụ bản đồ tham gia khi giao diện tải lớp nền. Trình diễn chuyển động là mô phỏng trong giao diện. |
| Khởi tạo luồng đồng bộ | Kỹ sư dữ liệu | 1. Khởi chạy bootstrap. 2. Kiểm tra và chuẩn bị tài nguyên lưu trữ. 3. Đồng bộ dữ liệu danh mục và cấu hình connector. | Khởi tạo bucket, đồng bộ danh mục và cấu hình connector là các bước bootstrap theo cấu hình. Có thể dừng khi kiểm tra tài nguyên thất bại. |
| Vận hành luồng CDC | Kỹ sư dữ liệu | 1. Debezium thu nhận thay đổi. 2. Kafka chuyển sự kiện cho connector đích. 3. Connector ghi Parquet và kỹ sư theo dõi tiến độ. | Luồng CDC vận hành và theo dõi offset. Gián đoạn dẫn đến thao tác phục hồi riêng nếu cần. |
| Dựng dữ liệu phân tích và dữ liệu phục vụ AI | Kỹ sư dữ liệu | 1. Khởi chạy dbt build. 2. dbt dựng model theo quan hệ phụ thuộc. 3. Kỹ sư kiểm tra kết quả build. | Có thể chạy dbt thủ công hoặc theo lịch. Lịch tránh hai lượt chạy chồng nhau. |
| Kiểm thử và đối soát dữ liệu | Kỹ sư dữ liệu | 1. Chạy kiểm thử và model audit. 2. Đọc kết quả checksum. 3. Đối chiếu kết quả giữa các tầng. | Nếu checksum lệch, rà nguồn và các bước xử lý. Nếu kiểm thử không chạy được, chưa có kết luận đối soát. |
| Tiếp tục hoặc chạy lại xử lý sau gián đoạn | Kỹ sư dữ liệu | 1. Xác định bước gián đoạn. 2. Kiểm tra offset và dữ liệu đã ghi. 3. Chạy lại bước cần thiết và đối soát. | Tùy trạng thái, tiếp tục từ offset hoặc chạy lại bước cần thiết rồi đối soát. |
| Xuất và khôi phục dữ liệu | Kỹ sư dữ liệu | 1. Chạy script xuất tạo bản dump. 2. Cung cấp dump cho môi trường đích. 3. Chạy script nhập và kiểm tra kết quả. | Có thể chỉ xuất bản sao hoặc dùng tệp dump để khôi phục. Kiểm tra kết quả khôi phục sau khi chạy. |
| Chuẩn bị dữ liệu thử nghiệm | Kỹ sư dữ liệu | 1. Chọn tác vụ seed. 2. Cấu hình lượt chạy. 3. Kiểm tra dữ liệu sau khi nạp. | Có thể seed danh mục hoặc sinh dữ liệu demo. Dữ liệu demo có sẵn cần tùy chọn đặt lại nếu muốn sinh lại. |
| Huấn luyện lại mô hình gợi ý | Kỹ sư AI | 1. Kích hoạt lượt huấn luyện. 2. Dịch vụ tải dữ liệu và xây dựng mô hình. 3. Kiểm tra kết quả hoặc trạng thái chạy. | Huấn luyện theo lịch hoặc thủ công. Lượt có thể bỏ qua khi đang có lượt chạy hoặc chưa có dữ liệu mới. |
| Đánh giá ngoại tuyến mô hình gợi ý | Kỹ sư AI | 1. Chuẩn bị dữ liệu đánh giá. 2. Chạy mô hình và các phương pháp cơ sở. 3. Tổng hợp chỉ số để so sánh. | Đo chất lượng ngoại tuyến. Đo độ trễ suy luận có kịch bản riêng nếu cần. |
| Tra cứu kết quả gợi ý | Luồng gọi nội bộ giữa Ecommerce và AI-Rec | 1. Gửi yêu cầu theo khách hàng. 2. Dịch vụ tính hoặc lấy kết quả. 3. Trả danh sách xếp hạng cho ứng dụng. | Có thể dùng kết quả đã tính hoặc suy luận với lượt mua và hành vi mới. Ecommerce và AI-Rec là các phân hệ nội bộ. |
| Dự đoán mua lại trong một khoảng thời gian | Kỹ sư AI | 1. Gửi định danh khách và tham số khoảng dự đoán. 2. Dịch vụ tính xác suất mua lại. 3. API trả kết quả. | Có thể tra cứu theo khách hoặc gửi dữ liệu mua mới. Tham số sai ràng buộc bị từ chối. |
| Huấn luyện và đánh giá mô hình dự đoán mua lại | Kỹ sư AI | 1. Kích hoạt lượt huấn luyện. 2. Theo dõi kết quả thực thi. 3. Chạy benchmark và đọc số đo. | Huấn luyện theo lịch hoặc yêu cầu nền. Đánh giá benchmark chạy riêng để lấy số đo. |
| Giám sát tình trạng hệ thống | Quản trị viên được cấp quyền vận hành | 1. Mở dashboard. 2. Chọn dịch vụ hoặc khoảng thời gian. 3. Xem chỉ số và đối chiếu nhật ký. | Có thể lọc theo dịch vụ và thời gian, đối chiếu chỉ số với nhật ký. |
| Build và triển khai ứng dụng | Quản trị viên được cấp quyền triển khai | 1. Kích hoạt workflow. 2. Quy trình chọn bản build và triển khai. 3. Script kiểm tra tình trạng sau triển khai. | Có thể khởi chạy từ PR đủ điều kiện hoặc thủ công. Quay lui là nhánh khi kiểm tra sau triển khai thất bại. |
| Kiểm thử tải và diễn tập triển khai | Quản trị viên được cấp quyền vận hành | 1. Chuẩn bị môi trường đích. 2. Chạy kịch bản kiểm thử hoặc diễn tập. 3. Đọc chỉ số và trạng thái hoàn tất. | Có thể dùng k6 đo tải hoặc Kubernetes demo để diễn tập. k6 đánh giá theo ngưỡng cấu hình. |
