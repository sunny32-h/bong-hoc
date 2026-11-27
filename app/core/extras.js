// Điều kiện mở các mô-đun mở rộng (giai đoạn 4): Cầu nối Anh–Đức, Tiếng Anh du lịch, Làm quen IELTS.
// Hàm thuần, có test.

// Một cấp coi là "đã qua" khi mọi unit có nội dung của cấp đó đã qua bài kiểm tra
// hoặc nằm trong danh sách "đã nắm" của kiểm tra đầu vào.
export function levelCleared(flatUnits, courseState, levelId) {
  const units = flatUnits.filter((u) => u.level === levelId && u.available);
  if (!units.length) return false;
  const mastered = new Set(courseState?.placement?.mastered || []);
  return units.every((u) => courseState?.units?.[u.id]?.passed || mastered.has(u.id));
}

export const anyPassed = (courseState) => Object.values(courseState?.units || {}).some((u) => u.passed);

// Cầu nối: Anh ≥ A2 (đã qua A1) và Đức ≥ A1 (đã qua ít nhất 1 unit)
export function bridgeUnlocked(state, enUnits) {
  return levelCleared(enUnits, state.courses.en, 'A1') && anyPassed(state.courses.de);
}

// Tiếng Anh du lịch: mở từ A2 (đã qua A1 tiếng Anh), tắt được trong Cài đặt
export function travelUnlocked(state, enUnits) {
  return state.settings.travel !== false && levelCleared(enUnits, state.courses.en, 'A1');
}

// Làm quen đề IELTS: theo kế hoạch gốc mở khi xong Unit 5 của B1 (en-b1-u04, đánh số từ 0).
// Nếu khóa chưa có B1 thì dùng mốc dự phòng: qua hết A2.
export const IELTS_UNIT = 'en-b1-u04';
export function ieltsUnlocked(state, enUnits) {
  if (state.settings.ielts === false) return false;
  const cs = state.courses.en;
  if (!enUnits.some((u) => u.id === IELTS_UNIT && u.available)) return levelCleared(enUnits, cs, 'A2');
  return !!cs?.units?.[IELTS_UNIT]?.passed || (cs?.placement?.mastered || []).includes(IELTS_UNIT);
}

// Lý do còn khóa, để hiện cho người học
export function bridgeMissing(state, enUnits) {
  const out = [];
  if (!levelCleared(enUnits, state.courses.en, 'A1')) out.push('Qua hết cấp A1 tiếng Anh (học xong hoặc làm kiểm tra đầu vào)');
  if (!anyPassed(state.courses.de)) out.push('Qua ít nhất 1 unit tiếng Đức');
  return out;
}

// Phần IELTS nâng cao (Writing Task 1, Speaking Part 3, đề thi thử rút gọn): mở khi đã qua hết cấp B1 tiếng Anh.
export function ieltsB2Unlocked(state, enUnits) {
  return ieltsUnlocked(state, enUnits) && levelCleared(enUnits, state.courses.en, 'B1');
}
