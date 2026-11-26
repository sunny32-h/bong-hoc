// Khung chạy game: đếm đúng/sai, ghi Sổ lỗi, cộng XP, màn kết quả.
import { h, clear, fill, add } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { store, courseData, findUnit, commit, studied, addXp, skill, mistake, startTimer } from '../store.js';
import { backHeader, mascotSays } from '../ui/widgets.js';
import { GAMES } from '../games/index.js';
import { confetti, toast } from '../ui/fx.js';

export async function gameScreen(view, { args, onCleanup }) {
  const [unitId, gameId] = args;
  const course = unitId.split('-')[0];
  await courseData(course);
  const unit = findUnit(course, unitId);
  const game = GAMES[gameId];
  if (!unit || !game || (game.only && game.only !== course)) throw new Error('Không tìm thấy game này.');
  startTimer(course);
  let right = 0, total = 0;
  const skillCount = {};
  const area = h('div', { class: 'card' });
  add(view, backHeader(game.title, `#/unit/${unitId}/practice`), area);

  const ctx = {
    root: area, unit, course,
    onCleanup,
    report(ok, info = {}) {
      total++; if (ok) right++;
      const sk = info.skill || 'vocab';
      (skillCount[sk] ||= [0, 0]);
      skillCount[sk][0] += ok ? 1 : 0; skillCount[sk][1] += 1;
      if (!ok && info.expected) mistake({ course, kind: gameId, unit: unitId, prompt: info.prompt || '', answer: info.answer || '', expected: info.expected });
    },
    finish() {
      const score = total ? right / total : 1;
      const us = (store.state.courses[course].units[unitId] ||= { best: 0, passed: false, attempts: 0 });
      us.games ||= {};
      us.games[gameId] = Math.max(us.games[gameId] || 0, score);
      for (const [k, [r, t]] of Object.entries(skillCount)) skill(course, k, r, t);
      const xp = 5 + right * 2;
      addXp(course, xp);
      const res = studied(course);
      commit();
      if (score >= 0.8) confetti();
      if (res.earnedFreeze) toast('Chuỗi 7 ngày! Mày được thêm 1 lần đóng băng chuỗi.');
      fill(area, 
        mascotSays(course, score >= 0.8 ? 'celebrate' : score >= 0.5 ? 'cheer' : 'sad', score >= 0.5 ? 'cheers' : 'comfort'),
        h('h2', { style: { marginTop: '16px' } }, `${right}/${total} câu đúng`),
        h('div', { class: 'progress', style: { margin: '8px 0 16px' } }, h('span', { style: { width: `${score * 100}%` } })),
        h('p', {}, icon('star'), ` +${xp} XP`),
        score < 0.8 ? h('p', { class: 'small muted' }, 'Câu sai đã vào Sổ lỗi để luyện lại sau. Không sao cả!') : null,
        h('div', { class: 'stack' },
          h('a', { class: 'btn primary block', href: `#/unit/${unitId}/practice` }, 'Chọn game khác'),
          h('button', { class: 'btn secondary block', onclick: () => location.reload() }, icon('retry'), 'Chơi lại')));
    },
  };
  game.run(ctx);
}
