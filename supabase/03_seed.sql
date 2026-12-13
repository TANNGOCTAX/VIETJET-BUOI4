-- ============================================================================
-- VIETJET (Demo Prototype) — 03_seed.sql
-- Demo Seed Data (PostgreSQL / Supabase)
-- Run this file THIRD in Supabase Dashboard -> SQL Editor.
-- Safe to re-run (uses ON CONFLICT DO UPDATE).
-- ============================================================================

BEGIN;

-- 1. Airlines (6 demo airlines)
INSERT INTO public.airlines (id, name, code, logo_url, description, is_active) VALUES
  ('airline-vj', 'VietJet Air', 'VJ', './assets/logos/airline-vj.svg', 'Hãng hàng không minh họa cho dữ liệu demo nội địa và khu vực.', TRUE),
  ('airline-vn', 'Vietnam Airlines', 'VN', './assets/logos/airline-vn.svg', 'Hãng hàng không minh họa cho dữ liệu demo nội địa và quốc tế.', TRUE),
  ('airline-sq', 'Singapore Airlines', 'SQ', './assets/logos/airline-sq.svg', 'Hãng hàng không minh họa cho các chặng kết nối Đông Nam Á.', TRUE),
  ('airline-tg', 'Thai Airways', 'TG', './assets/logos/airline-tg.svg', 'Hãng hàng không minh họa cho các chặng khu vực Thái Lan.', TRUE),
  ('airline-ak', 'AirAsia', 'AK', './assets/logos/airline-ak.svg', 'Hãng hàng không minh họa với lựa chọn giá tiết kiệm.', TRUE),
  ('airline-jl', 'Japan Airlines', 'JL', './assets/logos/airline-jl.svg', 'Hãng hàng không minh họa cho các chặng Đông Bắc Á.', TRUE)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name, code = EXCLUDED.code, logo_url = EXCLUDED.logo_url, description = EXCLUDED.description, is_active = EXCLUDED.is_active;

-- 2. Airports (6 airports)
INSERT INTO public.airports (id, name, city, country, iata_code) VALUES
  ('apt-sgn', 'Sân bay Quốc tế Tân Sơn Nhất', 'TP. Hồ Chí Minh', 'Việt Nam', 'SGN'),
  ('apt-han', 'Sân bay Quốc tế Nội Bài', 'Hà Nội', 'Việt Nam', 'HAN'),
  ('apt-dad', 'Sân bay Quốc tế Đà Nẵng', 'Đà Nẵng', 'Việt Nam', 'DAD'),
  ('apt-sin', 'Sân bay Quốc tế Changi', 'Singapore', 'Singapore', 'SIN'),
  ('apt-bkk', 'Sân bay Quốc tế Suvarnabhumi', 'Bangkok', 'Thái Lan', 'BKK'),
  ('apt-nrt', 'Sân bay Quốc tế Narita', 'Tokyo', 'Nhật Bản', 'NRT')
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name, city = EXCLUDED.city, country = EXCLUDED.country, iata_code = EXCLUDED.iata_code;

