// Danh sách game. Game chung dùng cho mọi khóa; game riêng được mô-đun ngôn ngữ khai báo (extraGames).
import { match, gap, build, dictation } from './basic.js';
import { dialogue, fix, boss } from './story.js';
import { derdiedas, aanthe } from './rush.js';
import { balloon, memory, spell, spellable } from './arcade.js';
import { kasus, verbpos, minpairs, tenses, collocations, reached, KASUS_FROM, COLLOC_FROM } from './drills.js';

export const GAMES = {
  match: { run: match, title: 'Ghép cặp', desc: 'Từ ↔ nghĩa', icon: 'cards' },
  build: { run: build, title: 'Xây câu', desc: 'Kéo thả từ thành câu', icon: 'list' },
  gap: { run: gap, title: 'Điền chỗ trống', desc: 'Chọn hoặc gõ từ còn thiếu', icon: 'pen' },
  dictation: { run: dictation, title: 'Nghe – chép', desc: 'Nghe rồi gõ lại', icon: 'headphones' },
  dialogue: { run: dialogue, title: 'Tình huống', desc: 'Hội thoại đời thật', icon: 'coffee' },
  fix: { run: fix, title: 'Bắt lỗi', desc: 'Tìm và sửa từ sai', icon: 'target' },
  derdiedas: { run: derdiedas, title: 'Der-Die-Das Rush', desc: 'Đoán giống thật nhanh', icon: 'zap', only: 'de' },
  aanthe: { run: aanthe, title: 'A/An Rush', desc: 'Chọn a hay an thật nhanh', icon: 'zap', only: 'en' },
  kasus: { run: kasus, title: 'Kasus', desc: 'Chọn mạo từ đúng cách', icon: 'target', only: 'de' },
  verbpos: { run: verbpos, title: 'Vị trí động từ', desc: 'Đặt động từ vào đúng chỗ', icon: 'list', only: 'de' },
  minpairs: { run: minpairs, title: 'Cặp âm tối thiểu', desc: 'Nghe ship hay sheep?', icon: 'headphones', only: 'en' },
  tenses: { run: tenses, title: 'Dòng thời gian các thì', desc: 'Chọn thì, xem trên trục thời gian', icon: 'calendar', only: 'en' },
  collocations: { run: collocations, title: 'Ghép collocation', desc: 'Từ nào đi với từ nào?', icon: 'cards', only: 'en' },
  balloon: { run: balloon, title: 'Bóng bay', desc: 'Chạm đúng từ trước khi bóng bay mất', icon: 'sparkle' },
  memory: { run: memory, title: 'Lật thẻ trí nhớ', desc: 'Tìm cặp từ – nghĩa', icon: 'cards' },
  spell: { run: spell, title: 'Đánh vần', desc: 'Xếp chữ cái thành từ', icon: 'pen' },
  boss: { run: boss, title: 'Boss cuối unit', desc: 'Trộn tất cả, có thanh máu', icon: 'swords' },
};

export const COMMON = ['match', 'balloon', 'memory', 'spell', 'build', 'gap', 'dictation', 'dialogue', 'fix'];

// Game hiện cho một unit. Game riêng chỉ hiện khi unit có đủ dữ liệu.
export function gamesFor(lang, unit) {
  const extra = lang.extraGames.filter((g) => {
    if (!unit) return true;
    if (g === 'derdiedas') return unit.vocab.filter((v) => v.pos === 'noun').length >= 6;
    if (g === 'aanthe') return (unit.practice?.aanthe || []).length >= 6;
    // Game dùng bộ câu chung: chỉ hiện từ unit đã dạy đủ ngữ pháp
    if (g === 'kasus') return reached(unit.id, KASUS_FROM.akk) && unit.vocab.filter((v) => v.pos === 'noun').length >= 6;
    if (g === 'verbpos') return reached(unit.id, 'de-a1-u06');
    if (g === 'tenses') return reached(unit.id, 'en-a1-u11');
    if (g === 'collocations') return reached(unit.id, COLLOC_FROM);
    return true;
  });
  const common = COMMON.filter((g) => !unit || (['match', 'balloon', 'memory'].includes(g) ? unit.vocab.length >= 6 : g === 'spell' ? unit.vocab.filter(spellable).length >= 3 : g === 'dialogue' ? !!unit.practice?.dialogue : (unit.practice?.[g] || []).length));
  return [...common, ...extra, 'boss'];
}
