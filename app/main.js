// Điểm khởi động app: dựng khung (thanh trên, thanh dưới), chuyển màn hình theo đường dẫn #/...
import { h, clear, fill, add } from './ui/dom.js';
import { icon } from './ui/icons.js';
import { store, initStore, setActiveCourse, onChange, stopTimer } from './store.js';
import { loadVoices } from './core/tts.js';
import { LANGS } from './lang/index.js';

import { homeScreen } from './screens/home.js';
import { pathScreen } from './screens/path.js';
import { unitScreen } from './screens/unit.js';
import { gameScreen } from './screens/game.js';
import { testScreen } from './screens/test.js';
import { reviewScreen } from './screens/review.js';
import { progressScreen } from './screens/progress.js';
import { calendarScreen } from './screens/calendar.js';
import { settingsScreen } from './screens/settings.js';
import { mistakesScreen } from './screens/mistakes.js';
import { placementScreen } from './screens/placement.js';
import { leveltestScreen } from './screens/leveltest.js';
import { bridgeScreen } from './screens/bridge.js';
import { travelScreen } from './screens/travel.js';
import { ieltsScreen } from './screens/ielts.js';
import { weakScreen } from './screens/weak.js';
import { shopScreen } from './screens/shop.js';
import { honeyHud, applyLook } from './ui/reward.js';
import { sfx } from './ui/sound.js';

const TABS = [
  { id: 'home', label: 'Hôm nay', icon: 'home' },
  { id: 'path', label: 'Lộ trình', icon: 'map' },
  { id: 'review', label: 'Ôn thẻ', icon: 'cards' },
  { id: 'progress', label: 'Tiến độ', icon: 'chart' },
  { id: 'calendar', label: 'Lịch', icon: 'calendar' },
];

const ROUTES = {
  home: homeScreen, path: pathScreen, unit: unitScreen, game: gameScreen, test: testScreen,
  review: reviewScreen, progress: progressScreen, calendar: calendarScreen, settings: settingsScreen, mistakes: mistakesScreen,
  placement: placementScreen, leveltest: leveltestScreen, weak: weakScreen,
  bridge: bridgeScreen, travel: travelScreen, ielts: ieltsScreen, shop: shopScreen,
};

let main, tabbar, switcher, cleanup = [];

