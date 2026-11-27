// Kiểm tra đầu vào: lấy 2 câu từ bài kiểm tra của mỗi unit có nội dung, xem unit nào mày đã nắm.
import { h, fill, add, shuffle, shuffleChoices } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { store, courseData, commit, today } from '../store.js';
import { LANGS, getLang } from '../lang/index.js';
import { backHeader, feedback, textInput, say, mascotSays } from '../ui/widgets.js';
import { checkItem } from './test.js';
import { flatUnits } from '../core/content.js';

export const PER_UNIT = 2;

// Chọn câu cho kiểm tra đầu vào (hàm thuần, có test): ưu tiên câu ngữ pháp và từ vựng.
export function pickPlacementItems(units, perUnit = PER_UNIT) {
  const out = [];
  for (const u of units) {
    const pool = u.test.items.filter((x) => x.skill === 'grammar' || x.skill === 'vocab');
    const chosen = [pool.find((x) => x.skill === 'grammar'), pool.find((x) => x.skill === 'vocab')].filter(Boolean).slice(0, perUnit);
    for (const it of chosen) out.push({ ...it, unit: u.id, unitTitle: u.title });
  }
  return out;
}

// Kết quả: unit nào đúng hết → coi là đã nắm. Unit bắt đầu = unit đầu tiên chưa nắm.
export function placementResult(items, answers, orderedUnitIds) {
  const per = {};
  items.forEach((it, i) => {
    const p = (per[it.unit] ||= { right: 0, total: 0 });
    p.total++;
    if (answers[i]) p.right++;
  });
  const mastered = orderedUnitIds.filter((id) => per[id] && per[id].right === per[id].total);
  const start = orderedUnitIds.find((id) => per[id] && per[id].right < per[id].total) || null;
  return { per, mastered, start };
}

export async function placementScreen(view, { args }) {
  const course = args[0] || store.state.activeCourse;
  store.state.activeCourse = course;
  const L = getLang(course);
  const data = await courseData(course);
  const order = flatUnits(data.course).filter((u) => u.available).map((u) => u.id);
  const units = order.map((id) => data.units.find((u) => u.id === id));
  const items = pickPlacementItems(units);
  const answers = [];
  let i = 0;
  const area = h('div', { class: 'card' });
  const bar = h('span', { style: { width: '0%' } });
  add(view, backHeader(`Kiểm tra đầu vào · ${LANGS[course].name}`, '#/home'));

  fill(area,
    h('p', {}, `${items.length} câu, lấy từ ${units.length} unit đã có nội dung. Không chắc thì cứ chọn "Chưa biết", đừng đoán bừa, để kết quả đúng với trình độ của mày.`),
    h('p', { class: 'small muted' }, 'Kết quả chỉ để gợi ý. Muốn qua unit vẫn phải làm bài kiểm tra unit (có thể dùng "Đi nhanh").'),
    h('button', { class: 'btn primary block', onclick: () => { add(view, h('div', { class: 'progress', style: { marginBottom: '12px' } }, bar)); view.append(area); show(); } }, 'Bắt đầu'));
  add(view, area);

  function show() {
    bar.style.width = `${(i / items.length) * 100}%`;
    if (i >= items.length) return end();
    const it = shuffleChoices(items[i]);
    const next = (ok) => { answers[i] = ok; i++; show(); };
    const head = [h('p', { class: 'muted small' }, `Câu ${i + 1}/${items.length}`), h('p', { style: { fontWeight: 800, fontSize: '1.1rem' } }, it.q_vi)];
    if (it.passage) head.push(h('p', { class: 'card soft', lang: course }, it.passage));
    if (it.type === 'listen') head.push(h('button', { class: 'btn secondary pill-shape', onclick: () => say(it.audio, course) }, icon('volume'), 'Nghe'));
    const skip = h('button', { class: 'btn ghost block', onclick: () => next(false) }, 'Chưa biết');
    if (it.type === 'type') {
      const go = () => next(checkItem(L, it, t.input.value));
      const t = textInput(course, { onEnter: go });
      fill(area, ...head, t.el, h('button', { class: 'btn primary block', onclick: go }, 'Tiếp'), skip);
      setTimeout(() => t.input.focus(), 50);
    } else {
      const opts = h('div', { class: 'choices' });
      it.options.forEach((o, oi) => add(opts, h('button', { class: 'choice', lang: course, onclick: () => next(checkItem(L, it, oi)) }, o)));
      fill(area, ...head, opts, skip);
    }
  }

  function end() {
    bar.style.width = '100%';
    const r = placementResult(items, answers, order);
    const cs = store.state.courses[course];
    cs.placement = { date: today(), mastered: r.mastered, start: r.start };
    commit();
    const startMeta = flatUnits(data.course).find((u) => u.id === r.start);
    const fastOn = (store.state.settings.fastTrack[course] || []).length > 0;
    fill(area,
      mascotSays(course, 'celebrate'),
      h('h2', { style: { marginTop: '16px' } }, `Đã nắm ${r.mastered.length}/${order.length} unit`),
      startMeta ? h('p', {}, 'Nên bắt đầu học kỹ từ: ', h('b', { lang: course }, `${startMeta.level} · ${startMeta.title}`), ` (${startMeta.title_vi})`)
                : h('p', {}, 'Mày làm đúng hết các unit hiện có. Thử bài thi cuối cấp nhé!'),
      r.mastered.length ? h('p', { class: 'small muted' },
        fastOn ? 'Các unit đã nắm được đánh dấu "Gợi ý: Đi nhanh" trên Lộ trình. Vào unit, chọn "Kiểm tra trước" để qua nhanh.'
               : 'Các unit đã nắm được đánh dấu trên Lộ trình. Muốn qua nhanh, bật "Đi nhanh" cho khóa này trong Cài đặt.') : null,
      h('div', { class: 'stack' }, h('a', { class: 'btn primary block', href: '#/path' }, 'Mở Lộ trình')));
  }
}
