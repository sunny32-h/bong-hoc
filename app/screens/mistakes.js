// Sổ lỗi: gom câu sai tự động, luyện lại cho đến khi đúng.
import { h, clear, fill, add } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { store, commit, studied } from '../store.js';
import { LANGS, getLang } from '../lang/index.js';
import { grade } from '../core/grading.js';
import { textInput, feedback, backHeader, mascotSays } from '../ui/widgets.js';

export async function mistakesScreen(view) {
  const s = store.state;
  const course = s.activeCourse;
  const list = s.mistakes.filter((m) => m.course === course && !m.fixed);
  add(view, backHeader(`Sổ lỗi · ${LANGS[course].name}`, '#/home'));
  const area = h('div');
  add(view, area);
  if (!list.length) {
    add(area, h('div', { class: 'card' }, mascotSays(course, 'happy'), h('p', { style: { marginTop: '12px' } }, 'Sổ lỗi đang trống. Câu nào mày làm sai trong game hay bài kiểm tra sẽ tự vào đây.')));
    return;
  }
  // gộp lỗi trùng
  const seen = new Set();
  const items = list.filter((m) => { const k = m.prompt + '|' + m.expected; if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 15);
  let i = 0, fixedNow = 0;
  function show() {
    if (i >= items.length) {
      if (fixedNow) studied(course);
      commit();
      fill(area, h('div', { class: 'card' }, mascotSays(course, 'celebrate'),
        h('p', { style: { marginTop: '12px' } }, `Đã sửa ${fixedNow}/${items.length} lỗi.`),
        h('a', { class: 'btn primary block', href: '#/home' }, 'Về trang chủ')));
      return;
    }
    const m = items[i];
    const fb = h('div');
    const check = () => {
      const r = grade(getLang(course), t.input.value, m.expected, { ignorePunctuation: true });
      const ok = r.score >= 1;
      t.input.disabled = true; btn.disabled = true;
      if (ok) {
        fixedNow++;
        for (const x of s.mistakes) if (x.course === course && x.prompt === m.prompt && x.expected === m.expected) x.fixed = true;
      }
      add(fb, feedback(ok ? 'right' : 'retry', ok ? 'Sửa xong lỗi này!' : `Đáp án: ${m.expected}. Lỗi này sẽ ở lại sổ để luyện tiếp.`),
        h('button', { class: 'btn primary block', onclick: () => { i++; show(); } }, 'Tiếp', icon('arrowRight')));
    };
    const t = textInput(course, { onEnter: check, placeholder: 'Gõ đáp án đúng…' });
    const btn = h('button', { class: 'btn primary block', onclick: check }, 'Kiểm tra');
    fill(area, h('div', { class: 'card' },
      h('p', { class: 'muted small' }, `Lỗi ${i + 1}/${items.length} · ngày ${m.date}`),
      h('p', { style: { fontWeight: 800 } }, m.prompt),
      m.answer ? h('p', { class: 'small muted' }, 'Lần trước mày trả lời: ', h('s', {}, m.answer)) : null,
      t.el, btn, fb));
    setTimeout(() => t.input.focus(), 50);
  }
  show();
}
