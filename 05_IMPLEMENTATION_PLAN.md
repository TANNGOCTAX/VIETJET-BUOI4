# 05 — IMPLEMENTATION PLAN & ACCEPTANCE CHECKLIST

## 1. Quy trình làm việc bắt buộc

Antigravity cần:
1. Đọc toàn bộ tài liệu dự án.
2. Tóm tắt phạm vi và nêu các điểm kỹ thuật có giới hạn.
3. Đề xuất cấu trúc file.
4. Triển khai theo từng giai đoạn.
5. Sau mỗi giai đoạn, chạy thử và sửa lỗi.
6. Không tự ý thay công nghệ hoặc bỏ yêu cầu.
7. Nếu cần thay đổi kiến trúc, giải thích lý do trước khi thực hiện.

## 2. Các giai đoạn

### Giai đoạn 1 — Project foundation
- Tạo cấu trúc thư mục.
- Tạo `index.html`, CSS tokens, layout cơ bản.
- Tạo header, footer, router hash.
- Kiểm tra responsive shell.

Nghiệm thu:
- Website chạy qua local server.
- Điều hướng các route hoạt động.
- Không có lỗi console nghiêm trọng.

### Giai đoạn 2 — Database và dữ liệu demo
- Tích hợp SQLite WASM.
- Tạo schema.
- Tạo IndexedDB persistence.
- Seed airlines, airports, flights, fares, tours, itinerary.
- Tạo repository layer.

Nghiệm thu:
- Database khởi tạo được.
- Refresh không làm mất dữ liệu cần lưu.
- Repository trả dữ liệu đúng.
- Có fallback khi storage không hỗ trợ.

### Giai đoạn 3 — Trang chủ
- Hero tìm chuyến bay.
- Form một chiều/khứ hồi.
- 8 tour nổi bật.
- Logo hãng bay.
- Điều hướng từ form, tour card và logo hãng.

Nghiệm thu:
- Validation đúng.
- Chọn ngày về chỉ xuất hiện ở khứ hồi.
- Search dẫn đến Flights.
- Tour card dẫn đến chi tiết.
- Logo hãng áp dụng filter tương ứng.

### Giai đoạn 4 — Flights và Flight Detail
- Sidebar filter.
- Danh sách chuyến bay.
- Sort giá tăng/giảm.
- Filter kết hợp.
- Chi tiết chuyến bay.
- Hai hạng vé và thao tác thêm vào cart.

Nghiệm thu:
- Kết quả thay đổi đúng theo filter.
- Không có kết quả thì hiển thị empty state.
- Chọn hạng vé thêm đúng item/giá vào cart.
- Nút quay lại và đi đến cart hoạt động.

### Giai đoạn 5 — Tours và Tour Detail
- Sidebar filter tour.
- Tour cards.
- Chi tiết tour.
- Lịch trình từng ngày.
- Chọn tour thêm vào cart.

Nghiệm thu:
- Hiển thị đủ 8 tour nổi bật ở Home.
- Bộ lọc tour hoạt động.
- Lịch trình đúng thứ tự ngày.
- Chọn tour thêm đúng dữ liệu vào cart.

### Giai đoạn 6 — Cart và đăng ký
- Hiển thị flight/tour.
- Xóa từng mục và xóa toàn bộ.
- Tính tổng.
- Form khách hàng.
- Tạo registration ID.
- Confirmation state.
- Email service abstraction và mailto fallback.

Nghiệm thu:
- Cart giữ dữ liệu sau refresh.
- Tổng tiền tính đúng.
- Form chặn dữ liệu không hợp lệ.
- Đăng ký demo tạo record local.
- Không hiển thị “email đã gửi” nếu chưa có provider xác nhận.
- Có thông báo rõ dữ liệu đang lưu cục bộ.

### Giai đoạn 7 — QA và hoàn thiện
- Kiểm thử viewport mobile/tablet/desktop.
- Kiểm tra mọi nút và liên kết.
- Kiểm tra console.
- Kiểm tra ảnh lỗi và fallback.
- Kiểm tra dữ liệu trống.
- Kiểm tra route sai ID.
- Kiểm tra bàn phím và focus.
- Viết README hướng dẫn chạy.