function parseHash() {
  const raw = location.hash.replace(/^#\/?/, '') || 'home';
  const [path, query = ''] = raw.split('?');
  const parts = path.split('/').filter(Boolean);
  return { name: parts[0] || 'home', args: parts.slice(1).map(decodeURIComponent), query: new URLSearchParams(query) };
}

function applyTheme() {
  const t = store.state.settings.theme;
  const dark = t === 'dark' || (t === 'system' && window.matchMedia?.('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#1E1A2E' : '#FFF9F0');
}

function renderSwitcher() {
  clear(switcher);
  for (const [id, l] of Object.entries(LANGS)) {
    switcher.append(h('button', {
      'data-course': id, 'aria-pressed': String(store.state.activeCourse === id),
      'aria-label': `Chuyển sang khóa ${l.name}`,
      onclick: () => { if (store.state.activeCourse !== id) { setActiveCourse(id); route(); } },
    }, l.label));
  }
}

function renderTabs(active) {
  clear(tabbar);
  const nav = h('nav', { 'aria-label': 'Điều hướng chính' });
  for (const t of TABS) {
    add(nav, h('a', { class: 'tab', href: `#/${t.id}`, 'aria-current': active === t.id ? 'page' : false }, icon(t.icon), t.label));
  }
  tabbar.append(nav);
}

async function route() {
  for (const fn of cleanup) try { fn(); } catch {}
  cleanup = [];
  stopTimer();
  window.speechSynthesis?.cancel();
  const r = parseHash();
  const screen = ROUTES[r.name] || homeScreen;
  const tabId = TABS.some((t) => t.id === r.name) ? r.name : (['unit', 'game', 'test', 'leveltest', 'placement'].includes(r.name) ? 'path' : '');
  // Mở unit/game/kiểm tra của khóa nào thì khóa đó thành khóa đang học
  if (['unit', 'game', 'test'].includes(r.name) && r.args[0] && LANGS[r.args[0].split('-')[0]]) {
    store.state.activeCourse = r.args[0].split('-')[0];
  }
  if (['travel', 'ielts'].includes(r.name)) store.state.activeCourse = 'en';
  renderTabs(tabId);
  renderSwitcher();
  const view = h('div', { class: 'screen-enter' });
  fill(main, view);
  try {
    await screen(view, { ...r, onCleanup: (fn) => cleanup.push(fn) });
  } catch (e) {
    console.error(e);
    add(view, h('div', { class: 'card' }, h('h2', {}, 'Có lỗi rồi'), h('p', { class: 'muted' }, String(e.message || e)),
      h('a', { class: 'btn secondary', href: '#/home' }, 'Về trang chủ')));
  }
  // Màn hình có thể đổi khóa đang học (ví dụ mở unit tiếng Anh) → vẽ lại nút DE/EN
  renderSwitcher();
  document.documentElement.dataset.course = store.state.activeCourse;
  main.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

// Lớp trang trí nền: lấp lánh trôi nhẹ + đồ trang trí theo nền đã chọn (CSS vẽ theo data-decor)
function skyLayer() {
  const sky = h('div', { class: 'sky', 'aria-hidden': 'true' });
  for (let i = 0; i < 14; i++) {
    const s = h('i', { class: i % 3 === 0 ? 'big' : '' });
    s.style.left = ((i * 37) % 100) + Math.random() * 6 + '%';
    s.style.top = ((i * 53) % 100) + Math.random() * 6 + '%';
    s.style.animationDelay = (i * 0.7) % 6 + 's';
    s.style.animationDuration = 3 + (i % 4) + 's';
    sky.append(s);
  }
  for (let i = 0; i < 8; i++) {
    const d = h('b', { class: `deco d${i}` });
    d.style.left = (i * 13 + 4) % 96 + '%';
    d.style.animationDelay = -i * 2.3 + 's';
    sky.append(d);
  }
  return sky;
}

async function boot() {
  await initStore();
  applyTheme();
  window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener?.('change', applyTheme);
  document.documentElement.dataset.course = store.state.activeCourse;
  // Máy yếu: tắt hiệu ứng kính mờ
  if ((navigator.hardwareConcurrency || 8) <= 2) document.documentElement.classList.add('low-power');

  const root = document.getElementById('app');
  switcher = h('div', { class: 'switch', role: 'group', 'aria-label': 'Chọn khóa học' });
  const top = h('header', { class: 'topbar' },
    h('div', { class: 'brand' }, 'Bông học'),
    switcher,
    h('div', { class: 'row', style: { gap: '6px' } }, honeyHud(),
      h('a', { class: 'icon-btn', href: '#/settings', 'aria-label': 'Cài đặt' }, icon('settings'))));
  main = h('main', { class: 'main', id: 'main', tabindex: '-1' });
  tabbar = h('div', { class: 'tabbar' });
  fill(root, h('a', { class: 'sr-only', href: '#main' }, 'Bỏ qua tới nội dung'), top, main, tabbar);
  document.body.prepend(skyLayer());
  applyLook();

  onChange(() => { applyTheme(); applyLook(); });
  // Tiếng "tách" nhẹ khi bấm nút (trừ nút trả lời, vì nút đó có tiếng đúng/sai riêng)
  document.addEventListener('click', (e) => {
    const b = e.target.closest?.('.btn, .tab, .icon-btn, .switch button, .seg-ctrl button, .honey-hud');
    if (b && !b.closest('.choice, .no-tap') && !b.classList.contains('choice')) sfx('tap');
  }, true);
  window.addEventListener('hashchange', route);
  loadVoices();
  await route();

  // Khi chạy thử trên máy (localhost) không bật chế độ offline, để sửa code là thấy ngay; thêm ?sw=1 để thử offline.
  const local = ['localhost', '127.0.0.1'].includes(location.hostname) && !location.search.includes('sw=1');
  if ('serviceWorker' in navigator && location.protocol !== 'file:' && !local) {
    navigator.serviceWorker.register('sw.js').catch((e) => console.warn('Service worker lỗi', e));
  }
}

boot();
