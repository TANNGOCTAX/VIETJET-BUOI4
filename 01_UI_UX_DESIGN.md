# 01 — UI/UX DESIGN SYSTEM

## 1. Phong cách tổng thể

Thiết kế website du lịch hiện đại, sáng, đáng tin cậy, thân thiện và có cảm giác thương mại chuyên nghiệp. Tham khảo trải nghiệm của các nền tảng đặt vé du lịch lớn nhưng không sao chép nguyên mẫu giao diện hoặc nhận diện của bên thứ ba.

- Nền chính: trắng.
- Màu thương hiệu: đỏ `#ee1d23`.
- Cảm giác: sáng, thoáng, rõ ràng, ưu tiên khả năng đọc.
- Hạn chế gradient đậm, hiệu ứng phát sáng, bóng đổ nặng và trang trí rườm rà.
- Dùng ảnh du lịch chất lượng cao, đúng chủ đề, không kéo giãn ảnh.

## 2. Design tokens

```css
:root {
  --color-primary: #ee1d23;
  --color-primary-hover: #d9181e;
  --color-primary-soft: #fff0f0;
  --color-text: #202124;
  --color-text-muted: #6b7280;
  --color-border: #e5e7eb;
  --color-surface: #ffffff;
  --color-background: #f7f8fa;
  --color-success: #16834a;
  --color-warning: #b7791f;
  --color-danger: #c62828;

  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 18px;
  --shadow-card: 0 4px 18px rgba(20, 20, 20, 0.06);

  --container-width: 1200px;
}
```

Dùng font sans-serif dễ đọc, ưu tiên `Inter`, `Arial`, sans-serif. Nếu tải font ngoài, cần có fallback hệ thống.

## 3. Header

- Logo/tên Vietjet bên trái.
- Menu: Trang chủ, Chuyến bay, Tour du lịch.
- Khu vực bên phải: Giỏ hàng có badge số lượng.
- Header nền trắng, có đường viền dưới mảnh hoặc shadow rất nhẹ.
- Header sticky khi cuộn nếu không ảnh hưởng nội dung.
- Trên mobile: menu thu gọn thành nút hamburger; đảm bảo điều hướng bàn phím.

## 4. Trang chủ

### Hero / tìm chuyến bay
- Hero rộng, có ảnh nền du lịch hoặc hình minh họa điểm đến; phủ lớp sáng vừa đủ để nội dung nổi bật.
- Tiêu đề rõ ràng, ví dụ: “Khám phá hành trình của bạn”.
- Khung tìm chuyến bay là thành phần nổi bật nhất.
- Có lựa chọn “Một chiều” và “Khứ hồi”.
- Trường điểm đi, điểm đến, ngày đi, ngày về (chỉ hiện ngày về khi chọn khứ hồi), số hành khách và hạng dịch vụ.
- Nút “Tìm kiếm” màu đỏ, tương phản cao.
- Có nút hoán đổi điểm đi/đến.

### Tour nổi bật
- Tiêu đề “Tour du lịch nổi bật”.
- Hiển thị đúng 8 thẻ tour.
- Desktop: 4 cột x 2 hàng; tablet: 2 cột; mobile: 1 cột hoặc 2 cột nếu đủ rộng.
- Thumbnail tỷ lệ 3:2, kích thước nguồn khuyến nghị 600x400.
- Mỗi card có ảnh, tên tour, đơn vị tổ chức/hãng du lịch, số ngày/đêm, điểm khởi hành, giá.
- Nút/card có affordance rõ ràng để mở chi tiết tour.

### Hãng hàng không
- Khu vực logo dạng lưới hoặc dải logo.
- Ví dụ dữ liệu: VietJet Air, Vietnam Airlines, Singapore Airlines và các hãng khác.
- Logo hiển thị đúng tỷ lệ, có alt text.
- Click logo dẫn đến trang Flights và áp dụng bộ lọc hãng tương ứng.
- Chỉ sử dụng logo có quyền sử dụng hoặc logo minh họa được ghi rõ.

## 5. Trang Flights

Desktop dùng layout 2 cột:
- Sidebar bộ lọc bên trái, khoảng 260–290px.
- Kết quả chuyến bay bên phải, chiếm phần còn lại.
- Trên mobile, bộ lọc chuyển thành drawer hoặc accordion.

