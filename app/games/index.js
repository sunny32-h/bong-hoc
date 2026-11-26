// Danh sách game. Game chung dùng cho mọi khóa; game riêng được mô-đun ngôn ngữ khai báo (extraGames).
import { match, gap, build, dictation } from './basic.js';
import { dialogue, fix, boss } from './story.js';
import { derdiedas, aanthe } from './rush.js';

export const GAMES = {
  match: { run: match, title: 'Ghép cặp', desc: 'Từ ↔ nghĩa', icon: 'cards' },
  build: { run: build, title: 'Xây câu', desc: 'Kéo thả từ thành câu', icon: 'list' },
  gap: { run: gap, title: 'Điền chỗ trống', desc: 'Chọn hoặc gõ từ còn thiếu', icon: 'pen' },
  dictation: { run: dictation, title: 'Nghe – chép', desc: 'Nghe rồi gõ lại', icon: 'headphones' },
  dialogue: { run: dialogue, title: 'Tình huống', desc: 'Hội thoại đời thật', icon: 'coffee' },
  fix: { run: fix, title: 'Bắt lỗi', desc: 'Tìm và sửa từ sai', icon: 'target' },
  derdiedas: { run: derdiedas, title: 'Der-Die-Das Rush', desc: 'Đoán giống thật nhanh', icon: 'zap', only: 'de' },
  aanthe: { run: aanthe, title: 'A/An Rush', desc: 'Chọn a hay an thật nhanh', icon: 'zap', only: 'en' },
  boss: { run: boss, title: 'Boss cuối unit', desc: 'Trộn tất cả, có thanh máu', icon: 'swords' },
};

export const COMMON = ['match', 'build', 'gap', 'dictation', 'dialogue', 'fix'];

// Game hiện cho một unit. Game riêng chỉ hiện khi unit có đủ dữ liệu.
export function gamesFor(lang, unit) {
  const extra = lang.extraGames.filter((g) => {
    if (!unit) return true;
    if (g === 'derdiedas') return unit.vocab.filter((v) => v.pos === 'noun').length >= 6;
    if (g === 'aanthe') return (unit.practice?.aanthe || []).length >= 6;
    return true;
  });
  const common = COMMON.filter((g) => !unit || (g === 'match' ? unit.vocab.length >= 6 : g === 'dialogue' ? !!unit.practice?.dialogue : (unit.practice?.[g] || []).length));
  return [...common, ...extra, 'boss'];
}
