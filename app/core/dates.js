// Ngày theo giờ địa phương, dạng "YYYY-MM-DD". Không dùng toISOString vì nó đổi sang giờ UTC.

export function toDay(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseDay(s) {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(dayStr, n) {
  const d = parseDay(dayStr);
  d.setDate(d.getDate() + n);
  return toDay(d);
}

// Số ngày từ a đến b (b - a). Làm tròn để tránh lệch do giờ mùa hè.
export function diffDays(a, b) {
  return Math.round((parseDay(b) - parseDay(a)) / 86400000);
}

// Thứ trong tuần, 0 = Thứ Hai ... 6 = Chủ Nhật
export function weekdayMon0(dayStr) {
  return (parseDay(dayStr).getDay() + 6) % 7;
}

export function startOfWeek(dayStr) {
  return addDays(dayStr, -weekdayMon0(dayStr));
}
