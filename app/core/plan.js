// Kế hoạch hôm nay: khóa nào học, bao nhiêu phút, theo chế độ người học chọn.

import { diffDays, parseDay } from './dates.js';
import { daysSince } from './streak.js';

/**
 * Trả về danh sách khối học hôm nay: [{ course, minutes, role }]
 * role: 'main' (khối chính) | 'maintain' (chỉ ôn thẻ đến hạn, ngắn)
 */
export function todayBlocks(settings, today, courseIds = ['de', 'en']) {
  const m = settings.minutes;
  if (settings.mode === 'alternate') {
    // Đếm ngày từ một mốc cố định để luân phiên ổn định
    const n = diffDays('2026-01-05', today);
    const main = courseIds[((n % courseIds.length) + courseIds.length) % courseIds.length];
    return courseIds.map((c) =>
      c === main ? { course: c, minutes: m[c] + (m[courseIds.find((x) => x !== c)] || 0) - 5, role: 'main' }
                 : { course: c, minutes: 5, role: 'maintain' });
  }
  if (settings.mode === 'focus') {
    const f = settings.focusCourse;
    return courseIds.map((c) =>
      c === f ? { course: c, minutes: Math.max(m[c], 30), role: 'main' } : { course: c, minutes: 10, role: 'maintain' });
  }
  return courseIds.map((c) => ({ course: c, minutes: m[c], role: 'main' }));
}

export function busyBlocks(courseIds = ['de', 'en']) {
  return courseIds.map((c) => ({ course: c, minutes: 5, role: 'busy' }));
}

/** Khóa bị bỏ bê ≥ 3 ngày → gợi ý nhẹ nhàng. */
export function neglected(state, today, threshold = 3) {
  const out = [];
  for (const [id, cs] of Object.entries(state.courses)) {
    const d = daysSince(cs, today);
    if (d !== null && d >= threshold) out.push({ course: id, days: d });
  }
  return out;
}

export function weekdayName(dayStr) {
  return ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][parseDay(dayStr).getDay()];
}