-- 3. Flights (18 demo flights with dynamic future dates)
INSERT INTO public.flights (id, airline_id, flight_number, origin_airport_id, destination_airport_id, departure_datetime, arrival_datetime, duration_minutes, stops, route_type, aircraft_model, trip_type, is_demo) VALUES
  ('fl-01', 'airline-vj', 'VJ-120 (Demo)', 'apt-sgn', 'apt-han', ((CURRENT_DATE + INTERVAL '2 days')::DATE + TIME '06:30:00') AT TIME ZONE 'Asia/Ho_Chi_Minh', ((CURRENT_DATE + INTERVAL '2 days')::DATE + TIME '08:40:00') AT TIME ZONE 'Asia/Ho_Chi_Minh', 130, 0, 'direct', 'Airbus A321neo', 'one-way', TRUE),
  ('fl-02', 'airline-vn', 'VN-242 (Demo)', 'apt-sgn', 'apt-han', ((CURRENT_DATE + INTERVAL '2 days')::DATE + TIME '10:15:00') AT TIME ZONE 'Asia/Ho_Chi_Minh', ((CURRENT_DATE + INTERVAL '2 days')::DATE + TIME '12:25:00') AT TIME ZONE 'Asia/Ho_Chi_Minh', 130, 0, 'direct', 'Airbus A350-900', 'round-trip', TRUE),
  ('fl-03', 'airline-vj', 'VJ-624 (Demo)', 'apt-sgn', 'apt-dad', ((CURRENT_DATE + INTERVAL '2 days')::DATE + TIME '14:20:00') AT TIME ZONE 'Asia/Ho_Chi_Minh', ((CURRENT_DATE + INTERVAL '2 days')::DATE + TIME '15:45:00') AT TIME ZONE 'Asia/Ho_Chi_Minh', 85, 0, 'direct', 'Airbus A320', 'one-way', TRUE),
  ('fl-04', 'airline-vn', 'VN-168 (Demo)', 'apt-han', 'apt-dad', ((CURRENT_DATE + INTERVAL '3 days')::DATE + TIME '08:00:00') AT TIME ZONE 'Asia/Ho_Chi_Minh', ((CURRENT_DATE + INTERVAL '3 days')::DATE + TIME '09:25:00') AT TIME ZONE 'Asia/Ho_Chi_Minh', 85, 0, 'direct', 'Airbus A321', 'round-trip', TRUE),
  ('fl-05', 'airline-vj', 'VJ-198 (Demo)', 'apt-han', 'apt-sgn', ((CURRENT_DATE + INTERVAL '3 days')::DATE + TIME '20:45:00') AT TIME ZONE 'Asia/Ho_Chi_Minh', ((CURRENT_DATE + INTERVAL '3 days')::DATE + TIME '22:55:00') AT TIME ZONE 'Asia/Ho_Chi_Minh', 130, 0, 'direct', 'Airbus A321neo', 'one-way', TRUE),
  ('fl-06', 'airline-sq', 'SQ-178 (Demo)', 'apt-sgn', 'apt-sin', ((CURRENT_DATE + INTERVAL '3 days')::DATE + TIME '12:15:00') AT TIME ZONE 'Asia/Ho_Chi_Minh', ((CURRENT_DATE + INTERVAL '3 days')::DATE + TIME '15:20:00') AT TIME ZONE 'Asia/Ho_Chi_Minh', 125, 0, 'direct', 'Boeing 787-10', 'round-trip', TRUE),
  ('fl-07', 'airline-vj', 'VJ-813 (Demo)', 'apt-sgn', 'apt-sin', ((CURRENT_DATE + INTERVAL '4 days')::DATE + TIME '09:10:00') AT TIME ZONE 'Asia/Ho_Chi_Minh', ((CURRENT_DATE + INTERVAL '4 days')::DATE + TIME '12:15:00') AT TIME ZONE 'Asia/Ho_Chi_Minh', 125, 0, 'direct', 'Airbus A321', 'one-way', TRUE),
  ('fl-08', 'airline-tg', 'TG-551 (Demo)', 'apt-sgn', 'apt-bkk', ((CURRENT_DATE + INTERVAL '4 days')::DATE + TIME '10:30:00') AT TIME ZONE 'Asia/Ho_Chi_Minh', ((CURRENT_DATE + INTERVAL '4 days')::DATE + TIME '12:05:00') AT TIME ZONE 'Asia/Ho_Chi_Minh', 95, 0, 'direct', 'Airbus A330-300', 'round-trip', TRUE),
  ('fl-09', 'airline-ak', 'AK-520 (Demo)', 'apt-dad', 'apt-bkk', ((CURRENT_DATE + INTERVAL '4 days')::DATE + TIME '15:40:00') AT TIME ZONE 'Asia/Ho_Chi_Minh', ((CURRENT_DATE + INTERVAL '4 days')::DATE + TIME '17:20:00') AT TIME ZONE 'Asia/Ho_Chi_Minh', 100, 0, 'direct', 'Airbus A320neo', 'one-way', TRUE),
  ('fl-10', 'airline-jl', 'JL-750 (Demo)', 'apt-sgn', 'apt-nrt', ((CURRENT_DATE + INTERVAL '5 days')::DATE + TIME '00:35:00') AT TIME ZONE 'Asia/Ho_Chi_Minh', ((CURRENT_DATE + INTERVAL '5 days')::DATE + TIME '08:15:00') AT TIME ZONE 'Asia/Ho_Chi_Minh', 340, 0, 'direct', 'Boeing 787-9 Dreamliner', 'round-trip', TRUE),
  ('fl-11', 'airline-jl', 'JL-752 (Demo)', 'apt-han', 'apt-nrt', ((CURRENT_DATE + INTERVAL '5 days')::DATE + TIME '23:20:00') AT TIME ZONE 'Asia/Ho_Chi_Minh', ((CURRENT_DATE + INTERVAL '6 days')::DATE + TIME '06:35:00') AT TIME ZONE 'Asia/Ho_Chi_Minh', 315, 0, 'direct', 'Boeing 787-8', 'round-trip', TRUE),
  ('fl-12', 'airline-sq', 'SQ-191 (Demo)', 'apt-han', 'apt-sin', ((CURRENT_DATE + INTERVAL '5 days')::DATE + TIME '13:10:00') AT TIME ZONE 'Asia/Ho_Chi_Minh', ((CURRENT_DATE + INTERVAL '5 days')::DATE + TIME '17:45:00') AT TIME ZONE 'Asia/Ho_Chi_Minh', 215, 0, 'direct', 'Airbus A350-900', 'one-way', TRUE),
  ('fl-13', 'airline-tg', 'TG-565 (Demo)', 'apt-han', 'apt-nrt', ((CURRENT_DATE + INTERVAL '7 days')::DATE + TIME '09:45:00') AT TIME ZONE 'Asia/Ho_Chi_Minh', ((CURRENT_DATE + INTERVAL '7 days')::DATE + TIME '19:30:00') AT TIME ZONE 'Asia/Ho_Chi_Minh', 465, 1, 'connecting', 'Boeing 777-300ER', 'round-trip', TRUE),
  ('fl-14', 'airline-ak', 'AK-881 (Demo)', 'apt-sgn', 'apt-nrt', ((CURRENT_DATE + INTERVAL '7 days')::DATE + TIME '05:15:00') AT TIME ZONE 'Asia/Ho_Chi_Minh', ((CURRENT_DATE + INTERVAL '7 days')::DATE + TIME '16:40:00') AT TIME ZONE 'Asia/Ho_Chi_Minh', 565, 1, 'connecting', 'Airbus A330-300', 'one-way', TRUE),
  ('fl-15', 'airline-vn', 'VN-310 (Demo)', 'apt-dad', 'apt-nrt', ((CURRENT_DATE + INTERVAL '10 days')::DATE + TIME '16:30:00') AT TIME ZONE 'Asia/Ho_Chi_Minh', ((CURRENT_DATE + INTERVAL '11 days')::DATE + TIME '02:10:00') AT TIME ZONE 'Asia/Ho_Chi_Minh', 460, 1, 'connecting', 'Boeing 787-9', 'round-trip', TRUE),
  ('fl-16', 'airline-sq', 'SQ-638 (Demo)', 'apt-sgn', 'apt-nrt', ((CURRENT_DATE + INTERVAL '10 days')::DATE + TIME '11:20:00') AT TIME ZONE 'Asia/Ho_Chi_Minh', ((CURRENT_DATE + INTERVAL '10 days')::DATE + TIME '22:45:00') AT TIME ZONE 'Asia/Ho_Chi_Minh', 565, 2, 'multi-city', 'Airbus A350-900', 'round-trip', TRUE),
  ('fl-17', 'airline-vj', 'VJ-805 (Demo)', 'apt-han', 'apt-bkk', ((CURRENT_DATE + INTERVAL '2 days')::DATE + TIME '17:10:00') AT TIME ZONE 'Asia/Ho_Chi_Minh', ((CURRENT_DATE + INTERVAL '2 days')::DATE + TIME '19:00:00') AT TIME ZONE 'Asia/Ho_Chi_Minh', 110, 0, 'direct', 'Airbus A321neo', 'one-way', TRUE),
  ('fl-18', 'airline-ak', 'AK-712 (Demo)', 'apt-dad', 'apt-sin', ((CURRENT_DATE + INTERVAL '3 days')::DATE + TIME '04:55:00') AT TIME ZONE 'Asia/Ho_Chi_Minh', ((CURRENT_DATE + INTERVAL '3 days')::DATE + TIME '10:30:00') AT TIME ZONE 'Asia/Ho_Chi_Minh', 275, 1, 'connecting', 'Airbus A320', 'one-way', TRUE)
