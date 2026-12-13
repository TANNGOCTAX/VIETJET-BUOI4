# 03 — DATA MODEL & SQLITE

## 1. Nguyên tắc

Database logic dùng SQLite qua WebAssembly trong trình duyệt. Website tĩnh không có quyền truy cập SQLite server-side và không nên giả định file `.db` có thể được sửa trực tiếp trên hosting tĩnh.

Luồng khuyến nghị:
1. Khởi tạo SQLite WASM trong trình duyệt.
2. Nạp file database khởi tạo hoặc tạo schema bằng SQL.
3. Đọc/ghi dữ liệu qua repository module.
4. Serialize database bytes và lưu vào IndexedDB sau các thay đổi cần giữ lại.
5. Khi mở lại trang, đọc bytes từ IndexedDB và khôi phục database.
6. Nếu IndexedDB chưa có database, tạo database demo ban đầu.

Không dùng localStorage để lưu toàn bộ database nhị phân. localStorage chỉ phù hợp với state nhỏ như bộ lọc hoặc tùy chọn giao diện.

## 2. Schema SQL đề xuất

```sql
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS airlines (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  code TEXT,
  logo_url TEXT,
  description TEXT,
  is_active INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS airports (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  city TEXT NOT NULL,
  country TEXT NOT NULL,
  iata_code TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS flights (
  id TEXT PRIMARY KEY,
  airline_id TEXT NOT NULL,
  flight_number TEXT NOT NULL,
  origin_airport_id TEXT NOT NULL,
  destination_airport_id TEXT NOT NULL,
  departure_datetime TEXT NOT NULL,
  arrival_datetime TEXT NOT NULL,
  duration_minutes INTEGER NOT NULL,
  stops INTEGER NOT NULL DEFAULT 0,
  route_type TEXT NOT NULL DEFAULT 'direct',
  aircraft_model TEXT,
  trip_type TEXT NOT NULL DEFAULT 'one-way',
  is_demo INTEGER NOT NULL DEFAULT 1,
  FOREIGN KEY (airline_id) REFERENCES airlines(id),
  FOREIGN KEY (origin_airport_id) REFERENCES airports(id),
  FOREIGN KEY (destination_airport_id) REFERENCES airports(id)
);

CREATE TABLE IF NOT EXISTS flight_fares (
  id TEXT PRIMARY KEY,
  flight_id TEXT NOT NULL,
  cabin_class TEXT NOT NULL,
  price_vnd INTEGER NOT NULL,
  baggage_allowance TEXT,
  cabin_baggage TEXT,
  meal_included INTEGER NOT NULL DEFAULT 0,
  change_policy TEXT,
  refund_policy TEXT,
  FOREIGN KEY (flight_id) REFERENCES flights(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS tour_operators (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  logo_url TEXT
);

CREATE TABLE IF NOT EXISTS tours (
  id TEXT PRIMARY KEY,
  operator_id TEXT,
  title TEXT NOT NULL,
  slug TEXT UNIQUE,
  origin TEXT,
  destination TEXT NOT NULL,
  departure_date TEXT,
  duration_days INTEGER NOT NULL,
  duration_nights INTEGER NOT NULL,
  thumbnail_url TEXT,
  price_vnd INTEGER NOT NULL,
  airline_id TEXT,
  flight_departure_time TEXT,
  flight_duration_minutes INTEGER,
  aircraft_model TEXT,
  services TEXT,
  description TEXT,
  featured INTEGER NOT NULL DEFAULT 0,
  is_demo INTEGER NOT NULL DEFAULT 1,
  FOREIGN KEY (operator_id) REFERENCES tour_operators(id),
  FOREIGN KEY (airline_id) REFERENCES airlines(id)
);

CREATE TABLE IF NOT EXISTS tour_itinerary (
  id TEXT PRIMARY KEY,
  tour_id TEXT NOT NULL,
  day_number INTEGER NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  meals TEXT,
  FOREIGN KEY (tour_id) REFERENCES tours(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS registrations (
  id TEXT PRIMARY KEY,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  note TEXT,
  total_vnd INTEGER NOT NULL,
  created_at TEXT NOT NULL,
  email_status TEXT NOT NULL DEFAULT 'not_configured'
);

CREATE TABLE IF NOT EXISTS registration_items (
  id TEXT PRIMARY KEY,
  registration_id TEXT NOT NULL,
  item_type TEXT NOT NULL,
  source_item_id TEXT NOT NULL,
  item_name TEXT NOT NULL,
  item_details TEXT,
  quantity INTEGER NOT NULL DEFAULT 1,
  unit_price_vnd INTEGER NOT NULL,
  FOREIGN KEY (registration_id) REFERENCES registrations(id) ON DELETE CASCADE
);
```

