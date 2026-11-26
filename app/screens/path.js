// Lộ trình: bản đồ unit dạng đường đi của khóa đang chọn.
import { h, add } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { store, courseData } from '../store.js';
import { flatUnits } from '../core/content.js';
import { unitStatuses } from '../core/unlock.js';
import { LANGS } from '../lang/index.js';
import { toast } from '../ui/fx.js';

const STATUS_VI = { done: 'đã xong', open: 'đang mở', locked: 'đang khóa', soon: 'sắp có nội dung' };

export async function pathScreen(view) {
  const course = store.state.activeCourse;
  const L = LANGS[course];
  const data = await courseData(course);
  const units = flatUnits(data.course);
  const st = unitStatuses(units, store.state.courses[course]);
  add(view, h('h1', {}, `Lộ trình ${L.name}`),
    h('p', { class: 'muted small' }, 'Qua mỗi unit khi đạt từ 80% ở bài kiểm tra. Unit "sắp có" sẽ được viết ở các giai đoạn sau.'));
  const path = h('div', { class: 'path' });
  for (const lv of data.course.levels) {
    add(path, h('div', { class: 'level-head' }, h('span', { class: `pill ${course}` }, lv.id), h('b', {}, lv.title_vi)));
    for (const u of units.filter((x) => x.level === lv.id)) {
      const s = st.get(u.id);
      const dot = h('span', { class: 'dot' }, s === 'done' ? icon('check') : s === 'locked' ? icon('lock') : String(u.order));
      const label = h('span', { class: 'label' }, h('b', { lang: course }, u.title), h('span', { class: 'small muted' }, `${u.title_vi} · ${u.grammar_vi}`));
      const indent = `${[0, 16, 30, 16][u.order % 4]}%`;
      const attrs = { class: `node ${s}`, 'aria-label': `${u.title}, ${STATUS_VI[s]}` };
      if (s === 'open' || s === 'done') add(path, h('a', { ...attrs, href: `#/unit/${u.id}`, style: { marginLeft: indent } }, dot, label));
      else add(path, h('button', { ...attrs, style: { marginLeft: indent, background: 'none', border: 0, textAlign: 'left', width: `calc(100% - ${indent})`, cursor: 'pointer' },
        onclick: () => toast(s === 'soon' ? 'Unit này sẽ có ở giai đoạn sau.' : 'Qua unit trước (≥ 80%) để mở unit này.') }, dot, label));
    }
  }
  add(view, path);
}