ON CONFLICT (id) DO UPDATE SET
  airline_id = EXCLUDED.airline_id, flight_number = EXCLUDED.flight_number, origin_airport_id = EXCLUDED.origin_airport_id, destination_airport_id = EXCLUDED.destination_airport_id, departure_datetime = EXCLUDED.departure_datetime, arrival_datetime = EXCLUDED.arrival_datetime, duration_minutes = EXCLUDED.duration_minutes, stops = EXCLUDED.stops, route_type = EXCLUDED.route_type, aircraft_model = EXCLUDED.aircraft_model, trip_type = EXCLUDED.trip_type, is_demo = EXCLUDED.is_demo;

-- 4. Flight Fares (36 fares: Economy & Business for every flight)
INSERT INTO public.flight_fares (id, flight_id, cabin_class, price_vnd, baggage_allowance, cabin_baggage, meal_included, change_policy, refund_policy) VALUES
  ('fare-fl-01-eco', 'fl-01', 'economy', 1290000, '20 kg hành lý ký gửi (minh họa)', '7 kg hành lý xách tay', FALSE, 'Đổi ngày/giờ có phụ phí theo điều kiện demo', 'Không hoàn tiền, hỗ trợ bảo lưu demo'),
  ('fare-fl-01-biz', 'fl-01', 'business', 3450000, '40 kg hành lý ký gửi + ưu tiên làm thủ tục', '14 kg hành lý xách tay', TRUE, 'Miễn phí đổi lịch bay trước 24 giờ (minh họa)', 'Hoàn vé linh hoạt có trừ phí nhỏ (minh họa)'),
  ('fare-fl-02-eco', 'fl-02', 'economy', 1890000, '20 kg hành lý ký gửi (minh họa)', '7 kg hành lý xách tay', FALSE, 'Đổi ngày/giờ có phụ phí theo điều kiện demo', 'Không hoàn tiền, hỗ trợ bảo lưu demo'),
  ('fare-fl-02-biz', 'fl-02', 'business', 4690000, '40 kg hành lý ký gửi + ưu tiên làm thủ tục', '14 kg hành lý xách tay', TRUE, 'Miễn phí đổi lịch bay trước 24 giờ (minh họa)', 'Hoàn vé linh hoạt có trừ phí nhỏ (minh họa)'),
  ('fare-fl-03-eco', 'fl-03', 'economy', 980000, '20 kg hành lý ký gửi (minh họa)', '7 kg hành lý xách tay', FALSE, 'Đổi ngày/giờ có phụ phí theo điều kiện demo', 'Không hoàn tiền, hỗ trợ bảo lưu demo'),
  ('fare-fl-03-biz', 'fl-03', 'business', 2590000, '40 kg hành lý ký gửi + ưu tiên làm thủ tục', '14 kg hành lý xách tay', TRUE, 'Miễn phí đổi lịch bay trước 24 giờ (minh họa)', 'Hoàn vé linh hoạt có trừ phí nhỏ (minh họa)'),
  ('fare-fl-04-eco', 'fl-04', 'economy', 1350000, '20 kg hành lý ký gửi (minh họa)', '7 kg hành lý xách tay', FALSE, 'Đổi ngày/giờ có phụ phí theo điều kiện demo', 'Không hoàn tiền, hỗ trợ bảo lưu demo'),
  ('fare-fl-04-biz', 'fl-04', 'business', 3290000, '40 kg hành lý ký gửi + ưu tiên làm thủ tục', '14 kg hành lý xách tay', TRUE, 'Miễn phí đổi lịch bay trước 24 giờ (minh họa)', 'Hoàn vé linh hoạt có trừ phí nhỏ (minh họa)'),
  ('fare-fl-05-eco', 'fl-05', 'economy', 1190000, '20 kg hành lý ký gửi (minh họa)', '7 kg hành lý xách tay', FALSE, 'Đổi ngày/giờ có phụ phí theo điều kiện demo', 'Không hoàn tiền, hỗ trợ bảo lưu demo'),
  ('fare-fl-05-biz', 'fl-05', 'business', 3190000, '40 kg hành lý ký gửi + ưu tiên làm thủ tục', '14 kg hành lý xách tay', TRUE, 'Miễn phí đổi lịch bay trước 24 giờ (minh họa)', 'Hoàn vé linh hoạt có trừ phí nhỏ (minh họa)'),
  ('fare-fl-06-eco', 'fl-06', 'economy', 3250000, '20 kg hành lý ký gửi (minh họa)', '7 kg hành lý xách tay', FALSE, 'Đổi ngày/giờ có phụ phí theo điều kiện demo', 'Không hoàn tiền, hỗ trợ bảo lưu demo'),
  ('fare-fl-06-biz', 'fl-06', 'business', 9850000, '40 kg hành lý ký gửi + ưu tiên làm thủ tục', '14 kg hành lý xách tay', TRUE, 'Miễn phí đổi lịch bay trước 24 giờ (minh họa)', 'Hoàn vé linh hoạt có trừ phí nhỏ (minh họa)'),
  ('fare-fl-07-eco', 'fl-07', 'economy', 2150000, '20 kg hành lý ký gửi (minh họa)', '7 kg hành lý xách tay', FALSE, 'Đổi ngày/giờ có phụ phí theo điều kiện demo', 'Không hoàn tiền, hỗ trợ bảo lưu demo'),
  ('fare-fl-07-biz', 'fl-07', 'business', 5490000, '40 kg hành lý ký gửi + ưu tiên làm thủ tục', '14 kg hành lý xách tay', TRUE, 'Miễn phí đổi lịch bay trước 24 giờ (minh họa)', 'Hoàn vé linh hoạt có trừ phí nhỏ (minh họa)'),
  ('fare-fl-08-eco', 'fl-08', 'economy', 2690000, '20 kg hành lý ký gửi (minh họa)', '7 kg hành lý xách tay', FALSE, 'Đổi ngày/giờ có phụ phí theo điều kiện demo', 'Không hoàn tiền, hỗ trợ bảo lưu demo'),
  ('fare-fl-08-biz', 'fl-08', 'business', 7450000, '40 kg hành lý ký gửi + ưu tiên làm thủ tục', '14 kg hành lý xách tay', TRUE, 'Miễn phí đổi lịch bay trước 24 giờ (minh họa)', 'Hoàn vé linh hoạt có trừ phí nhỏ (minh họa)'),
  ('fare-fl-09-eco', 'fl-09', 'economy', 1850000, '20 kg hành lý ký gửi (minh họa)', '7 kg hành lý xách tay', FALSE, 'Đổi ngày/giờ có phụ phí theo điều kiện demo', 'Không hoàn tiền, hỗ trợ bảo lưu demo'),
  ('fare-fl-09-biz', 'fl-09', 'business', 4390000, '40 kg hành lý ký gửi + ưu tiên làm thủ tục', '14 kg hành lý xách tay', TRUE, 'Miễn phí đổi lịch bay trước 24 giờ (minh họa)', 'Hoàn vé linh hoạt có trừ phí nhỏ (minh họa)'),
  ('fare-fl-10-eco', 'fl-10', 'economy', 8950000, '20 kg hành lý ký gửi (minh họa)', '7 kg hành lý xách tay', TRUE, 'Đổi ngày/giờ có phụ phí theo điều kiện demo', 'Không hoàn tiền, hỗ trợ bảo lưu demo'),
  ('fare-fl-10-biz', 'fl-10', 'business', 23900000, '40 kg hành lý ký gửi + ưu tiên làm thủ tục', '14 kg hành lý xách tay', TRUE, 'Miễn phí đổi lịch bay trước 24 giờ (minh họa)', 'Hoàn vé linh hoạt có trừ phí nhỏ (minh họa)'),
  ('fare-fl-11-eco', 'fl-11', 'economy', 8450000, '20 kg hành lý ký gửi (minh họa)', '7 kg hành lý xách tay', TRUE, 'Đổi ngày/giờ có phụ phí theo điều kiện demo', 'Không hoàn tiền, hỗ trợ bảo lưu demo'),
  ('fare-fl-11-biz', 'fl-11', 'business', 21500000, '40 kg hành lý ký gửi + ưu tiên làm thủ tục', '14 kg hành lý xách tay', TRUE, 'Miễn phí đổi lịch bay trước 24 giờ (minh họa)', 'Hoàn vé linh hoạt có trừ phí nhỏ (minh họa)'),
  ('fare-fl-12-eco', 'fl-12', 'economy', 3680000, '20 kg hành lý ký gửi (minh họa)', '7 kg hành lý xách tay', TRUE, 'Đổi ngày/giờ có phụ phí theo điều kiện demo', 'Không hoàn tiền, hỗ trợ bảo lưu demo'),
  ('fare-fl-12-biz', 'fl-12', 'business', 10900000, '40 kg hành lý ký gửi + ưu tiên làm thủ tục', '14 kg hành lý xách tay', TRUE, 'Miễn phí đổi lịch bay trước 24 giờ (minh họa)', 'Hoàn vé linh hoạt có trừ phí nhỏ (minh họa)'),
  ('fare-fl-13-eco', 'fl-13', 'economy', 7190000, '20 kg hành lý ký gửi (minh họa)', '7 kg hành lý xách tay', TRUE, 'Đổi ngày/giờ có phụ phí theo điều kiện demo', 'Không hoàn tiền, hỗ trợ bảo lưu demo'),
  ('fare-fl-13-biz', 'fl-13', 'business', 18900000, '40 kg hành lý ký gửi + ưu tiên làm thủ tục', '14 kg hành lý xách tay', TRUE, 'Miễn phí đổi lịch bay trước 24 giờ (minh họa)', 'Hoàn vé linh hoạt có trừ phí nhỏ (minh họa)'),
  ('fare-fl-14-eco', 'fl-14', 'economy', 5490000, '20 kg hành lý ký gửi (minh họa)', '7 kg hành lý xách tay', TRUE, 'Đổi ngày/giờ có phụ phí theo điều kiện demo', 'Không hoàn tiền, hỗ trợ bảo lưu demo'),
  ('fare-fl-14-biz', 'fl-14', 'business', 12900000, '40 kg hành lý ký gửi + ưu tiên làm thủ tục', '14 kg hành lý xách tay', TRUE, 'Miễn phí đổi lịch bay trước 24 giờ (minh họa)', 'Hoàn vé linh hoạt có trừ phí nhỏ (minh họa)'),
  ('fare-fl-15-eco', 'fl-15', 'economy', 7850000, '20 kg hành lý ký gửi (minh họa)', '7 kg hành lý xách tay', TRUE, 'Đổi ngày/giờ có phụ phí theo điều kiện demo', 'Không hoàn tiền, hỗ trợ bảo lưu demo'),
  ('fare-fl-15-biz', 'fl-15', 'business', 19800000, '40 kg hành lý ký gửi + ưu tiên làm thủ tục', '14 kg hành lý xách tay', TRUE, 'Miễn phí đổi lịch bay trước 24 giờ (minh họa)', 'Hoàn vé linh hoạt có trừ phí nhỏ (minh họa)'),
  ('fare-fl-16-eco', 'fl-16', 'economy', 9250000, '20 kg hành lý ký gửi (minh họa)', '7 kg hành lý xách tay', TRUE, 'Đổi ngày/giờ có phụ phí theo điều kiện demo', 'Không hoàn tiền, hỗ trợ bảo lưu demo'),
  ('fare-fl-16-biz', 'fl-16', 'business', 24500000, '40 kg hành lý ký gửi + ưu tiên làm thủ tục', '14 kg hành lý xách tay', TRUE, 'Miễn phí đổi lịch bay trước 24 giờ (minh họa)', 'Hoàn vé linh hoạt có trừ phí nhỏ (minh họa)'),
  ('fare-fl-17-eco', 'fl-17', 'economy', 1950000, '20 kg hành lý ký gửi (minh họa)', '7 kg hành lý xách tay', FALSE, 'Đổi ngày/giờ có phụ phí theo điều kiện demo', 'Không hoàn tiền, hỗ trợ bảo lưu demo'),
  ('fare-fl-17-biz', 'fl-17', 'business', 4990000, '40 kg hành lý ký gửi + ưu tiên làm thủ tục', '14 kg hành lý xách tay', TRUE, 'Miễn phí đổi lịch bay trước 24 giờ (minh họa)', 'Hoàn vé linh hoạt có trừ phí nhỏ (minh họa)'),
  ('fare-fl-18-eco', 'fl-18', 'economy', 2290000, '20 kg hành lý ký gửi (minh họa)', '7 kg hành lý xách tay', TRUE, 'Đổi ngày/giờ có phụ phí theo điều kiện demo', 'Không hoàn tiền, hỗ trợ bảo lưu demo'),
  ('fare-fl-18-biz', 'fl-18', 'business', 5690000, '40 kg hành lý ký gửi + ưu tiên làm thủ tục', '14 kg hành lý xách tay', TRUE, 'Miễn phí đổi lịch bay trước 24 giờ (minh họa)', 'Hoàn vé linh hoạt có trừ phí nhỏ (minh họa)')