## 3. SQLite field conventions

- Giá tiền lưu dạng INTEGER VND, không lưu chuỗi đã định dạng.
- Ngày giờ lưu ISO 8601; quy ước timezone phải nhất quán.
- `duration_minutes` là số phút.
- `cabin_class`: `economy` hoặc `business`.
- `route_type`: `direct`, `connecting`, `multi-city`.
- `trip_type`: `one-way`, `round-trip`.
- Boolean lưu dạng INTEGER 0/1.
- `services` và các trường nhiều giá trị có thể lưu JSON string ở phiên bản demo; validate trước khi parse.
- ID dùng chuỗi UUID hoặc slug ổn định.

## 4. Repository layer

Tạo module truy cập dữ liệu, ví dụ:
- `airlineRepository`: getAll, getById.
- `flightRepository`: search, getById, getFares.
- `tourRepository`: getFeatured, search, getById, getItinerary.
- `registrationRepository`: createRegistration, getRegistrationById.

UI không gọi SQL trực tiếp. UI gọi service/repository để dễ thay SQLite demo bằng API sau này.

## 5. Tìm kiếm và lọc

- Truy vấn chỉ lấy dữ liệu cần thiết.
- Kết hợp filter bằng điều kiện AND, trừ khi một nhóm checkbox được xác định là OR.
- Sắp xếp giá dùng số nguyên.
- Không nối chuỗi SQL từ input người dùng; dùng prepared statements/parameter binding.
- Khi dữ liệu nhỏ, có thể lấy dữ liệu qua repository rồi lọc bằng JavaScript; vẫn phải giữ một nguồn logic nhất quán.

## 6. Giỏ hàng

Giỏ hàng là state phía client:
- Key item duy nhất nên kết hợp loại item, ID nguồn và hạng vé (nếu là flight).
- Lưu state vào localStorage hoặc IndexedDB.
- Khi render, lấy thông tin hiển thị từ snapshot của lựa chọn hoặc repository; không làm mất giá đã chọn trong phiên.
- Khi xóa item, cập nhật ngay UI và persistence.
- Tổng tiền phải tính lại từ dữ liệu cart, không nhận tổng tiền từ input người dùng.

## 7. Dữ liệu mẫu

Tạo seed script hoặc `seed.js` với:
- Hãng: VietJet Air, Vietnam Airlines, Singapore Airlines, Thai Airways, AirAsia, Japan Airlines.
- Sân bay: SGN, HAN, DAD, SIN, BKK, NRT.
- Tối thiểu 12 chuyến bay demo, có nhiều mức giá và thời gian.
- 8 tour nổi bật, ảnh tỷ lệ 3:2 (nguồn 600x400 được khuyến nghị).
- Lịch trình theo ngày.
- Tất cả records demo có `is_demo = 1` nếu bảng có trường này.

Tên hãng và mã sân bay trong seed chỉ nhằm minh họa cấu trúc. Không tạo thông tin lịch bay thực tế hoặc tuyên bố các hãng đang khai thác chặng bay cụ thể nếu chưa xác minh.

## 8. Bảo mật và riêng tư

- Không lưu mật khẩu hoặc dữ liệu thẻ thanh toán.
- Không nhúng Gmail credentials/API private key.
- Dữ liệu đăng ký trong bản frontend-only nằm trên thiết bị người dùng; không tự động chuyển về chủ website.
- Thông báo rõ giới hạn lưu trữ cục bộ.
- Nếu cần nhận booking tập trung, bắt buộc bổ sung backend hoặc dịch vụ lưu trữ an toàn.
