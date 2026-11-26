// Lịch học cá nhân: mục tiêu tuần, ngày đã học, giờ nhắc, xuất .ics.
import { h, clear, add } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { store, today, commit } from '../store.js';
import { LANGS } from '../lang/index.js';
import { addDays, startOfWeek, weekdayMon0, parseDay, toDay } from '../core/dates.js';
import { buildIcs } from '../core/ics.js';
import { toast } from '../ui/fx.js';

const DOW = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

export function weekStats(state, course, todayStr) {
  const start = startOfWeek(todayStr);
  let days = 0, minutes = 0;
  for (let i = 0; i < 7; i++) {
    const v = state.studyDays[addDays(start, i)]?.[course] || 0;
    if (v > 0) days++;
    minutes += v;
  }
  return { days, minutes: Math.round(minutes) };
}

export async function calendarScreen(view) {
  const s = store.state;
  const t = today();
  let month = parseDay(t); month.setDate(1);
  add(view, h('h1', {}, 'Lịch học'));

  // Mục tiêu tuần
  const goals = h('div', { class: 'card' }, h('h2', {}, 'Mục tiêu tuần này'));
  for (const c of Object.keys(LANGS)) {
    const g = s.calendar.goals[c];
    const ws = weekStats(s, c, t);
    const dIn = h('input', { class: 'input', type: 'number', min: 1, max: 7, value: g.days, 'aria-label': `Số ngày mỗi tuần cho ${LANGS[c].name}`,
      onchange: (e) => { g.days = Math.min(7, Math.max(1, Number(e.target.value) || 1)); commit(); } });
    const mIn = h('input', { class: 'input', type: 'number', min: 10, max: 2000, step: 10, value: g.minutes, 'aria-label': `Số phút mỗi tuần cho ${LANGS[c].name}`,
      onchange: (e) => { g.minutes = Math.max(10, Number(e.target.value) || 60); commit(); } });
    add(goals, h('div', { style: { margin: '12px 0' } },
      h('div', { class: 'row between' }, h('b', {}, h('span', { class: `pill ${c}` }, LANGS[c].label), ' ', LANGS[c].name),
        h('span', { class: 'small muted' }, `${ws.days}/${g.days} ngày · ${ws.minutes}/${g.minutes} phút`)),
      h('div', { class: 'progress', style: { margin: '6px 0' } }, h('span', { style: { width: `${Math.min(100, (ws.minutes / g.minutes) * 100)}%` } })),
      h('div', { class: 'grid2' }, h('label', { class: 'field' }, h('span', { class: 'small' }, 'Ngày/tuần'), dIn),
        h('label', { class: 'field' }, h('span', { class: 'small' }, 'Phút/tuần'), mIn))));
  }
  add(view, goals);

  // Lịch tháng
  const cal = h('div', { class: 'card' });
  const drawMonth = () => {
    clear(cal);
    const title = month.toLocaleDateString('vi-VN', { month: 'long', year: 'numeric' });
    add(cal, h('div', { class: 'row between' },
      h('button', { class: 'icon-btn', 'aria-label': 'Tháng trước', onclick: () => { month.setMonth(month.getMonth() - 1); drawMonth(); } }, icon('arrowLeft')),
      h('h2', { style: { margin: 0, textTransform: 'capitalize' } }, title),
      h('button', { class: 'icon-btn', 'aria-label': 'Tháng sau', onclick: () => { month.setMonth(month.getMonth() + 1); drawMonth(); } }, icon('arrowRight'))));
    const grid = h('div', { class: 'month', role: 'grid', style: { marginTop: '12px' } });
    DOW.forEach((d) => add(grid, h('div', { class: 'dow' }, d)));
    const first = toDay(month);
    for (let i = 0; i < weekdayMon0(first); i++) add(grid, h('div', { class: 'day empty' }));
    const daysIn = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    for (let d = 1; d <= daysIn; d++) {
      const ds = addDays(first, d - 1);
      const v = s.studyDays[ds] || {};
      const learned = Object.keys(LANGS).filter((c) => v[c] > 0);
      add(grid, h('div', { class: `day${ds === t ? ' today' : ''}`, role: 'gridcell',
        'aria-label': `Ngày ${d}${learned.length ? ', đã học ' + learned.map((c) => LANGS[c].name).join(' và ') : ''}` },
        String(d), h('span', { class: 'dots' }, learned.map((c) => h('i', { class: c })))));
    }
    add(cal, grid, h('p', { class: 'small muted', style: { marginTop: '8px' } },
      h('span', { class: 'pill de' }, 'DE'), ' chấm tím · ', h('span', { class: 'pill en' }, 'EN'), ' chấm xanh'));
  };
  drawMonth();
  add(view, cal);

  // Nhắc giờ và xuất .ics
  const timeIn = h('input', { class: 'input', type: 'time', value: s.settings.reminderTime, 'aria-label': 'Giờ học mỗi ngày',
    onchange: (e) => { s.settings.reminderTime = e.target.value || '19:30'; commit(); toast('Đã lưu giờ nhắc.'); } });
  const chosen = new Set([0, 1, 2, 3, 4, 5]);
  const dayBtns = h('div', { class: 'seg-ctrl' }, DOW.map((d, i) => h('button', { 'aria-pressed': String(chosen.has(i)), onclick: (e) => {
    chosen.has(i) ? chosen.delete(i) : chosen.add(i);
    e.currentTarget.setAttribute('aria-pressed', String(chosen.has(i)));
  } }, d)));
  add(view, h('div', { class: 'card' },
    h('h2', {}, 'Giờ học'),
    h('p', { class: 'small muted' }, 'Mở app sau giờ này mà chưa học, trang chủ sẽ nhắc nhẹ. App không gửi thông báo đẩy.'),
    h('label', { class: 'field' }, h('span', { class: 'lbl' }, 'Giờ học mỗi ngày'), timeIn),
    h('div', { class: 'field' }, h('span', { class: 'lbl' }, 'Ngày đưa vào lịch điện thoại'), dayBtns),
    h('button', { class: 'btn secondary block', onclick: () => {
      if (!chosen.size) return toast('Chọn ít nhất một ngày.');
      const m = s.settings.minutes;
      const ics = buildIcs([{ title: 'Học tiếng Đức và tiếng Anh', description: `Đức ${m.de} phút, nghỉ ${s.settings.breakMinutes} phút, Anh ${m.en} phút.`,
        weekdays: [...chosen].sort(), time: s.settings.reminderTime, minutes: m.de + m.en + s.settings.breakMinutes, startDay: t }]);
      const a = h('a', { href: URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })), download: 'lich-hoc.ics' });
      document.body.append(a); a.click(); a.remove();
      toast('Đã tạo file lich-hoc.ics. Mở file để thêm vào lịch.');
    } }, icon('download'), 'Xuất lịch (.ics)')));
}
