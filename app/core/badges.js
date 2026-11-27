// Huy hiệu: tính trực tiếp từ tiến độ thật (không lưu riêng, nên không bao giờ lệch với dữ liệu).
// Hàm thuần, có test. Mỗi huy hiệu: { id, title, desc, icon, got }.
import { isMastered } from './srs.js';
import { courseOfId } from './state.js';

const passedCount = (cs) => Object.values(cs?.units || {}).filter((u) => u.passed).length;
const levelPassed = (cs, lv) => !!cs?.levels?.[lv]?.passed;
const masteredCount = (state, course) =>
  new Set(Object.values(state.cards || {}).filter((c) => courseOfId(c.id) === course && isMastered(c)).map((c) => c.id.split(':')[0])).size;

export function badges(state) {
  const de = state.courses.de, en = state.courses.en;
  const best = state.streak?.best || 0;
  const travelDone = Object.values(state.extras?.travel || {}).filter((p) => p.dialogue != null && p.task != null).length;
  const list = [
    ['first-unit', 'Bước đầu tiên', 'Qua unit đầu tiên ở bất kỳ khóa nào', 'star', passedCount(de) + passedCount(en) >= 1],
    ['both', 'Song ngữ', 'Qua ít nhất 1 unit ở cả hai khóa', 'heart', passedCount(de) >= 1 && passedCount(en) >= 1],
    ['streak-7', 'Một tuần đều đặn', 'Học 7 ngày liền', 'flame', best >= 7],
    ['streak-30', 'Một tháng bền bỉ', 'Học 30 ngày liền', 'flame', best >= 30],
    ['de-10', 'Chăm chỉ (Đức)', 'Qua 10 unit tiếng Đức', 'book', passedCount(de) >= 10],
    ['en-10', 'Chăm chỉ (Anh)', 'Qua 10 unit tiếng Anh', 'book', passedCount(en) >= 10],
    ['de-a1', 'Đức A1', 'Đạt bài thi thử cuối cấp A1 tiếng Đức', 'target', levelPassed(de, 'A1')],
    ['en-a1', 'Anh A1', 'Đạt bài thi thử cuối cấp A1 tiếng Anh', 'target', levelPassed(en, 'A1')],
    ['de-a2', 'Đức A2', 'Đạt bài thi thử cuối cấp A2 tiếng Đức', 'target', levelPassed(de, 'A2')],
    ['en-a2', 'Anh A2', 'Đạt bài thi thử cuối cấp A2 tiếng Anh', 'target', levelPassed(en, 'A2')],
    ['de-b1', 'Đức B1', 'Đạt bài thi thử cuối cấp B1 tiếng Đức', 'target', levelPassed(de, 'B1')],
    ['en-b1', 'Anh B1', 'Đạt bài thi thử cuối cấp B1 tiếng Anh', 'target', levelPassed(en, 'B1')],
    ['de-b2', 'Đức B2', 'Đạt bài thi thử cuối cấp B2 tiếng Đức', 'target', levelPassed(de, 'B2')],
    ['en-b2', 'Anh B2', 'Đạt bài thi thử cuối cấp B2 tiếng Anh', 'target', levelPassed(en, 'B2')],
    ['de-c1', 'Đức C1', 'Đạt bài thi thử cuối cấp C1 tiếng Đức', 'target', levelPassed(de, 'C1')],
    ['en-c1', 'Anh C1', 'Đạt bài thi thử cuối cấp C1 tiếng Anh', 'target', levelPassed(en, 'C1')],
    ['de-c2', 'Đức C2', 'Đạt bài thi thử cuối cấp C2 tiếng Đức', 'target', levelPassed(de, 'C2')],
    ['en-c2', 'Anh C2', 'Đạt bài thi thử cuối cấp C2 tiếng Anh', 'target', levelPassed(en, 'C2')],
    ['words-100', '100 từ nhớ vững', 'Cộng cả hai khóa, mỗi từ ôn cách ≥ 21 ngày', 'sparkle', masteredCount(state, 'de') + masteredCount(state, 'en') >= 100],
    ['bridge', 'Người bắc cầu', 'Đạt 80% bài luyện Cầu nối Anh–Đức', 'sparkle', (state.extras?.bridge?.best || 0) >= 0.8],
    ['travel', 'Hướng dẫn viên tương lai', 'Xong cả 8 gói Tiếng Anh du lịch', 'coffee', travelDone >= 8],
  ];
  return list.map(([id, title, desc, icon, got]) => ({ id, title, desc, icon, got: !!got }));
}
