# Supabase SQL Setup — VIETJET (Bản Demo)

Thư mục này chứa bộ file SQL chuẩn PostgreSQL để khởi tạo cơ sở dữ liệu trên **Supabase**.

## Thứ tự chạy file trong Supabase SQL Editor

Mở **Supabase Dashboard → SQL Editor → New query** và chạy lần lượt 3 file sau:

1. **`01_schema.sql`** — Tạo 9 bảng (`airlines`, `airports`, `flights`, `flight_fares`, `tour_operators`, `tours`, `tour_itinerary`, `registrations`, `registration_items`), các ràng buộc `CHECK`/`FOREIGN KEY` và index.
2. **`02_rls_policies.sql`** — Bật Row Level Security (RLS) cho tất cả 9 bảng:
   - Cho phép đọc công khai (`SELECT`) các bảng danh mục chuyến bay & tour.
   - Bảo vệ dữ liệu cá nhân (PII) ở bảng `registrations` & `registration_items` (khách chỉ được tạo mới, không đọc được đơn của người khác).
   - Tạo hàm RPC `create_registration_with_items(...)` để ghi đơn đăng ký + chi tiết trong một transaction an toàn.
3. **`03_seed.sql`** — Nạp dữ liệu minh họa đồng bộ với dự án (6 hãng bay, 6 sân bay, 18 chuyến bay, 36 mức giá, 4 đơn vị tổ chức, 10 tour gồm 8 tour nổi bật và 38 ngày lịch trình). Có thể chạy lại nhiều lần (`ON CONFLICT DO UPDATE`) mà không bị lỗi trùng khóa.

## Câu lệnh kiểm tra nhanh sau khi chạy xong

```sql
SELECT 'airlines' AS table_name, COUNT(*) FROM public.airlines
UNION ALL SELECT 'airports', COUNT(*) FROM public.airports
UNION ALL SELECT 'flights', COUNT(*) FROM public.flights
UNION ALL SELECT 'flight_fares', COUNT(*) FROM public.flight_fares
UNION ALL SELECT 'tour_operators', COUNT(*) FROM public.tour_operators
UNION ALL SELECT 'tours', COUNT(*) FROM public.tours
UNION ALL SELECT 'tour_itinerary', COUNT(*) FROM public.tour_itinerary;
```
