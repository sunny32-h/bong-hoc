// Dashboard tiến độ: vòng tiến độ từng khóa, chuỗi ngày, từ đã vững, tỉ lệ nhớ, kỹ năng, thời gian tuần.
import { h, add } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { store, today } from '../store.js';
import { LANGS } from '../lang/index.js';
import { courseSummary } from './home.js';
import { currentStreak, currentCourseStreak } from '../core/streak.js';
import { isMastered } from '../core/srs.js';
import { courseOfId } from '../core/state.js';
import { addDays, startOfWeek, diffDays } from '../core/dates.js';
import { badges } from '../core/badges.js';

const SKILLS = [['vocab', 'Từ vựng'], ['grammar', 'Ngữ pháp'], ['listening', 'Nghe'], ['reading', 'Đọc']];

function ring(pct, label, color) {
  const r = 50, c = 2 * Math.PI * r;
  const svg = `<svg class="ring" viewBox="0 0 120 120" role="img" aria-label="${label}: ${Math.round(pct * 100)}%">
    <circle class="track" cx="60" cy="60" r="${r}"/>
    <circle class="val" cx="60" cy="60" r="${r}" stroke="${color}" stroke-dasharray="${c}" stroke-dashoffset="${c}" data-off="${c * (1 - pct)}"/>
    <text x="60" y="66" text-anchor="middle" font-size="22">${Math.round(pct * 100)}%</text></svg>`;
  const d = h('div', { html: svg });
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const v = d.querySelector('.val');
    v.style.strokeDashoffset = v.dataset.off;
  }));
  return d;
}

// Tỉ lệ nhớ: lượt ôn 30 ngày gần nhất được chấm Nhớ/Dễ
export function retention(state, course, todayStr, days = 30) {
  const from = addDays(todayStr, -days);
  let ok = 0, n = 0;
  for (const [cid, at, g] of state.reviewLog) {
    if (courseOfId(cid) !== course || at.slice(0, 10) < from) continue;
    n++; if (g >= 2) ok++;
  }
  return n ? ok / n : null;
}

export async function progressScreen(view) {
  const s = store.state;
  const t = today();
  add(view, h('h1', {}, 'Tiến độ'));

  add(view, h('div', { class: 'card' }, h('div', { class: 'grid2' },
    h('div', { class: 'stat' }, icon('flame'), h('b', {}, currentStreak(s.streak, t)), h('span', { class: 'small muted' }, 'ngày liền (chung)')),
    h('div', { class: 'stat' }, icon('snow'), h('b', {}, s.streak.freezes), h('span', { class: 'small muted' }, 'lần đóng băng còn lại'))),
    h('p', { class: 'small muted', style: { margin: '8px 0 0', textAlign: 'center' } }, `Kỷ lục: ${s.streak.best || 0} ngày. Học 7 ngày liền được thêm 1 lần đóng băng (giữ tối đa 2).`)));

  for (const c of Object.keys(LANGS)) {
    const L = LANGS[c];
    const sum = await courseSummary(c);
    const cards = Object.values(s.cards).filter((x) => courseOfId(x.id) === c);
    const mastered = new Set(cards.filter(isMastered).map((x) => x.id.split(':')[0])).size;
    const ret = retention(s, c, t);
    const cs = s.courses[c];
    add(view, h('section', { class: `card ${c}`, 'aria-label': `Tiến độ ${L.name}` },
      h('div', { class: 'row between' }, h('h2', { style: { margin: 0 } }, L.name), h('span', { class: `pill ${c}` }, L.label)),
      h('div', { class: 'row', style: { gap: '16px', marginTop: '8px' } },
        ring(sum.done / sum.total, `Số unit đã qua của ${L.name}`, c === 'de' ? 'var(--course-de)' : 'var(--course-en)'),
        h('ul', { class: 'list-plain small' },
          h('li', {}, h('b', {}, `${sum.done}/${sum.total}`), ' unit đã qua'),
          h('li', {}, h('b', {}, mastered), ' từ nhớ vững (ôn cách ≥ 21 ngày)'),
          h('li', {}, h('b', {}, ret === null ? '—' : `${Math.round(ret * 100)}%`), ' tỉ lệ nhớ (30 ngày)'),
          h('li', {}, h('b', {}, currentCourseStreak(cs, t)), ' ngày liền'),
          h('li', {}, h('b', {}, cs.xp), ' XP'))),
      h('h3', { style: { marginTop: '12px' } }, 'Độ chính xác theo kỹ năng'),
      SKILLS.map(([k, label]) => {
        const sk = cs.skills[k];
        const p = sk?.total ? sk.right / sk.total : null;
        return h('div', { class: 'skill-row' }, h('span', {}, label),
          h('div', { class: 'progress' }, h('span', { style: { width: `${(p || 0) * 100}%` } })),
          h('span', { class: 'small' }, p === null ? '—' : `${Math.round(p * 100)}%`));
      }),
      h('a', { class: 'btn secondary block', style: { marginTop: '10px' }, href: `#/review?c=${c}` }, icon('cards'), `Ôn hôm nay: ${sum.due + sum.fresh} thẻ`)));
  }

  // Huy hiệu
  const bs = badges(s);
  add(view, h('div', { class: 'card' },
    h('h2', {}, `Huy hiệu (${bs.filter((b) => b.got).length}/${bs.length})`),
    h('div', { class: 'badges' }, bs.map((b) => h('div', { class: `badge ${b.got ? 'got' : ''}`, 'aria-label': `${b.title}: ${b.got ? 'đã có' : 'chưa có'}. ${b.desc}` },
      h('span', { class: 'badge-ic' }, icon(b.got ? b.icon : 'lock')), h('b', { class: 'small' }, b.title), h('span', { class: 'small muted' }, b.desc))))));

  // Thời gian học tuần này
  const start = startOfWeek(t);
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  const max = Math.max(30, ...days.map((d) => (s.studyDays[d]?.de || 0) + (s.studyDays[d]?.en || 0)));
  const total = { de: 0, en: 0 };
  const bars = h('div', { class: 'bars', role: 'img', 'aria-label': 'Số phút học mỗi ngày trong tuần' });
  for (const d of days) {
    const v = s.studyDays[d] || {};
    total.de += v.de || 0; total.en += v.en || 0;
    bars.append(h('div', { class: 'col' },
      h('div', { class: 'seg de', style: { height: `${((v.de || 0) / max) * 100}%` }, title: `Đức ${Math.round(v.de || 0)} phút` }),
      h('div', { class: 'seg en', style: { height: `${((v.en || 0) / max) * 100}%` }, title: `Anh ${Math.round(v.en || 0)} phút` })));
  }
  add(view, h('div', { class: 'card' },
    h('h2', {}, 'Thời gian tuần này'),
    bars,
    h('div', { class: 'bars-labels' }, ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((x, i) => h('span', { style: diffDays(days[i], t) === 0 ? { fontWeight: 800 } : {} }, x))),
    h('p', { class: 'small', style: { marginTop: '10px' } },
      h('span', { class: 'pill de' }, 'DE'), ` ${Math.round(total.de)} phút   `,
      h('span', { class: 'pill en' }, 'EN'), ` ${Math.round(total.en)} phút`)));
}
