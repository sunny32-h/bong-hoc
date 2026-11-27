// Bài kiểm tra cuối unit (cũng dùng cho chế độ "Đi nhanh").
import { h, clear, fill, add, shuffleChoices } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { store, courseData, findUnit, commit, studied, addXp, skill, mistake, today, startTimer } from '../store.js';
import { backHeader, feedback, textInput, say, mascotSays, speakButtons } from '../ui/widgets.js';
import { grade } from '../core/grading.js';
import { getLang } from '../lang/index.js';
import { recordTest, PASS_MARK } from '../core/unlock.js';
import { fastTrackCard } from '../core/srs.js';
import { cardId, markIntroduced } from '../core/session.js';
import { confetti } from '../ui/fx.js';
import { rewardModal, gainHoney } from '../ui/reward.js';

// Chấm một câu kiểm tra (hàm thuần, có test)
export function checkItem(lang, item, given) {
  if (item.type === 'type') return grade(lang, given, item.answer).score >= 1;
  return Number(given) === item.answer;
}

export async function testScreen(view, { args, query }) {
  const [unitId] = args;
  const fast = query.get('fast') === '1';
  const course = unitId.split('-')[0];
  await courseData(course);
  const unit = findUnit(course, unitId);
  if (!unit) throw new Error('Không tìm thấy unit.');
  const L = getLang(course);
  startTimer(course);
  const items = unit.test.items;
  let i = 0, right = 0;
  const skills = {};
  const area = h('div', { class: 'card' });
  const bar = h('span', { style: { width: '0%' } });
  add(view, backHeader(fast ? 'Đi nhanh: kiểm tra trước' : 'Kiểm tra cuối unit', `#/unit/${unitId}`),
    h('div', { class: 'progress', style: { marginBottom: '12px' } }, bar), area);

  function show() {
    bar.style.width = `${(i / items.length) * 100}%`;
    if (i >= items.length) return end();
    const it = shuffleChoices(items[i]);
    const fb = h('div');
    const answer = (ok, given, expected) => {
      if (ok) right++;
      (skills[it.skill] ||= [0, 0]);
      skills[it.skill][0] += ok ? 1 : 0; skills[it.skill][1]++;
      if (!ok) mistake({ course, kind: 'test', unit: unitId, prompt: it.q_vi + (it.passage ? ` (${it.passage})` : ''), answer: given, expected });
      add(fb, feedback(ok ? 'right' : 'retry', ok ? 'Đúng!' : `Đáp án: ${expected}`),
        h('button', { class: 'btn primary block', onclick: () => { i++; show(); } }, i + 1 < items.length ? 'Câu tiếp' : 'Xem kết quả', icon('arrowRight')));
    };
    const head = [h('p', { class: 'muted small' }, `Câu ${i + 1}/${items.length}`), h('p', { style: { fontWeight: 800, fontSize: '1.1rem' } }, it.q_vi)];
    if (it.passage) head.push(h('p', { class: 'card soft', lang: course }, it.passage));
    if (it.type === 'listen') head.push(h('div', { class: 'row' }, h('button', { class: 'btn primary pill-shape', onclick: () => say(it.audio, course) }, icon('volume'), 'Nghe'), speakButtons(it.audio, course)));
    if (it.type === 'type') {
      const check = () => {
        if (!t.input.value.trim()) return;
        const r = grade(L, t.input.value, it.answer);
        t.input.disabled = true; btn.disabled = true;
        if (r.note) add(fb, feedback('info', r.note));
        answer(r.score >= 1, t.input.value, it.answer[0]);
      };
      const t = textInput(course, { onEnter: check });
      const btn = h('button', { class: 'btn primary block', onclick: check }, 'Kiểm tra');
      fill(area, ...head, t.el, btn, fb);
      setTimeout(() => t.input.focus(), 50);
    } else {
      const opts = h('div', { class: 'choices' });
      it.options.forEach((o, oi) => add(opts, h('button', { class: 'choice', lang: course, onclick: (e) => {
        for (const b of opts.children) b.disabled = true;
        const ok = checkItem(L, it, oi);
        e.currentTarget.classList.add(ok ? 'right' : 'retry');
        opts.children[it.answer].classList.add('right');
        answer(ok, o, it.options[it.answer]);
      } }, o)));
      fill(area, ...head, opts, fb);
    }
  }

  function end() {
    const score = right / items.length;
    const cs = store.state.courses[course];
    const { passedNow, passed } = recordTest(cs, unitId, score, { fast });
    for (const [k, [r, t]] of Object.entries(skills)) skill(course, k, r, t);
    const u = cs.units[unitId];
    if (passed) u.learned = true;
    // Đi nhanh: từ vựng vào hàng ôn, hẹn sau 4 ngày
    if (fast && passedNow) {
      for (const v of unit.vocab) {
        const cid = cardId(v.id, 'recog');
        if (!store.state.cards[cid]) {
          store.state.cards[cid] = fastTrackCard(cid, today());
          markIntroduced(store.state, course, v.cognate_group, today());
        }
      }
    }
    addXp(course, passedNow ? 50 : 10);
    studied(course);
    commit();
    if (passedNow) {
      gainHoney(20, area);
      rewardModal({ title: 'Qua unit rồi!', course, honey: 20, lines: [`Điểm ${Math.round(score * 100)}% · +50 XP`, 'Unit mới đã mở khóa trên Lộ trình.'] });
    }
    fill(area, 
      mascotSays(course, passed ? 'celebrate' : 'cheer', passed ? 'cheers' : 'comfort'),
      h('h2', { style: { marginTop: '16px' } }, `${Math.round(score * 100)}%`),
      h('p', {}, passed
        ? (passedNow ? 'Qua unit rồi! Unit tiếp theo đã mở.' : 'Mày đã qua unit này từ trước. Điểm cao nhất được giữ lại.')
        : `Cần từ ${Math.round(PASS_MARK * 100)}% để qua. Xem lại phần sai trong Sổ lỗi rồi thử lại nhé.`),
      fast && passedNow ? h('p', { class: 'small muted' }, 'Từ vựng của unit đã vào hàng ôn, hẹn ôn lại sau 4 ngày.') : null,
      fast && !passed ? h('p', { class: 'small muted' }, 'Gợi ý: học đầy đủ unit này trước (bấm "Học đầy đủ").') : null,
      h('div', { class: 'stack' },
        h('a', { class: 'btn primary block', href: passed ? '#/path' : `#/unit/${unitId}` }, passed ? 'Về lộ trình' : 'Ôn lại unit'),
        !passed ? h('a', { class: 'btn secondary block', href: '#/mistakes' }, 'Mở Sổ lỗi') : null));
    bar.style.width = '100%';
  }
  show();
}
