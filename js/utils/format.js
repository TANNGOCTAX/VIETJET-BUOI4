/**
 * Formatting helpers for currency (integer VND), durations, and Vietnamese labels.
 */

const vndFormatter = new Intl.NumberFormat('vi-VN');

export function formatVnd(amount) {
  const safe = Number.isFinite(Number(amount)) ? Math.round(Number(amount)) : 0;
  return `${vndFormatter.format(safe)} ₫`;
}

export function formatDuration(minutes) {
  const total = Number(minutes) || 0;
  const hrs = Math.floor(total / 60);
  const mins = total % 60;
  if (hrs <= 0) return `${mins} phút`;
  if (mins === 0) return `${hrs} giờ`;
  return `${hrs}g ${mins}p`;
}

export function formatCabinClass(cabinClass) {
  if (cabinClass === 'business') return 'Thương gia';
  if (cabinClass === 'economy') return 'Phổ thông';
  return 'Tất cả hạng vé';
}

export function formatTripType(tripType) {
  if (tripType === 'round-trip') return 'Khứ hồi';
  if (tripType === 'one-way') return 'Một chiều';
  return 'Tất cả loại vé';
}

export function formatRouteType(routeType, stops = 0) {
  if (routeType === 'direct' || stops === 0) return 'Bay thẳng';
  if (routeType === 'multi-city') return 'Nhiều thành phố';
  if (stops === 1) return '1 điểm quá cảnh';
  return `${stops} điểm quá cảnh`;
}

export function safeJsonParse(raw, fallback = []) {
  if (!raw) return fallback;
  if (typeof raw !== 'string') return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function generateDemoId(prefix = 'VJ-DEMO') {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    const shortPart = crypto.randomUUID().split('-')[0].toUpperCase();
    return `${prefix}-${shortPart}`;
  }
  const rand = Math.floor(10000000 + Math.random() * 89999999).toString(36).toUpperCase();
  const ts = Date.now().toString(36).slice(-4).toUpperCase();
  return `${prefix}-${ts}${rand}`;
}
