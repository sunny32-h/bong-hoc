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

// Làm quen đề IELTS: theo kế hoạch gốc mở ở B1 U5. Khóa Anh chưa có B1, và người học đã có Aptis B1,
// nên tạm mở khi đã qua cấp A2 tiếng Anh. Khi có nội dung B1 sẽ chuyển về đúng mốc.
export function ieltsUnlocked(state, enUnits) {
  return state.settings.ielts !== false && levelCleared(enUnits, state.courses.en, 'A2');
}

// Lý do còn khóa, để hiện cho người học
export function bridgeMissing(state, enUnits) {
  const out = [];
  if (!levelCleared(enUnits, state.courses.en, 'A1')) out.push('Qua hết cấp A1 tiếng Anh (học xong hoặc làm kiểm tra đầu vào)');
  if (!anyPassed(state.courses.de)) out.push('Qua ít nhất 1 unit tiếng Đức');
  return out;
}