## 3. Acceptance checklist tổng

### Thiết kế
- [ ] Nền sáng/trắng, màu chính #ee1d23.
- [ ] Giao diện đồng bộ giữa các trang.
- [ ] Responsive, không tràn ngang.
- [ ] Tour thumbnail theo tỷ lệ 600x400 / 3:2.
- [ ] Loading, empty, error, success state.

### Home
- [ ] Form tìm chuyến bay.
- [ ] Một chiều/khứ hồi.
- [ ] Điểm đi/đến, ngày đi/ngày về.
- [ ] Tìm kiếm dẫn đến Flights.
- [ ] 8 tour nổi bật.
- [ ] Logo hãng bay dẫn đến Flights với filter hãng.

### Flights
- [ ] Sắp xếp giá tăng/giảm.
- [ ] Filter loại vé.
- [ ] Filter bay thẳng/quá cảnh/nhiều thành phố theo dữ liệu.
- [ ] Filter hãng.
- [ ] Filter giờ khởi hành.
- [ ] Filter hạng dịch vụ.
- [ ] Card chuyến bay đủ thông tin.
- [ ] Mở được chi tiết.

### Flight Detail
- [ ] Điểm đi/đến.
- [ ] Giờ và thời lượng bay.
- [ ] Hãng và mã chuyến bay.
- [ ] Loại máy bay.
- [ ] Hạng phổ thông/thương gia.
- [ ] Chọn vé thêm vào cart.

### Tours
- [ ] Filter và sort.
- [ ] Card tour có ảnh, hãng/đơn vị, số ngày/đêm, giá.
- [ ] Thông tin chuyến bay chỉ hiển thị khi có.
- [ ] Mở được chi tiết tour.

### Tour Detail
- [ ] Điểm đi/đến, thời lượng, giá.
- [ ] Thông tin chuyến bay nếu có.
- [ ] Lịch trình.
- [ ] Chọn tour thêm vào cart.

### Cart
- [ ] Hiển thị flight và tour.
- [ ] Xóa từng item.
- [ ] Xóa toàn bộ.
- [ ] Tính tổng.
- [ ] Form thông tin cá nhân.
- [ ] Validation.
- [ ] Xác nhận đăng ký.
- [ ] Email fallback/trạng thái minh bạch.

## 4. Prompt khởi động cho Antigravity

Hãy đọc tất cả tài liệu `.md` trong thư mục này, đặc biệt `00_PROJECT_BRIEF.md` đến `05_IMPLEMENTATION_PLAN.md`.

Nhiệm vụ của bạn là xây dựng website VIETJET đúng đặc tả. Bắt buộc dùng HTML, CSS và JavaScript thuần; không dùng framework frontend và không tạo backend trong phiên bản prototype. SQLite phải chạy trong trình duyệt bằng SQLite WASM và persistence bằng IndexedDB. Hãy giữ code modular theo cấu trúc đề xuất.

Trước khi code:
1. Tóm tắt yêu cầu.
2. Chỉ ra các giới hạn kỹ thuật của frontend-only.
3. Đề xuất kế hoạch và cấu trúc file.
4. Nêu rõ phần nào là dữ liệu demo.

Sau đó triển khai lần lượt theo các giai đoạn trong `05_IMPLEMENTATION_PLAN.md`. Không bỏ qua QA. Không dùng dữ liệu giả như thể là giá vé/lịch bay thực tế. Không nhúng Gmail password, token hoặc private key vào frontend. Với email, triển khai abstraction và mailto fallback; chỉ tích hợp gửi tự động khi có endpoint an toàn.

Kết thúc mỗi giai đoạn, báo cáo file đã tạo, chức năng hoàn thành, cách kiểm thử và vấn đề còn tồn tại. Tiếp tục giai đoạn kế tiếp sau khi giai đoạn hiện tại đạt tiêu chí nghiệm thu.