ON CONFLICT (id) DO UPDATE SET
  price_vnd = EXCLUDED.price_vnd, baggage_allowance = EXCLUDED.baggage_allowance, cabin_baggage = EXCLUDED.cabin_baggage, meal_included = EXCLUDED.meal_included, change_policy = EXCLUDED.change_policy, refund_policy = EXCLUDED.refund_policy;

-- 5. Tour Operators (4 demo operators)
INSERT INTO public.tour_operators (id, name, logo_url) VALUES
  ('op-vj', 'Vietjet Holidays (Demo)', './assets/logos/vietjet-brand.svg'),
  ('op-sg', 'Saigon Explorer (Demo)', NULL),
  ('op-asia', 'Asia Journey (Demo)', NULL),
  ('op-vn', 'Heritage Vietnam Travel (Demo)', NULL)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name, logo_url = EXCLUDED.logo_url;

-- 6. Tours (10 demo tours, 8 featured = TRUE)
INSERT INTO public.tours (id, operator_id, title, slug, origin, destination, departure_date, duration_days, duration_nights, thumbnail_url, price_vnd, airline_id, flight_departure_time, flight_duration_minutes, aircraft_model, services, description, featured, is_demo) VALUES
  ('tour-phu-quoc', 'op-vj', 'Khám Phá Đảo Ngọc Phú Quốc — Cáp Treo Hòn Thơm & Ngắm Hoàng Hôn', 'phu-quoc-4n3d', 'TP. Hồ Chí Minh', 'Phú Quốc', (CURRENT_DATE + INTERVAL '5 days')::DATE, 4, 3, './assets/images/tour-phu-quoc.jpg', 5990000, 'airline-vj', '07:15', 65, 'Airbus A321neo', '["Vé máy bay khứ hồi demo","Resort 4 sao","Cáp treo Hòn Thơm","Ăn sáng buffet"]'::jsonb, 'Hành trình nghỉ dưỡng biển đảo 4 ngày 3 đêm tại Phú Quốc (dữ liệu minh họa), kết hợp vui chơi Nam Đảo, ngắm hoàng hôn Thị trấn Địa Trung Hải và thưởng thức hải sản tươi ngon.', TRUE, TRUE),
  ('tour-da-nang', 'op-vn', 'Đà Nẵng — Hội An — Bà Nà Hills — Cầu Vàng Trọn Gói', 'da-nang-hoi-an-4n3d', 'Hà Nội', 'Đà Nẵng', (CURRENT_DATE + INTERVAL '7 days')::DATE, 4, 3, './assets/images/tour-da-nang.jpg', 6450000, 'airline-vn', '08:00', 85, 'Airbus A321', '["Vé máy bay khứ hồi demo","Khách sạn 4 sao gần biển","Vé Bà Nà Hills","Hướng dẫn viên"]'::jsonb, 'Khám phá di sản miền Trung qua cung đường Đà Nẵng — Phố cổ Hội An — Bà Nà Hills với lịch trình cân bằng giữa tham quan văn hóa và nghỉ dưỡng biển Mỹ Khê.', TRUE, TRUE),
  ('tour-ha-long', 'op-vn', 'Du Thuyền Vịnh Hạ Long — Tràng An Ninh Bình (Xe Limousine)', 'ha-long-ninh-binh-3n2d', 'Hà Nội', 'Hạ Long', (CURRENT_DATE + INTERVAL '4 days')::DATE, 3, 2, './assets/images/tour-ha-long.jpg', 4290000, NULL, NULL, NULL, NULL, '["Xe Limousine đưa đón","Du thuyền ngủ đêm trên vịnh","Chèo Kayak","Các bữa ăn theo chương trình"]'::jsonb, 'Tour đường bộ kết hợp nghỉ đêm du thuyền giữa di sản thiên nhiên Vịnh Hạ Long và danh thắng Tràng An Ninh Bình. Không bao gồm vé máy bay.', TRUE, TRUE),
  ('tour-singapore', 'op-asia', 'Singapore Hiện Đại — Gardens by the Bay & Đảo Sentosa', 'singapore-sentosa-4n3d', 'TP. Hồ Chí Minh', 'Singapore', (CURRENT_DATE + INTERVAL '10 days')::DATE, 4, 3, './assets/images/tour-singapore.jpg', 11890000, 'airline-sq', '12:15', 125, 'Boeing 787-10', '["Vé máy bay khứ hồi demo","Khách sạn trung tâm","Vé Gardens by the Bay","Bảo hiểm du lịch demo"]'::jsonb, 'Trải nghiệm Đảo quốc Sư Tử với tổ hợp Jewel Changi, khu vườn siêu cây Gardens by the Bay, Marina Bay và ngày vui chơi tại Đảo Sentosa.', TRUE, TRUE),
  ('tour-bangkok', 'op-sg', 'Bangkok — Pattaya — Du Thuyền Sông Chao Phraya', 'bangkok-pattaya-5n4d', 'TP. Hồ Chí Minh', 'Bangkok', (CURRENT_DATE + INTERVAL '14 days')::DATE, 5, 4, './assets/images/tour-bangkok.jpg', 8490000, 'airline-tg', '10:30', 95, 'Airbus A330-300', '["Vé máy bay khứ hồi demo","Khách sạn 4 sao","Buffet du thuyền","Đảo San Hô Coral"]'::jsonb, 'Hành trình 5 ngày 4 đêm khám phá xứ sở Chùa Vàng, kết hợp tham quan Hoàng Cung, chợ đêm Bangkok và biển Pattaya sôi động.', TRUE, TRUE),
  ('tour-tokyo', 'op-asia', 'Tokyo — Núi Phú Sĩ — Làng Cổ Oshino Hakkai', 'tokyo-fuji-5n4d', 'Hà Nội', 'Tokyo', (CURRENT_DATE + INTERVAL '18 days')::DATE, 5, 4, './assets/images/tour-tokyo.jpg', 24900000, 'airline-jl', '23:20', 315, 'Boeing 787-8', '["Vé máy bay khứ hồi demo","Khách sạn tiêu chuẩn Nhật","Tắm Onsen truyền thống","Ẩm thực Nhật Bản"]'::jsonb, 'Chuyến đi khám phá thủ đô Tokyo hiện đại, đền cổ Asakusa, núi Phú Sĩ hùng vĩ và trải nghiệm tắm suối khoáng nóng Onsen đặc trưng.', TRUE, TRUE),
  ('tour-nha-trang', 'op-vj', 'Nha Trang Biển Xanh — Đảo Hòn Mun & VinWonders', 'nha-trang-3n2d', 'TP. Hồ Chí Minh', 'Nha Trang', (CURRENT_DATE + INTERVAL '7 days')::DATE, 3, 2, './assets/images/tour-nha-trang.jpg', 4890000, 'airline-vj', '09:30', 70, 'Airbus A320', '["Vé máy bay khứ hồi demo","Khách sạn mặt biển","Tour ca nô 3 đảo","Tắm bùn khoáng"]'::jsonb, 'Kỳ nghỉ biển 3 ngày 2 đêm tại vịnh biển đẹp bậc nhất miền Trung với hoạt động lặn ngắm san hô, tắm bùn khoáng nóng và vui chơi công viên giải trí.', TRUE, TRUE),
  ('tour-da-lat', 'op-sg', 'Đà Lạt Săn Mây — Rừng Thông & Thung Lũng Hoa (Xe Giường Nằm VIP)', 'da-lat-san-may-3n2d', 'TP. Hồ Chí Minh', 'Đà Lạt', (CURRENT_DATE + INTERVAL '5 days')::DATE, 3, 2, './assets/images/tour-da-lat.jpg', 2890000, NULL, NULL, NULL, NULL, '["Xe cabin VIP khứ hồi","Khách sạn trung tâm","Săn mây Cầu Đất","Tiệc BBQ tối"]'::jsonb, 'Hành trình lên cao nguyên Lâm Viên bằng xe cabin VIP, tận hưởng khí hậu mát mẻ, đồi chè Cầu Đất, rừng thông và ẩm thực phố núi. Không kèm vé máy bay.', TRUE, TRUE),
  ('tour-kuala-lumpur', 'op-asia', 'Kuala Lumpur — Cao Nguyên Genting — Động Batu', 'kuala-lumpur-4n3d', 'Đà Nẵng', 'Kuala Lumpur', (CURRENT_DATE + INTERVAL '14 days')::DATE, 4, 3, './assets/images/tour-kuala-lumpur.jpg', 7950000, 'airline-ak', '15:40', 155, 'Airbus A320neo', '["Vé máy bay khứ hồi demo","Khách sạn 4 sao","Cáp treo Genting","City tour Tháp Đôi"]'::jsonb, 'Khám phá thủ đô đa văn hóa Malaysia với Tháp Đôi Petronas, Động Batu sắc màu, thành phố mới Putrajaya và cao nguyên giải trí Genting.', FALSE, TRUE),
  ('tour-sapa', 'op-vn', 'Sapa — Chinh Phục Đỉnh Fansipan — Bản Cát Cát (Xe Limousine)', 'sapa-fansipan-3n2d', 'Hà Nội', 'Sapa', (CURRENT_DATE + INTERVAL '22 days')::DATE, 3, 2, './assets/images/tour-sapa.jpg', 3590000, NULL, NULL, NULL, NULL, '["Xe Limousine cao tốc","Khách sạn view núi","Cáp treo Fansipan","Đặc sản Tây Bắc"]'::jsonb, 'Tour đường bộ khám phá thị trấn sương mù Sapa, chinh phục nóc nhà Đông Dương Fansipan và tìm hiểu văn hóa bản địa vùng cao Tây Bắc.', FALSE, TRUE)
