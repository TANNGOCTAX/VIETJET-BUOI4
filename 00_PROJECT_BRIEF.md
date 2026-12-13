# 00 — PROJECT BRIEF: VIETJET

## 1. Tổng quan

Xây dựng website du lịch kết hợp tìm kiếm chuyến bay và khám phá tour. Tên dự án: **Vietjet**.

Website có 6 nhóm trang chính:
- Trang chủ (Home)
- Danh sách chuyến bay (Flights)
- Chi tiết chuyến bay (Flight Detail)
- Danh sách tour (Tours)
- Chi tiết tour (Tour Detail)
- Giỏ hàng và đăng ký (Cart / Registration)

Ngôn ngữ giao diện: tiếng Việt là mặc định. Có thể chuẩn bị cấu trúc để bổ sung tiếng Anh sau này, nhưng không cần triển khai đa ngôn ngữ trong phiên bản đầu.

## 2. Mục tiêu

- Giúp người dùng tìm chuyến bay theo điểm đi, điểm đến và ngày bay.
- Hỗ trợ lựa chọn vé một chiều hoặc khứ hồi.
- Cho phép lọc chuyến bay theo giá, hãng, giờ khởi hành, loại hành trình và hạng dịch vụ.
- Trưng bày 8 tour nổi bật tại trang chủ.
- Cho phép xem chi tiết và chọn tour.
- Gom chuyến bay và tour đã chọn vào giỏ hàng.
- Thu thập thông tin khách hàng và hiển thị xác nhận đăng ký thành công.

## 3. Công nghệ bắt buộc

- HTML5.
- CSS3.
- JavaScript thuần (Vanilla JavaScript, ES modules).
- Không dùng backend do người dùng yêu cầu.
- Không dùng React, Vue, Angular, Next.js, Nuxt hoặc framework frontend.
- Database: SQLite thông qua thư viện SQLite WebAssembly tương thích trình duyệt, ví dụ `sql.js` hoặc giải pháp SQLite WASM tương đương.
- Vì chạy trên trình duyệt, dữ liệu SQLite cần được nạp/lưu qua IndexedDB hoặc cơ chế lưu trữ phía client. Không giả định trình duyệt có thể mở trực tiếp file SQLite trên máy chủ.
- Có thể dùng thư viện nhỏ cho icon hoặc ngày tháng nếu thật sự cần; ưu tiên ít phụ thuộc.

## 4. Định hướng dữ liệu

- Tạo dữ liệu mẫu có cấu trúc cho chuyến bay, hãng hàng không, sân bay, hạng vé, tour và lịch trình.
- Dữ liệu mẫu phải được đánh dấu rõ là demo.
- Không khẳng định giá, lịch bay, số ghế hoặc tình trạng chỗ là dữ liệu trực tiếp.
- Thiết kế lớp truy cập dữ liệu để sau này có thể thay nguồn dữ liệu demo bằng API/backend thật.

## 5. Quy tắc nghiệp vụ

### Chuyến bay
- Người dùng nhập điểm đi, điểm đến, ngày đi và tùy chọn ngày về.
- Loại vé: một chiều hoặc khứ hồi.
- Hỗ trợ chọn hạng phổ thông hoặc thương gia.
- Kết quả tìm kiếm hiển thị hãng bay, mã chuyến bay, giờ đi/đến, thời gian bay, điểm nối chuyến (nếu có), giá và tiện ích.
- Bộ lọc có thể kết hợp nhiều điều kiện.
- Khi người dùng chọn một lựa chọn vé, lưu lựa chọn vào giỏ hàng.

### Tour
- Trang chủ hiển thị 8 tour nổi bật.
- Trang danh sách tour có bộ lọc giá và các tiêu chí liên quan.
- Chi tiết tour cần có thông tin khởi hành, điểm đến, số ngày/đêm, phương tiện/chuyến bay nếu có, giá, dịch vụ và lịch trình từng ngày.
- Khi chọn tour, lưu tour vào giỏ hàng.

### Giỏ hàng
- Có thể chứa nhiều chuyến bay và tour.
- Hiển thị thông tin, số lượng, đơn giá và tổng tạm tính.
- Cho phép xóa từng mục và xóa toàn bộ giỏ hàng.
- Lưu giỏ hàng qua lần tải lại trang bằng localStorage hoặc IndexedDB.
- Không thu thập thông tin thẻ thanh toán trong phiên bản này.
- Khi gửi đăng ký, kiểm tra dữ liệu bắt buộc, hiển thị trạng thái thành công và mã đăng ký demo.

## 6. Gửi email

Yêu cầu mong muốn: gửi email từ `nvhai061993@gmail.com` đến email khách hàng sau khi đăng ký.

Giới hạn: frontend thuần không thể bảo mật thông tin xác thực Gmail hoặc tự gửi email đáng tin cậy. Không được nhúng mật khẩu Gmail, refresh token hoặc private API key trong JavaScript.

Giải pháp được phép:
1. **Demo:** tạo nội dung email và dùng `mailto:` để mở ứng dụng email mặc định; đây không phải gửi tự động.
2. **Triển khai thật:** tích hợp Gmail API/OAuth hoặc nhà cung cấp email giao dịch thông qua backend/serverless function an toàn. Dù giao diện vẫn thuần HTML/CSS/JS, chức năng gửi email cần một dịch vụ trung gian.
3. Không được hiển thị thông báo “đã gửi email” nếu chưa nhận được xác nhận thành công từ dịch vụ gửi email.

## 7. Ngoài phạm vi phiên bản đầu

- Thanh toán trực tuyến.
- Đặt chỗ thật với hãng hàng không.
- Đồng bộ giá vé và tình trạng chỗ theo thời gian thực.
- Đăng nhập tài khoản, phân quyền quản trị.
- Quản lý booking qua backend.
- Gửi email tự động nếu chưa cấu hình dịch vụ gửi email an toàn.

## 8. Tiêu chí chất lượng

- Giao diện chỉn chu, thống nhất, dễ sử dụng.
- Không có liên kết chết hoặc nút bấm không hoạt động.
- Có trạng thái loading, empty state, lỗi nhập liệu và xác nhận thao tác.
- Không dùng dữ liệu thật giả mạo.
- Không để lộ thông tin nhạy cảm trong mã nguồn phía client.
- Mã nguồn tách file, dễ bảo trì và có chú thích ở phần nghiệp vụ quan trọng.
