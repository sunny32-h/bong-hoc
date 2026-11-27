// Lộ trình: bản đồ unit dạng đường đi của khóa đang chọn.
import { h, add } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { store, courseData } from '../store.js';
import { flatUnits } from '../core/content.js';
import { unitStatuses } from '../core/unlock.js';
import { LANGS } from '../lang/index.js';
import { toast } from '../ui/fx.js';
import { mascotEl } from '../ui/mascot.js';

const STATUS_VI = { done: 'đã xong', open: 'đang mở', locked: 'đang khóa', soon: 'sắp có nội dung' };

export async function pathScreen(view) {
  const course = store.state.activeCourse;
  const L = LANGS[course];
  const data = await courseData(course);
  const units = flatUnits(data.course);
  const st = unitStatuses(units, store.state.courses[course]);
  add(view, h('h1', {}, `Lộ trình ${L.name}`),
    h('a', { class: 'btn ghost', href: `#/placement/${course}`, style: { paddingLeft: 0 } }, icon('target'), store.state.courses[course].placement ? 'Làm lại kiểm tra đầu vào' : 'Kiểm tra đầu vào'),
    h('p', { class: 'muted small' }, 'Qua mỗi unit khi đạt từ 80% ở bài kiểm tra. Unit "sắp có" sẽ được viết ở các giai đoạn sau.'));
  const path = h('div', { class: 'path' });
  for (const lv of data.course.levels) {
    add(path, h('div', { class: 'level-head' }, h('span', { class: `pill ${course}` }, lv.id), h('b', {}, lv.title_vi), h('span', { class: 'level-flags', 'aria-hidden': 'true' })));
    for (const u of units.filter((x) => x.level === lv.id)) {
      const s = st.get(u.id);
      const dot = h('span', { class: 'dot' }, s === 'done' ? icon('check') : s === 'locked' ? icon('lock') : String(u.order));
      const suggestFast = s === 'open' || s === 'locked' ? (store.state.courses[course].placement?.mastered || []).includes(u.id) : false;
      const label = h('span', { class: 'label' }, h('b', { lang: course }, u.title), h('span', { class: 'small muted' }, `${u.title_vi} · ${u.grammar_vi}`),
        suggestFast ? h('span', { class: 'pill', style: { marginTop: '4px' } }, icon('zap'), 'Gợi ý: Đi nhanh') : null);
      const indent = `${[0, 16, 30, 16][u.order % 4]}%`;
      const attrs = { class: `node ${s}`, 'aria-label': `${u.title}, ${STATUS_VI[s]}` };
      // Đồ trang trí nhỏ dọc đường (chỉ để nhìn), đặt ở phía trống của đường đi
      if (u.order % 3 === 1) add(path, h('div', { class: `path-deco pd${(u.order + lv.id.charCodeAt(0)) % 6} ${u.order % 4 === 1 ? 'right' : 'left'}`, 'aria-hidden': 'true' }));
      if (s === 'open') add(path, h('div', { class: 'here', style: { marginLeft: indent }, 'aria-hidden': 'true' }, mascotEl({ mood: 'cheer', course }), h('span', { class: 'here-bubble' }, 'Học tiếp ở đây!')));
      if (s === 'open' || s === 'done') add(path, h('a', { ...attrs, href: `#/unit/${u.id}`, style: { marginLeft: indent } }, dot, label));
      else add(path, h('button', { ...attrs, style: { marginLeft: indent, background: 'none', border: 0, textAlign: 'left', width: `calc(100% - ${indent})`, cursor: 'pointer' },
        onclick: () => toast(s === 'soon' ? 'Unit này sẽ có ở giai đoạn sau.' : 'Qua unit trước (≥ 80%) để mở unit này.') }, dot, label));
    }
    if (lv.levelTest) {
      const lvs = store.state.courses[course].levels?.[lv.id];
      add(path, h('a', { class: 'card soft', href: `#/leveltest/${course}/${lv.id}`, style: { display: 'flex', gap: '12px', alignItems: 'center', textDecoration: 'none', color: 'inherit', marginTop: '12px' } },
        icon(lvs?.passed ? 'star' : 'target'),
        h('span', {}, h('b', {}, `Thi thử cuối cấp ${lv.id}`), h('br'),
          h('span', { class: 'small muted' }, lvs ? `Điểm cao nhất ${Math.round(lvs.best * 100)}%${lvs.passed ? ' · đã đạt' : ''}` : 'Nghe · Đọc · Viết · Nói'))));
    }
  }
  add(view, path);
}
