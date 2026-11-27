// Trang chủ: hero, hai thẻ khóa học, nhiệm vụ hôm nay.
import { h, add } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { mascotEl } from '../ui/mascot.js';
import { store, today, courseData } from '../store.js';
import { LANGS } from '../lang/index.js';
import { todayBlocks, neglected } from '../core/plan.js';
import { dueCards, pickNewCards } from '../core/session.js';
import { learnedItems, flatUnits } from '../core/content.js';
import { unitStatuses } from '../core/unlock.js';
import { currentStreak, currentCourseStreak, daysSince } from '../core/streak.js';
import { gamesFor, GAMES } from '../games/index.js';
import { bridgeUnlocked, travelUnlocked, ieltsUnlocked } from '../core/extras.js';
import { rewardsOf, giftStatus } from '../core/rewards.js';
import { honeySvg, openGift } from '../ui/reward.js';

function greeting() {
  const hr = new Date().getHours();
  return hr < 11 ? 'Chào buổi sáng' : hr < 18 ? 'Chào buổi chiều' : 'Chào buổi tối';
}

export async function courseSummary(course) {
  const s = store.state;
  const t = today();
  const data = await courseData(course);
  const units = flatUnits(data.course);
  const st = unitStatuses(units, s.courses[course]);
  const nextUnit = units.find((u) => st.get(u.id) === 'open');
  const due = dueCards(s, course, t).length;
  // Tính thử số thẻ mới (không ghi vào state)
  const copy = { ...s, newToday: JSON.parse(JSON.stringify(s.newToday)) };
  const fresh = pickNewCards(copy, course, learnedItems(data.units, s.courses[course]), t).fresh.length;
  const done = units.filter((u) => st.get(u.id) === 'done').length;
  return { data, units, st, nextUnit, due, fresh, done, total: units.length };
}