ON CONFLICT (id) DO UPDATE SET
  operator_id = EXCLUDED.operator_id, title = EXCLUDED.title, slug = EXCLUDED.slug, origin = EXCLUDED.origin, destination = EXCLUDED.destination, departure_date = EXCLUDED.departure_date, duration_days = EXCLUDED.duration_days, duration_nights = EXCLUDED.duration_nights, thumbnail_url = EXCLUDED.thumbnail_url, price_vnd = EXCLUDED.price_vnd, airline_id = EXCLUDED.airline_id, flight_departure_time = EXCLUDED.flight_departure_time, flight_duration_minutes = EXCLUDED.flight_duration_minutes, aircraft_model = EXCLUDED.aircraft_model, services = EXCLUDED.services, description = EXCLUDED.description, featured = EXCLUDED.featured, is_demo = EXCLUDED.is_demo;

-- 7. Tour Itinerary (38 day-by-day rows)
INSERT INTO public.tour_itinerary (id, tour_id, day_number, title, description, meals) VALUES
  ('it-pq-1', 'tour-phu-quoc', 1, 'Đón sân bay Phú Quốc — Tham quan Đông Đảo & Dinh Cậu', 'Đáp chuyến bay minh họa đến Phú Quốc, nhận phòng resort nghỉ ngơi. Buổi chiều tham quan làng chài Hàm Ninh, Dinh Cậu và ngắm hoàng hôn trên biển.', 'Trưa, Tối'),
  ('it-pq-2', 'tour-phu-quoc', 2, 'Cáp treo Hòn Thơm — Trải nghiệm biển đảo Nam Đảo', 'Di chuyển đến ga An Thới, trải nghiệm cáp treo vượt biển ra đảo Hòn Thơm, tắm biển Bãi Trào và vui chơi công viên nước.', 'Sáng, Trưa buffet, Tối'),
  ('it-pq-3', 'tour-phu-quoc', 3, 'Bắc Đảo — Vườn tiêu & Thành phố không ngủ', 'Tham quan vườn tiêu địa phương, bãi biển Gành Dầu và tự do dạo chơi không gian kiến trúc ven biển vào buổi tối.', 'Sáng, Trưa, Tối tự túc'),
  ('it-pq-4', 'tour-phu-quoc', 4, 'Mua sắm đặc sản — Tiễn sân bay', 'Dùng bữa sáng tại resort, tự do tắm biển hoặc mua đặc sản nước mắm, hồ tiêu. Làm thủ tục trả phòng và di chuyển ra sân bay.', 'Sáng'),
  ('it-dn-1', 'tour-da-nang', 1, 'Đến Đà Nẵng — Bán đảo Sơn Trà — Biển Mỹ Khê', 'Đón đoàn tại sân bay Đà Nẵng, tham quan Chùa Linh Ứng trên bán đảo Sơn Trà, nhận phòng khách sạn và tự do tắm biển Mỹ Khê.', 'Trưa, Tối'),
  ('it-dn-2', 'tour-da-nang', 2, 'Bà Nà Hills — Cầu Vàng — Làng Pháp', 'Khởi hành đi khu du lịch Bà Nà Hills, đi cáp treo ngắm toàn cảnh núi rừng, check-in Cầu Vàng, Vườn Hoa và quảng trường Làng Pháp.', 'Sáng, Trưa buffet, Tối'),
  ('it-dn-3', 'tour-da-nang', 3, 'Ngũ Hành Sơn — Phố cổ Hội An về đêm', 'Tham quan danh thắng Ngũ Hành Sơn, làng đá mỹ nghệ Non Nước. Buổi chiều di chuyển vào Phố cổ Hội An, dạo phố đèn lồng và thả hoa đăng.', 'Sáng, Trưa, Tối đặc sản Hội An'),
  ('it-dn-4', 'tour-da-nang', 4, 'Chợ Hàn — Cầu Rồng — Bay về Hà Nội', 'Tự do thưởng thức cà phê sáng, mua sắm tại Chợ Hàn. Xe đưa đoàn ra sân bay làm thủ tục kết thúc hành trình.', 'Sáng'),
  ('it-hl-1', 'tour-ha-long', 1, 'Hà Nội — Bến tàu Hạ Long — Nghỉ đêm du thuyền', 'Xe Limousine đón đoàn tại Hà Nội di chuyển theo cao tốc đến Hạ Long. Lên du thuyền, ăn trưa, thăm hang Sửng Sốt và chèo kayak trên vịnh.', 'Trưa, Tối trên du thuyền'),
  ('it-hl-2', 'tour-ha-long', 2, 'Bình minh Vịnh Hạ Long — Di chuyển Ninh Bình', 'Tập Thái Cực Quyền buổi sáng trên boong tàu, thăm đảo Ti Tốp. Trở về đất liền và di chuyển đến Ninh Bình nhận phòng nghỉ ngơi.', 'Sáng, Trưa, Tối'),
  ('it-hl-3', 'tour-ha-long', 3, 'Danh thắng Tràng An — Hang Múa — Trở về Hà Nội', 'Ngồi thuyền nan xuyên qua hệ thống hang động Tràng An, tham quan Hang Múa chụp ảnh toàn cảnh Tam Cốc rồi trở về Hà Nội.', 'Sáng, Trưa đặc sản dê núi'),
  ('it-sg-1', 'tour-singapore', 1, 'Đến Singapore — Jewel Changi — Công viên Sư Tử Biển', 'Đáp sân bay Changi, chiêm ngưỡng thác nước trong nhà Rain Vortex. Khởi hành tham quan Merlion Park và nhà hát Esplanade.', 'Tối'),
  ('it-sg-2', 'tour-singapore', 2, 'Gardens by the Bay — Đảo Sentosa', 'Tham quan khu nhà kính Flower Dome và Cloud Forest tại Gardens by the Bay. Buổi chiều qua đảo Sentosa dạo biển và xem nhạc nước.', 'Sáng, Trưa, Tối'),
  ('it-sg-3', 'tour-singapore', 3, 'Khu phố văn hóa Chinatown — Orchard Road', 'Tham quan Chùa Răng Phật, khu phố sắc màu Haji Lane và tự do mua sắm dọc đại lộ Orchard Road.', 'Sáng, Trưa'),
  ('it-sg-4', 'tour-singapore', 4, 'Tự do buổi sáng — Bay về TP. Hồ Chí Minh', 'Dùng bữa sáng, trả phòng khách sạn và di chuyển ra sân bay Changi làm thủ tục bay về.', 'Sáng'),
  ('it-bk-1', 'tour-bangkok', 1, 'Đến Bangkok — Khởi hành đi Pattaya', 'Đón đoàn tại sân bay Suvarnabhumi, di chuyển về thành phố biển Pattaya, tham quan chợ nổi Bốn Miền và nhận phòng khách sạn.', 'Tối'),
  ('it-bk-2', 'tour-bangkok', 2, 'Đảo San Hô Coral — Trân Bảo Phật Sơn', 'Đi ca nô ra đảo Coral tắm biển xanh trong. Buổi chiều tham quan Trân Bảo Phật Sơn và thưởng thức chương trình nghệ thuật buổi tối.', 'Sáng, Trưa, Tối'),
  ('it-bk-3', 'tour-bangkok', 3, 'Pattaya — Trở về Bangkok — Du thuyền Chao Phraya', 'Trở lại thủ đô Bangkok, tham quan công viên văn hóa. Buổi tối thưởng thức buffet trên du thuyền ngắm cảnh hai bờ sông Chao Phraya.', 'Sáng, Trưa, Tối buffet du thuyền'),
  ('it-bk-4', 'tour-bangkok', 4, 'Chùa Wat Arun — Hoàng Cung — Trung tâm thương mại', 'Tham quan Chùa Bình Minh Wat Arun, viếng Phật Bốn Mặt và tự do mua sắm tại trung tâm thương mại trung tâm Bangkok.', 'Sáng, Trưa'),
  ('it-bk-5', 'tour-bangkok', 5, 'Mua sắm đặc sản — Ra sân bay về Việt Nam', 'Dùng điểm tâm sáng, làm thủ tục trả phòng, xe đưa đoàn ra sân bay kết thúc chuyến đi.', 'Sáng'),
  ('it-tk-1', 'tour-tokyo', 1, 'Đáp sân bay Narita — Tham quan Asakusa & Tokyo Skytree', 'Đến Nhật Bản vào buổi sáng, tham quan đền cổ Sensoji ở Asakusa, chụp ảnh tháp Tokyo Skytree từ bờ sông Sumida và nhận phòng.', 'Trưa, Tối'),
  ('it-tk-2', 'tour-tokyo', 2, 'Tokyo — Khu vực Núi Phú Sĩ — Trải nghiệm Onsen', 'Khởi hành đi Yamanashi, lên trạm 5 Núi Phú Sĩ (tùy điều kiện thời tiết), nhận phòng khách sạn truyền thống và tắm khoáng nóng Onsen.', 'Sáng, Trưa, Tối kiểu Nhật'),
  ('it-tk-3', 'tour-tokyo', 3, 'Làng cổ Oshino Hakkai — Hồ Kawaguchi — Trở lại Tokyo', 'Tham quan ngôi làng cổ bình yên dưới chân núi Phú Sĩ, du ngoạn hồ Kawaguchi trước khi quay về Tokyo.', 'Sáng, Trưa, Tối'),
  ('it-tk-4', 'tour-tokyo', 4, 'Giao lộ Shibuya — Ginza — Vịnh nhân tạo Odaiba', 'Khám phá nhịp sống hiện đại tại Shibuya, khu mua sắm Ginza và cầu vồng Rainbow Bridge tại Odaiba.', 'Sáng, Trưa'),
  ('it-tk-5', 'tour-tokyo', 5, 'Tự do mua sắm — Ra sân bay Narita', 'Dùng bữa sáng, hoàn tất thủ tục trả phòng và di chuyển ra sân bay Narita đón chuyến bay về Hà Nội.', 'Sáng'),
  ('it-nt-1', 'tour-nha-trang', 1, 'Đến Nha Trang — Tháp Bà Ponagar — Tắm bùn khoáng', 'Đón đoàn tại sân bay, tham quan Tháp Bà Ponagar, trải nghiệm thư giãn tắm bùn khoáng nóng và tự do dạo biển Trần Phú.', 'Trưa, Tối'),
  ('it-nt-2', 'tour-nha-trang', 2, 'Ca nô khám phá Vịnh Nha Trang — Hòn Mun & Bãi Tranh', 'Du ngoạn bằng ca nô qua các hòn đảo xinh đẹp, bơi lội, ngắm san hô và dùng bữa trưa trên bè nổi.', 'Sáng, Trưa, Tối'),
  ('it-nt-3', 'tour-nha-trang', 3, 'Chùa Long Sơn — Mua sắm chợ Đầm — Về TP.HCM', 'Tham quan Chùa Long Sơn, mua đặc sản yến sào và hải sản khô tại chợ Đầm trước khi ra sân bay.', 'Sáng, Trưa'),
  ('it-dl-1', 'tour-da-lat', 1, 'TP.HCM — Đà Lạt — Hồ Xuân Hương & Quảng trường Lâm Viên', 'Xe cabin VIP đưa đoàn lên thành phố ngàn hoa, nhận phòng khách sạn, tham quan Quảng trường Lâm Viên và dạo chợ đêm Đà Lạt.', 'Trưa, Tối'),
  ('it-dl-2', 'tour-da-lat', 2, 'Săn mây Cầu Đất — Đồi chè — Làng hoa & BBQ tối', 'Khởi hành sớm săn mây tại đồi chè Cầu Đất, tham quan vườn hoa cẩm tú cầu và thưởng thức tiệc nướng BBQ ấm cúng buổi tối.', 'Sáng, Trưa, Tối BBQ'),
  ('it-dl-3', 'tour-da-lat', 3, 'Thiền viện Trúc Lâm — Hồ Tuyền Lâm — Về lại TP.HCM', 'Viếng Thiền viện Trúc Lâm yên bình bên Hồ Tuyền Lâm, mua đặc sản mứt và dâu tây rồi khởi hành về lại TP. Hồ Chí Minh.', 'Sáng, Trưa'),
  ('it-kl-1', 'tour-kuala-lumpur', 1, 'Đến Kuala Lumpur — Thành phố mới Putrajaya', 'Đón đoàn tại sân bay, tham quan khu hành chính hiện đại Putrajaya, cầu Seri Wawasan và nhận phòng tại trung tâm Kuala Lumpur.', 'Tối'),
  ('it-kl-2', 'tour-kuala-lumpur', 2, 'Động Batu — Cao nguyên Genting bằng cáp treo', 'Chinh phục 272 bậc thang sắc màu tại Động Batu, sau đó đi cáp treo lên cao nguyên giải trí Genting mát mẻ quanh năm.', 'Sáng, Trưa, Tối'),
  ('it-kl-3', 'tour-kuala-lumpur', 3, 'Tháp Đôi Petronas — Quảng trường Độc Lập — Bukit Bintang', 'Chụp ảnh biểu tượng Tháp Đôi Petronas, thăm Cung điện Hoàng gia bên ngoài và tự do mua sắm khu Bukit Bintang.', 'Sáng, Trưa'),
  ('it-kl-4', 'tour-kuala-lumpur', 4, 'Tự do sáng — Bay về Đà Nẵng', 'Ăn sáng tại khách sạn, trả phòng và di chuyển ra sân bay kết thúc chương trình.', 'Sáng'),
  ('it-sp-1', 'tour-sapa', 1, 'Hà Nội — Cao tốc Lào Cai — Bản Cát Cát', 'Xe Limousine đưa đoàn lên Sapa. Buổi chiều đi bộ tham quan bản Cát Cát, thác Tiên Sa và tìm hiểu nghề dệt thổ cẩm.', 'Trưa, Tối lẩu cá hồi'),
  ('it-sp-2', 'tour-sapa', 2, 'Cáp treo chinh phục đỉnh Fansipan 3.143m', 'Di chuyển đến ga cáp treo, ngắm thung lũng Mường Hoa từ trên cao và check-in cột mốc đỉnh Fansipan.', 'Sáng, Trưa buffet, Tối'),
  ('it-sp-3', 'tour-sapa', 3, 'Nhà thờ Đá Sapa — Núi Hàm Rồng — Về Hà Nội', 'Tham quan Nhà thờ Đá, dạo công viên núi Hàm Rồng ngắm toàn cảnh thị trấn trong sương rồi lên xe về lại Hà Nội.', 'Sáng, Trưa')
ON CONFLICT (id) DO UPDATE SET
  day_number = EXCLUDED.day_number, title = EXCLUDED.title, description = EXCLUDED.description, meals = EXCLUDED.meals;

COMMIT;
