// Khung chạy game: đếm đúng/sai, ghi Sổ lỗi, cộng XP, màn kết quả.
import { h, clear, fill, add } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { store, courseData, findUnit, commit, studied, addXp, skill, mistake, startTimer } from '../store.js';
import { backHeader, mascotSays } from '../ui/widgets.js';
import { GAMES } from '../games/index.js';
import { confetti, toast } from '../ui/fx.js';
import { comboMeter, burst, gainHoney, rewardModal } from '../ui/reward.js';
import { rewardsOf, comboNext, finishHoney } from '../core/rewards.js';
import { sfx } from '../ui/sound.js';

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
  const area = h('div', { class: 'card game-card' });
  const meter = comboMeter();
  let combo = 0;
  add(view, backHeader(game.title, `#/unit/${unitId}/practice`), meter.el, area);

  const ctx = {
    root: area, unit, course,
    onCleanup,
    report(ok, info = {}) {
      total++; if (ok) right++;
      const sk = info.skill || 'vocab';
      (skillCount[sk] ||= [0, 0]);
      skillCount[sk][0] += ok ? 1 : 0; skillCount[sk][1] += 1;
      combo = comboNext(combo, ok);
      const r = rewardsOf(store.state);
      if (combo > r.bestCombo) r.bestCombo = combo;
      const from = document.activeElement && area.contains(document.activeElement) ? document.activeElement : area;
      sfx(ok ? 'correct' : 'wrong');
      if (ok) burst(from);
      meter.update(combo, ok, from);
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
      const bonus = finishHoney(right, total);
      if (bonus) gainHoney(bonus, area);
      commit();
      meter.el.remove();
      const perfect = total >= 3 && right === total;
      rewardModal({
        title: perfect ? 'Hoàn hảo!' : score >= 0.8 ? 'Giỏi quá!' : score >= 0.5 ? 'Làm tốt lắm!' : 'Cố lên nào!',
        course, mood: score >= 0.8 ? 'celebrate' : 'cheer',
        honey: meter.earned + bonus,
        lines: [`${right}/${total} câu đúng · +${xp} XP`, perfect ? 'Không sai câu nào, thưởng thêm 10 hũ mật!' : `Combo dài nhất từ trước tới giờ: ${rewardsOf(store.state).bestCombo}`],
      });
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
