# VIETJET — Website Tìm Chuyến Bay & Khám Phá Tour (Bản Demo)

Website du lịch kết hợp tìm kiếm chuyến bay và khám phá tour được xây dựng bằng **HTML5, CSS3, JavaScript thuần (Vanilla JS ES Modules)** và **SQLite WebAssembly (`sql.js`)** lưu trữ cục bộ qua **IndexedDB**.

> **Lưu ý quan trọng (Bản demo / nền tảng trải nghiệm):**
> Đây là phiên bản frontend prototype chạy tĩnh trên trình duyệt. Toàn bộ hãng bay, lịch bay, giá vé, tour và mã đăng ký đều là **dữ liệu minh họa**, không phải lịch bay đang mở bán hay hệ thống đặt chỗ/thanh toán chính thức của hãng hàng không.

## Cách chạy dự án cục bộ

Vì dự án sử dụng ES Modules (`type="module"`) và SQLite WebAssembly, hãy chạy qua local HTTP server thay vì mở trực tiếp bằng `file://`.

### Cách 1: Dùng Python (khuyến nghị)
```bash
python -m http.server 8000
```
Sau đó mở trình duyệt tại: `http://localhost:8000/`

### Cách 2: Dùng VS Code Live Server
Mở thư mục `VIETJET` trong VS Code và bấm **Go Live** trên file `index.html`.

## Công nghệ & Dependency

- **Frontend:** HTML5, CSS3, Vanilla JavaScript (ES Modules), không dùng framework.
- **Database trong trình duyệt:** `sql.js@1.12.0` (SQLite WebAssembly, pinned CDN `https://cdn.jsdelivr.net/npm/sql.js@1.12.0/dist/`).
- **Persistence:** IndexedDB (`js/db/persistence.js`) lưu nhị phân SQLite database; tự động chuyển sang local fallback store nếu trình duyệt không tải được WASM/CDN.
- **Giỏ hàng:** `localStorage` (`js/state/cart.js`), tự động tính lại tổng tiền nguyên VND (`vi-VN`).
- **Font:** Google Fonts `Inter` với fallback hệ thống (`Arial, sans-serif`).

## Cấu trúc thư mục

```text
VIETJET/
├── index.html
├── README.md
├── assets/
│   ├── icons/          # Favicon SVG
│   ├── images/         # Ảnh Hero, 10 ảnh Tour 3:2, ảnh fallback SVG
│   └── logos/          # Logo thương hiệu demo & 6 logo hãng bay minh họa (SVG)
├── css/
│   ├── reset.css
│   ├── variables.css   # Design tokens (#ee1d23, nền sáng)
│   ├── layout.css
│   ├── components.css
│   ├── pages.css
│   └── responsive.css
├── database/
│   └── schema.sql      # Schema SQLite chuẩn
├── js/
│   ├── app.js          # Bootstrap database, router, header/footer
│   ├── router.js       # Hash router (#/, #/flights, #/flight/:id, #/tours, #/tour/:id, #/cart)
│   ├── state/          # store.js, cart.js
│   ├── db/             # sqlite.js, schema.js, seed.js, persistence.js
│   ├── repositories/   # airline, airport, flight, tour, registration repositories
│   ├── services/       # searchService, cartService, emailService
│   ├── components/     # header, footer, flightCard, tourCard, toast, confirmModal
│   ├── pages/          # home, flights, flightDetail, tours, tourDetail, cart, notFound
│   └── utils/          # dom (XSS-safe), format, dates, validation
└── 00_PROJECT_BRIEF.md .. 05_IMPLEMENTATION_PLAN.md
```

## Các trang & luồng chức năng chính

1. **Trang chủ (`#/`)**: Hero + form tìm chuyến bay (Một chiều / Khứ hồi, hoán đổi điểm đi/đến, validation đầy đủ), đúng **8 tour du lịch nổi bật** (4 cột x 2 hàng trên desktop), dải 6 logo hãng bay minh họa click để lọc nhanh.
2. **Danh sách chuyến bay (`#/flights`)**: Layout 2 cột, bộ lọc kết hợp đồng thời (sắp xếp giá tăng/giảm, loại vé, bay thẳng/quá cảnh/nhiều thành phố, hãng bay, khung giờ cất cánh, hạng dịch vụ), nút xóa bộ lọc, empty state.
3. **Chi tiết chuyến bay (`#/flight/:id`)**: Breadcrumb, timeline hành trình, loại máy bay, 2 lựa chọn hạng vé (Phổ thông / Thương gia), chọn số lượng hành khách và thêm vào giỏ hàng.
4. **Danh sách tour (`#/tours`)**: Bộ lọc giá, điểm đến, thời lượng, ngày khởi hành, đơn vị tổ chức, và nhóm lọc thông tin chuyến bay tùy chọn (chỉ áp dụng cho tour có kèm vé máy bay).
5. **Chi tiết tour (`#/tour/:id`)**: Ảnh bìa 3:2, thông tin chuyến bay (chỉ hiện khi tour có bay), lịch trình chi tiết theo ngày dạng accordion, dịch vụ bao gồm / không bao gồm, chọn số lượng khách và thêm vào giỏ hàng.
6. **Giỏ hàng & Đăng ký (`#/cart`)**: Gom nhóm chuyến bay & tour, chỉnh số lượng, xóa từng mục hoặc xóa tất cả (có modal xác nhận), form thông tin khách hàng có validation, lưu đăng ký demo vào SQLite/IndexedDB và tạo mã đăng ký duy nhất.

## Giới hạn của phiên bản Frontend-only

- Dữ liệu SQLite và đăng ký chỉ lưu cục bộ trên trình duyệt người dùng, không tự động gửi về máy chủ doanh nghiệp.
- Không thu thập thông tin thẻ ngân hàng và không thực hiện thanh toán/giữ chỗ thật.
- **Email (`emailService.js`)**: Không nhúng mật khẩu Gmail, OAuth token hay private key trong frontend. Chế độ mặc định là `not_configured`: hệ thống sinh nội dung email xác nhận dự kiến và cung cấp nút `mailto:` để mở ứng dụng email cục bộ (không tự gửi). Để gửi tự động từ `nvhai061993@gmail.com`, cần cấu hình một backend/serverless endpoint bảo mật giữ thông tin xác thực Gmail API/OAuth.

## Tài liệu đặc tả dự án

1. `00_PROJECT_BRIEF.md` — mục tiêu, phạm vi, nguyên tắc triển khai.
2. `01_UI_UX_DESIGN.md` — nhận diện, bố cục, responsive và quy tắc giao diện.
3. `02_PAGES_AND_USER_FLOWS.md` — đặc tả từng trang và luồng thao tác.
4. `03_DATA_AND_SQLITE.md` — mô hình dữ liệu, SQLite WASM và lưu trữ.
5. `04_TECHNICAL_ARCHITECTURE.md` — cấu trúc thư mục, quy tắc code, email và giới hạn frontend-only.
6. `05_IMPLEMENTATION_PLAN.md` — thứ tự triển khai và tiêu chí nghiệm thu.
