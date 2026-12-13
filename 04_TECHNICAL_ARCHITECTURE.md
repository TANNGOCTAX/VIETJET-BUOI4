# 04 — TECHNICAL ARCHITECTURE & CODING RULES

## 1. Cấu trúc thư mục đề xuất

```text
vietjet/
├── index.html
├── README.md
├── assets/
│   ├── images/
│   ├── logos/
│   └── icons/
├── css/
│   ├── reset.css
│   ├── variables.css
│   ├── layout.css
│   ├── components.css
│   ├── pages.css
│   └── responsive.css
├── js/
│   ├── app.js
│   ├── router.js
│   ├── state/
│   │   ├── store.js
│   │   └── cart.js
│   ├── db/
│   │   ├── sqlite.js
│   │   ├── schema.js
│   │   ├── seed.js
│   │   └── persistence.js
│   ├── repositories/
│   │   ├── airlineRepository.js
│   │   ├── flightRepository.js
│   │   ├── tourRepository.js
│   │   └── registrationRepository.js
│   ├── services/
│   │   ├── searchService.js
│   │   ├── cartService.js
│   │   └── emailService.js
│   ├── components/
│   │   ├── header.js
│   │   ├── footer.js
│   │   ├── flightCard.js
│   │   ├── tourCard.js
│   │   └── toast.js
│   ├── pages/
│   │   ├── home.js
│   │   ├── flights.js
│   │   ├── flightDetail.js
│   │   ├── tours.js
│   │   ├── tourDetail.js
│   │   └── cart.js
│   └── utils/
│       ├── format.js
│       ├── validation.js
│       └── dates.js
└── database/
    └── schema.sql
```

Có thể điều chỉnh cấu trúc nếu có lý do kỹ thuật, nhưng phải giữ separation of concerns.

## 2. Khởi tạo ứng dụng

- `index.html` chỉ chứa shell, header/main/footer root và import CSS/JS.
- `app.js` khởi tạo database, state, router và render trang.
- Chờ database sẵn sàng trước khi render nội dung phụ thuộc dữ liệu.
- Có fallback nếu WASM hoặc IndexedDB không khả dụng.
- Dùng ES modules (`type="module"`).
- Không nhồi toàn bộ website vào một file JavaScript.

## 3. Router

- Dùng hash router.
- Hỗ trợ route params và query params.
- Điều hướng không reload toàn trang.
- Mỗi route có render function và cleanup nếu cần.
- Không để event listener bị đăng ký lặp khi điều hướng.
- Có trang 404/not found.

## 4. State management

Không cần framework state. Có thể dùng store đơn giản:
- State tìm kiếm.
- State bộ lọc.
- State giỏ hàng.
- State đăng ký.
- State UI (drawer, toast, loading).

Mọi thay đổi cart phải cập nhật UI và persistence. Tránh thao tác DOM rải rác không kiểm soát.

## 5. Coding standards

- Tên biến/hàm bằng tiếng Anh, rõ nghĩa.
- Component/function nhỏ, một nhiệm vụ.
- Không dùng `eval`.
- Không dùng inline event handler trong HTML.
- Dùng `addEventListener`.
- Tránh `innerHTML` với dữ liệu người dùng; ưu tiên `textContent` và DOM APIs để giảm XSS.
- Validate input cả ở client; hiểu rằng client validation không thay thế server validation khi triển khai thật.
- Dùng prepared statements cho SQL.
- Xử lý lỗi bằng try/catch ở ranh giới async và hiển thị thông báo thân thiện.
- Không hardcode thông tin nhạy cảm.
- Không để nút giả hoặc href `#` không có hành động.

## 6. Email service

Tạo abstraction `emailService` với interface rõ ràng, ví dụ:
- `isConfigured()`
- `sendRegistrationConfirmation(registration)`

Chế độ mặc định:
- `not_configured`.
- Sinh nội dung email xác nhận từ dữ liệu đăng ký.
- Cung cấp nút mở `mailto:` với người nhận là email khách hàng, subject và body được encode an toàn.
- Không tuyên bố email đã được gửi.

Chế độ production:
- Gửi request đến endpoint backend/serverless do chủ website cấu hình.
- Endpoint giữ credentials và thực hiện gửi Gmail API hoặc email provider.
- Địa chỉ người gửi có thể là `nvhai061993@gmail.com` sau khi xác thực/ủy quyền đúng cách.
- Không cho phép frontend tự đặt tùy ý trường From để giả mạo người gửi.
- Chỉ đánh dấu `email_status = sent` khi endpoint xác nhận thành công.
- Không ghi log token hoặc thông tin nhạy cảm.

Lưu ý: `mailto:` thường mở ứng dụng email của người dùng và không tự gửi email. Người dùng vẫn phải bấm gửi trong ứng dụng email.

## 7. Chạy dự án

Do dùng ES modules và WASM, nên chạy qua local development server thay vì mở `index.html` bằng `file://`.

Có thể dùng:
- VS Code Live Server.
- `python -m http.server 8000` (nếu môi trường có Python).
- Một static hosting hỗ trợ MIME type WASM phù hợp.

Không cần Node backend. Nếu thư viện SQLite WASM cần tải qua CDN, ghi rõ dependency và phiên bản; tốt hơn là pin version hoặc lưu thư viện trong dự án.

## 8. Hiệu năng

- Lazy-load ảnh tour.
- Dùng ảnh đúng tỷ lệ 3:2, tránh layout shift.
- Không tải thư viện nặng không cần thiết.
- Tối ưu render danh sách.
- Debounce search text nếu có.
- Tránh truy vấn database lặp lại không cần thiết.
- Dùng CSS responsive, không phụ thuộc kích thước cố định cho toàn trang.

## 9. Giới hạn cần hiển thị rõ

Đây là frontend prototype:
- SQLite chạy cục bộ trên trình duyệt, không phải database dùng chung giữa khách hàng và quản trị viên.
- Dữ liệu đăng ký không tự động gửi về doanh nghiệp.
- Không có xác nhận chỗ thật, không có thanh toán.
- Không có giá/lịch bay real-time.
- Không gửi email tự động nếu chưa cấu hình endpoint email.
- Không đưa thông tin cá nhân lên log hoặc URL.
