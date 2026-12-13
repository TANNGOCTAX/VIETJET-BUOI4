/**
 * Date & time helpers using consistent local calendar dates and ISO 8601 strings.
 */

export function getTodayIsoDate() {
  const now = new Date();
  return toIsoDateString(now);
}

export function toIsoDateString(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysIso(offsetDays, baseDate = new Date()) {
  const copy = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate());
  copy.setDate(copy.getDate() + offsetDays);
  return toIsoDateString(copy);
}

export function formatDateVi(isoString) {
  if (!isoString) return 'Linh hoạt';
  const datePart = String(isoString).slice(0, 10);
  const parts = datePart.split('-');
  if (parts.length !== 3) return isoString;
  const [y, m, d] = parts;
  return `${d}/${m}/${y}`;
}

export function formatTimeHHMM(isoDatetime) {
  if (!isoDatetime) return '--:--';
  const str = String(isoDatetime);
  const tIndex = str.indexOf('T');
  if (tIndex >= 0) {
    return str.slice(tIndex + 1, tIndex + 6);
  }
  if (/^\d{2}:\d{2}/.test(str)) {
    return str.slice(0, 5);
  }
  return '--:--';
}

export function extractHour(isoDatetime) {
  const hhmm = formatTimeHHMM(isoDatetime);
  const hour = Number(hhmm.slice(0, 2));
  return Number.isFinite(hour) ? hour : 0;
}

export function getTimeSlotFromHour(hour) {
  if (hour >= 0 && hour < 6) return 'early-morning';
  if (hour >= 6 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 18) return 'afternoon';
  return 'evening';
}

export const DEPARTURE_TIME_SLOTS = [
  { id: 'early-morning', label: 'Sáng sớm (00:00 – 06:00)' },
  { id: 'morning', label: 'Buổi sáng (06:00 – 12:00)' },
  { id: 'afternoon', label: 'Buổi chiều (12:00 – 18:00)' },
  { id: 'evening', label: 'Buổi tối (18:00 – 24:00)' },
];