export async function homeScreen(view) {
  const s = store.state;
  const t = today();
  const studiedToday = Object.keys(s.studyDays[t] || {});
  const anyRecent = Object.values(s.courses).some((c) => (daysSince(c, t) ?? 0) < 3);
  const sleepy = !anyRecent && Object.values(s.courses).some((c) => c.lastStudied);
  const active = s.activeCourse;

  // Hero
  add(view, h('section', { class: 'hero' },
    h('div', { class: 'hero-text' },
      h('p', { class: 'muted small', style: { margin: 0 } }, greeting()),
      h('h1', {}, sleepy ? 'Bông nhớ mày lắm!' : 'Hôm nay học gì nhỉ?'),
      h('p', { class: 'small', style: { margin: 0 } }, 'Tiếng Đức và tiếng Anh, mỗi ngày một chút.'),
      h('div', { class: 'row', style: { marginTop: '10px', flexWrap: 'wrap', gap: '6px' } },
        h('span', { class: 'pill' }, icon('flame'), `${currentStreak(s.streak, t)} ngày liền`),
        s.streak.freezes ? h('span', { class: 'pill' }, icon('snow'), `${s.streak.freezes} đóng băng`) : null,
        h('a', { class: 'pill honey-pill', href: '#/shop' }, honeySvg(16), `${rewardsOf(s).honey} hũ mật`))),
    h('div', { class: 'hero-bear' }, mascotEl({ mood: sleepy ? 'sleepy' : 'happy', course: active, bounce: !sleepy }))));

  // Quà mỗi ngày
  const gift = giftStatus(rewardsOf(s), t);
  if (gift.ready) {
    const gcard = h('button', { class: 'card gift-card ready row', style: { width: '100%', gap: '12px', textAlign: 'left' }, onclick: () => { openGift(active); gcard.remove(); } },
      h('span', { class: 'gift-box', 'aria-hidden': 'true' }, icon('gift')),
      h('div', {}, h('b', {}, 'Bông có quà cho mày!'), h('div', { class: 'small muted' }, `Bấm để mở: ${gift.amount} hũ mật ong${gift.streak > 1 ? ` · ${gift.streak} ngày liền` : ''}`)));
    add(view, gcard);
  }

  // Nhắc giờ học (chỉ trong app)
  const [rh, rm] = (s.settings.reminderTime || '19:30').split(':').map(Number);
  const now = new Date();
  if (!studiedToday.length && (now.getHours() > rh || (now.getHours() === rh && now.getMinutes() >= rm))) {
    add(view, h('div', { class: 'banner', role: 'status' }, icon('bell'), h('div', {}, `Đến giờ học rồi (${s.settings.reminderTime}). Chỉ 10 phút thôi cũng được nhé.`)));
  }
  // Gợi ý khi bỏ bê một khóa
  for (const n of neglected(s, t)) {
    add(view, h('div', { class: 'banner' }, icon('heart'),
      h('div', {}, `Hôm nay ôn nhẹ ${LANGS[n.course].name.toLowerCase()} nhé, ${n.days} ngày rồi chưa gặp.`)));
  }

  // Gợi ý kiểm tra đầu vào (tiếng Anh: mày đã có nền)
  if (!s.courses.en.placement) {
    add(view, h('a', { class: 'banner', href: '#/placement/en', style: { textDecoration: 'none', color: 'inherit' } }, icon('target'),
      h('div', {}, h('b', {}, 'Kiểm tra đầu vào tiếng Anh (khoảng 5 phút)'), h('div', { class: 'small' }, 'Biết unit nào mày đã nắm để đi nhanh, không học lại cái đã biết.'))));
  }

  // Nhiệm vụ hôm nay
  const blocks = todayBlocks(s.settings, t, Object.keys(LANGS));
  add(view, h('h2', { style: { marginTop: '8px' } }, 'Nhiệm vụ hôm nay'));
  for (const b of blocks) {
    const L = LANGS[b.course];
    const sum = await courseSummary(b.course);
    const isDone = studiedToday.includes(b.course);
    const game = sum.nextUnit ? gamesFor(L).find((g) => g !== 'boss' && !s.courses[b.course].units[sum.nextUnit.id]?.games?.[g]) : null;
    const card = h('section', { class: `card ${b.course}`, 'aria-label': `Khóa ${L.name}` },
      h('div', { class: 'row between' },
        h('div', {}, h('span', { class: `pill ${b.course}` }, L.label), ' ', h('b', {}, L.name)),
        h('span', { class: 'muted small' }, b.role === 'maintain' ? `${b.minutes} phút ôn` : `${b.minutes} phút`)),
      h('div', { class: 'progress', style: { margin: '12px 0' }, role: 'progressbar', 'aria-label': `Tiến độ ${L.name}`, 'aria-valuenow': sum.done, 'aria-valuemax': sum.total },
        h('span', { style: { width: `${Math.max(3, (sum.done / sum.total) * 100)}%` } })),
      h('ul', { class: 'list-plain small' },
        h('li', {}, icon('cards'), ` Ôn đến hạn: `, h('b', {}, sum.due), ` thẻ · thẻ mới: `, h('b', {}, sum.fresh)),
        b.role === 'main' && sum.nextUnit ? h('li', {}, icon('book'), ' Bài mới: ', h('b', { lang: b.course }, sum.nextUnit.title), ` (${sum.nextUnit.title_vi})`) : null,
        b.role === 'main' && game ? h('li', {}, icon('gamepad'), ' Game: ', GAMES[game].title) : null,
        h('li', {}, icon('flame'), ` Chuỗi riêng: ${currentCourseStreak(s.courses[b.course], t)} ngày`)),
      h('div', { class: 'row', style: { marginTop: '12px', flexWrap: 'wrap' } },
        h('a', { class: 'btn primary', href: `#/review?c=${b.course}`, onclick: () => (s.activeCourse = b.course) }, icon('cards'), 'Ôn thẻ'),
        h('a', { class: 'btn secondary', href: `#/review?c=${b.course}&mode=game`, onclick: () => (s.activeCourse = b.course) }, icon('gamepad'), 'Ôn kiểu game'),
        b.role === 'main' && sum.nextUnit ? h('a', { class: 'btn secondary', href: `#/unit/${sum.nextUnit.id}` }, 'Vào bài') : null,
        isDone ? h('span', { class: 'pill' }, icon('check'), 'Đã học hôm nay') : null));
    add(view, card);
  }

  // Nghỉ giữa hai khối
  if (s.settings.mode === 'parallel' && studiedToday.length === 1) {
    const other = Object.keys(LANGS).find((c) => !studiedToday.includes(c));
    add(view, h('div', { class: 'card soft' }, h('div', { class: 'row' }, icon('coffee'),
      h('div', {}, h('b', {}, `Xong một khối rồi! Nghỉ ${s.settings.breakMinutes} phút`), h('div', { class: 'small muted' }, `rồi sang ${LANGS[other].name.toLowerCase()} nhé. Uống nước, vươn vai.`)))));
  }

  // Mô-đun mở rộng (giai đoạn 4)
  const enUnits = flatUnits((await courseData('en')).course);
  const extras = [
    ['bridge', 'sparkle', 'Cầu nối Anh–Đức', 'Từ đồng gốc, từ dễ nhầm, so sánh câu', bridgeUnlocked(s, enUnits), 'Mở khi qua A1 tiếng Anh + 1 unit tiếng Đức'],
    ['travel', 'coffee', 'Tiếng Anh du lịch', '8 tình huống cho hướng dẫn viên', travelUnlocked(s, enUnits), s.settings.travel === false ? 'Đang tắt trong Cài đặt' : 'Mở khi qua A1 tiếng Anh'],
    ['ielts', 'target', 'Làm quen đề IELTS', 'Cấu trúc đề, Speaking, Reading, Writing', ieltsUnlocked(s, enUnits), s.settings.ielts === false ? 'Đang tắt trong Cài đặt' : 'Mở khi qua Unit 5 của B1 tiếng Anh'],
  ];
  add(view, h('h2', { style: { marginTop: '8px' } }, 'Mở rộng'));
  for (const [id, ic, t, d, open, why] of extras) {
    add(view, h('a', { class: `card soft row ${open ? '' : 'locked'}`, href: `#/${id}`, style: { textDecoration: 'none', color: 'inherit', gap: '12px' } },
      icon(open ? ic : 'lock'), h('div', {}, h('b', {}, t), h('div', { class: 'small muted' }, open ? d : why))));
  }

  add(view, h('a', { class: 'btn ghost block', href: '#/review?busy=1' }, icon('zap'), 'Hôm nay bận: 5 phút mỗi khóa, vẫn giữ chuỗi'));
  add(view, h('a', { class: 'btn ghost block', href: `#/weak/${active}` }, icon('target'), 'Luyện điểm yếu'));
  add(view, h('a', { class: 'btn ghost block', href: '#/shop' }, icon('bag'), 'Tiệm của Bông (đổi mật lấy đồ xinh)'));
  add(view, h('a', { class: 'btn ghost block', href: '#/mistakes' }, icon('retry'), `Sổ lỗi (${s.mistakes.filter((m) => !m.fixed && m.course === active).length})`));
}
