# 02 — PAGE SPECIFICATIONS & USER FLOWS

## 1. Điều hướng và URL

Dùng URL hash routing đơn giản để không cần server rewrite:
- `#/` — Home
- `#/flights` — Flights
- `#/flight/:id` — Flight Detail
- `#/tours` — Tours
- `#/tour/:id` — Tour Detail
- `#/cart` — Cart

Có thể triển khai router nhẹ bằng JavaScript thuần. Khi tải trực tiếp một hash URL, phải render đúng trang.

## 2. Home (`#/`)

### Flight search form
Trường:
- `tripType`: `one-way` hoặc `round-trip`.
- `origin`: sân bay/địa điểm đi.
- `destination`: sân bay/địa điểm đến.
- `departureDate`: ngày đi.
- `returnDate`: ngày về, bắt buộc khi khứ hồi.
- `passengers`: số hành khách, mặc định 1.
- `cabinClass`: economy hoặc business.

Validation:
- Điểm đi và điểm đến không được trùng nhau.
- Điểm đi, điểm đến, ngày đi là bắt buộc.
- Ngày đi không được ở quá khứ.
- Ngày về phải sau hoặc bằng ngày đi theo quy tắc sản phẩm đã chọn.
- Khi chọn một chiều, ẩn và bỏ qua ngày về.

Khi bấm Tìm kiếm:
- Lưu tiêu chí tìm kiếm vào state/session.
- Điều hướng đến `#/flights` và render kết quả khớp.
- Nếu không có kết quả, hiển thị empty state và nút xóa bộ lọc/chỉnh tìm kiếm.

### Tour nổi bật
- Lấy 8 tour có `featured = 1`.
- Card click mở `#/tour/:id`.

### Airline logos
- Click hãng bay mở `#/flights?airline=:airlineId` hoặc lưu bộ lọc vào state trước khi điều hướng.
- Router cần hỗ trợ query string sau hash hoặc dùng state nội bộ nhất quán.

## 3. Flights (`#/flights`)

### Sidebar filters
- `sortPrice`: asc / desc.
- `tripType`: one-way / round-trip / all.
- `routeType`: direct / connecting / multi-city / all.
- `airlineIds`: mảng hãng được chọn.
- `departureTimeRanges`: mảng khoảng giờ.
- `cabinClass`: economy / business / all.

Bộ lọc phải kết hợp đồng thời, không ghi đè lẫn nhau. Có nút “Xóa tất cả”.

### Flight results
Mỗi kết quả tối thiểu gồm:
- ID.
- Hãng hàng không.
- Mã chuyến bay.
- Sân bay đi/đến.
- Thời điểm đi/đến.
- Ngày đi.
- Thời lượng.
- Số điểm dừng.
- Loại máy bay.
- Các lựa chọn hạng vé và giá.

Click card hoặc nút “Xem chi tiết” mở `#/flight/:id`. Nếu ID không tồn tại, hiển thị trang không tìm thấy và đường dẫn quay lại.

## 4. Flight Detail (`#/flight/:id`)

- Hiển thị hành trình và thông tin hãng.
- Hiển thị loại máy bay theo record dữ liệu.
- Hiển thị hai lựa chọn hạng vé nếu có trong dữ liệu.
- Nút “Chọn vé” ở từng hạng.
- Khi chọn: thêm item vào cart với loại `flight`, flightId, fareClass, giá tại thời điểm chọn và mô tả hành trình.
- Tránh thêm trùng do double click; có thể disable nút trong lúc xử lý.
- Hiển thị toast hoặc thông báo inline “Đã thêm vào giỏ hàng”.
- Có nút “Đi đến giỏ hàng” và “Tiếp tục xem chuyến bay”.

## 5. Tours (`#/tours`)

### Filters
- Sắp xếp giá tăng/giảm.
- Đơn vị tổ chức/hãng tour.
- Điểm đến.
- Thời lượng tour.
- Ngày khởi hành nếu dữ liệu có.
- Hãng hàng không/giờ cất cánh chỉ áp dụng với tour có thông tin chuyến bay; không áp dụng cho tour không bay.

### Tour results
- Ảnh thumbnail.
- Tên tour.
- Đơn vị tổ chức.
- Điểm đi/đến.
- Ngày khởi hành.
- Số ngày/đêm.
- Hãng bay và giờ bay nếu có.
- Giá và dịch vụ.
- Nút “Xem chi tiết”.

## 6. Tour Detail (`#/tour/:id`)

- Hiển thị thông tin tour.
- Lịch trình từng ngày.
- Thông tin chuyến bay nếu có.
- Bao gồm/không bao gồm.
- Điều kiện và ghi chú.
- Chọn số lượng khách nếu phiên bản có hỗ trợ; mặc định 1 người.
- Nút “Chọn tour” thêm item `tour` vào giỏ hàng.
- Nếu tour đã có trong giỏ hàng, có thể cho phép thêm một lựa chọn khác hoặc cập nhật số lượng; chọn một hành vi nhất quán và thông báo rõ.

## 7. Cart (`#/cart`)

### Cart contents
- Nhóm “Chuyến bay” và “Tour du lịch”.
- Hiển thị tên, hành trình/điểm đến, ngày, hạng vé/loại tour, số lượng, giá.
- Xóa từng item.
- Xóa tất cả có confirm dialog.
- Tính tổng bằng số nguyên VND; định dạng `vi-VN`.
- Giỏ hàng rỗng có CTA quay lại tìm chuyến bay hoặc xem tour.

### Customer form
Trường bắt buộc:
- Họ và tên.
- Email.
- Số điện thoại.
- Đồng ý điều khoản.

Trường tùy chọn:
- Ghi chú.

Validation:
- Họ tên không rỗng.
- Email đúng định dạng cơ bản.
- Số điện thoại có độ dài hợp lý; cho phép dấu `+`, khoảng trắng và dấu gạch.
- Giỏ hàng không rỗng.
- Checkbox đồng ý phải được chọn.

### Submit
- Ngăn submit mặc định.
- Tạo registration ID demo duy nhất bằng `crypto.randomUUID()` nếu trình duyệt hỗ trợ, fallback an toàn.
- Lưu registration record ở local database.
- Hiển thị trang/trạng thái thành công, tóm tắt đăng ký và mã đăng ký.
- Nếu email provider chưa cấu hình, hiển thị rõ “Đăng ký demo đã được ghi nhận trên thiết bị; email chưa được gửi tự động” và có thể cung cấp nút `mailto:`.
- Nếu tích hợp email provider, chỉ thông báo gửi email thành công khi provider trả kết quả thành công.

## 8. Trạng thái giao diện bắt buộc

Mọi trang dữ liệu cần có:
- Loading/skeleton khi khởi tạo.
- Error state nếu không đọc được database.
- Empty state khi không có kết quả.
- Validation state ở form.
- Success feedback sau thao tác.
- Fallback ảnh khi URL ảnh hỏng.

## 9. Quy tắc dữ liệu demo

Tạo tối thiểu:
- 6 hãng hàng không.
- 12 chuyến bay demo, có nhiều hãng, giờ bay và mức giá.
- 8 tour nổi bật.
- Mỗi tour có ít nhất 3 ngày lịch trình (nếu tour dài hơn, tạo đủ số ngày).
- Mỗi chuyến bay có cả Economy và Business nếu dữ liệu demo hỗ trợ.
- Ghi rõ dữ liệu là minh họa, không phải lịch bay/giá vé đang mở bán.