Sidebar:
- Sắp xếp giá: thấp đến cao / cao đến thấp.
- Loại vé: một chiều / khứ hồi.
- Kiểu hành trình: bay thẳng / quá cảnh / nhiều thành phố (nếu hỗ trợ).
- Hãng hàng không: checkbox theo dữ liệu.
- Giờ cất cánh: các khoảng giờ có nhãn dễ hiểu.
- Hạng dịch vụ: phổ thông / thương gia.
- Có nút xóa bộ lọc.

Thẻ chuyến bay:
- Logo/tên hãng, mã chuyến bay.
- Điểm đi, điểm đến, giờ cất cánh và hạ cánh.
- Thời lượng bay và thông tin quá cảnh.
- Ngày bay.
- Giá từ, hạng vé, các dịch vụ chính.
- Nút “Chọn chuyến bay”.
- Giá phải có đơn vị tiền tệ rõ ràng, ví dụ `₫`.

## 6. Chi tiết chuyến bay

- Breadcrumb: Trang chủ > Chuyến bay > Chi tiết.
- Tóm tắt hành trình.
- Timeline giờ khởi hành, điểm nối chuyến (nếu có), giờ đến.
- Hãng bay, mã chuyến bay, loại máy bay (Boeing/Airbus theo dữ liệu demo).
- Hai lựa chọn giá dạng card: Phổ thông và Thương gia.
- Mỗi card thể hiện giá, hành lý, hành lý xách tay, suất ăn/tiện ích, điều kiện đổi/hoàn nếu có dữ liệu.
- Nút “Chọn vé” nổi bật.
- Khi chọn, thông báo đã thêm vào giỏ hàng và có đường dẫn tới giỏ hàng.

## 7. Trang Tours

- Cùng hệ thống 2 cột như Flights.
- Sidebar có sắp xếp giá, đơn vị tổ chức/hãng, ngày khởi hành hoặc khoảng thời gian nếu dữ liệu hỗ trợ, điểm đến và thời lượng tour.
- Không hiển thị “thời gian cất cánh” như bộ lọc mặc định nếu tour không có chuyến bay cụ thể. Nếu tour gắn với chuyến bay, có thể đưa bộ lọc giờ khởi hành vào nhóm “Thông tin chuyến bay”.
- Card tour: ảnh, tên, đơn vị tổ chức, điểm đến, ngày khởi hành, số ngày/đêm, phương tiện/hãng bay nếu có, giá và dịch vụ.
- Nút “Xem chi tiết”.

## 8. Chi tiết Tour

- Breadcrumb.
- Ảnh cover và bộ ảnh tour.
- Tên tour, điểm đi/đến, số ngày/đêm, ngày khởi hành, giá.
- Thông tin chuyến bay nếu tour có bao gồm vé máy bay: hãng, giờ bay, thời lượng, loại máy bay.
- Lịch trình chia theo ngày, trình bày dạng accordion hoặc timeline.
- Bao gồm / không bao gồm.
- Lưu ý và điều kiện.
- Nút “Chọn tour” để thêm vào giỏ hàng.

## 9. Giỏ hàng

- Danh sách chuyến bay và tour trong cùng một trang.
- Mỗi mục có thông tin nhận diện rõ, giá và nút xóa.
- Có thao tác xóa toàn bộ giỏ hàng kèm xác nhận.
- Hiển thị tổng tạm tính.
- Form thông tin: họ tên, email, số điện thoại, ghi chú tùy chọn.
- Checkbox đồng ý điều khoản/chính sách dữ liệu.
- Nút “Đăng ký”.
- Sau khi hợp lệ: trang/trạng thái xác nhận, mã đăng ký demo và nội dung email dự kiến.
- Không thu thập thông tin thẻ ngân hàng.

## 10. Footer

- Tên website và mô tả ngắn.
- Liên kết điều hướng.
- Thông tin liên hệ dạng placeholder, không tự bịa địa chỉ hoặc số điện thoại.
- Chính sách và điều khoản dạng trang/đường dẫn placeholder.
- Dòng ghi chú “Bản demo” nếu chưa phải hệ thống chính thức.

## 11. Responsive và accessibility

- Mobile-first; không có tràn ngang ở viewport 320px.
- Các vùng bấm đủ lớn, khoảng 44x44px khi phù hợp.
- Form có label thật, không chỉ dùng placeholder.
- Màu chữ/nền đạt tương phản dễ đọc.
- Focus state rõ ràng.
- Dùng semantic HTML: header, nav, main, section, article, footer, form.
- Ảnh có alt; icon trang trí có thể ẩn khỏi screen reader.
- Các modal/drawer có thể đóng bằng Escape và quản lý focus hợp lý.
