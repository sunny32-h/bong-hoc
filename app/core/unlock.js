// Mở khóa unit: qua unit khi đạt từ 80% ở bài kiểm tra cuối unit.

export const PASS_MARK = 0.8;

export function isPassed(courseState, unitId) {
  return !!courseState.units[unitId]?.passed;
}

/**
 * Trạng thái từng unit trong lộ trình.
 * units: danh sách unit theo thứ tự (từ course.json), mỗi unit có { id, available }.
 * available = false nghĩa là nội dung chưa được viết (giai đoạn sau). Unit đó không chặn đường,
 * nhưng cũng không mở được.
 * Một unit "open" khi mọi unit CÓ NỘI DUNG đứng trước nó đã qua.
 * Trả về Map unitId → 'done' | 'open' | 'locked' | 'soon'
 */
export function unitStatuses(units, courseState) {
  const out = new Map();
  let blocked = false;
  for (const u of units) {
    if (isPassed(courseState, u.id)) {
      out.set(u.id, 'done');
      continue;
    }
    if (!u.available) {
      out.set(u.id, 'soon');
      continue;
    }
    out.set(u.id, blocked ? 'locked' : 'open');
    blocked = true;
  }
  return out;
}

export function recordTest(courseState, unitId, score, { fast = false } = {}) {
  const u = (courseState.units[unitId] ||= { best: 0, passed: false, attempts: 0 });
  u.attempts += 1;
  u.best = Math.max(u.best, score);
  const passedNow = score >= PASS_MARK && !u.passed;
  if (score >= PASS_MARK) {
    u.passed = true;
    if (fast) u.fast = true;
  }
  return { passedNow, passed: u.passed };
}
