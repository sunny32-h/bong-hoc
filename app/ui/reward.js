// Lớp hiển thị phần thưởng: bộ đếm mật ong trên thanh trên cùng, mật bay vào hũ,
// nổ lấp lánh khi trả lời đúng, chữ combo, hộp quà, áp đồ đã mặc cho Bông và nền.
import { h, reducedMotion, add } from './dom.js';
import { store, save, today } from '../store.js';
import { rewardsOf, earn, comboMilestone, comboMult, giftStatus, claimGift } from '../core/rewards.js';
import { setMascotHat, mascotEl } from './mascot.js';
import { sfx } from './sound.js';
import { icon } from './icons.js';
import { modal, confetti } from './fx.js';

export const honeySvg = (size = 22) => {
  const t = document.createElement('template');
  t.innerHTML = `<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true">
    <path d="M6 8h12l-1 11a2.5 2.5 0 0 1-2.5 2h-5A2.5 2.5 0 0 1 7 19L6 8Z" fill="#F7C948"/>
    <path d="M7.2 11.5h9.6" stroke="#E8A93A" stroke-width="1.4"/>
    <rect x="5" y="4.5" width="14" height="4" rx="1.6" fill="#F7B6CF"/>
    <path d="M10 13.5q2 3 4 0" stroke="#fff" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".8"/>
    <circle cx="9.5" cy="16" r="1" fill="#fff" opacity=".7"/></svg>`;
  return t.content.firstChild;
};

let hud = null, hudNum = null, giftDot = null;

export function honeyHud() {
  hudNum = h('b', {}, '0');
  giftDot = h('i', { class: 'gift-dot', hidden: true, 'aria-hidden': 'true' });
  hud = h('a', { class: 'honey-hud', href: '#/shop', 'aria-label': 'Hũ mật ong và cửa hàng' }, honeySvg(20), hudNum, giftDot);
  refreshHud();
  return hud;
}

export function refreshHud() {
  if (!hud || !store.state) return;
  const r = rewardsOf(store.state);
  hudNum.textContent = String(r.honey);
  giftDot.hidden = !giftStatus(r, today()).ready;
}

function bumpHud() {
  if (!hud) return;
  hud.classList.remove('bump');
  void hud.offsetWidth;
  hud.classList.add('bump');
}

// Áp đồ đang mặc: mũ cho Bông, nền trang trí, kiểu nổ khi đúng
export function applyLook() {
  const r = rewardsOf(store.state);
  setMascotHat(r.wear.hat);
  const root = document.documentElement;
  root.dataset.decor = r.wear.decor || '';
  root.classList.toggle('no-sparkle', store.state.settings.sparkle === false);
  refreshHud();
}

const centerOf = (el) => {
  const b = el?.getBoundingClientRect?.();
  if (!b || (!b.width && !b.height)) return { x: innerWidth / 2, y: innerHeight / 2 };
  return { x: b.left + b.width / 2, y: b.top + b.height / 2 };
};

// Cộng mật ong và cho vài hũ nhỏ bay từ chỗ vừa bấm lên bộ đếm
export function gainHoney(n, fromEl) {
  const got = earn(rewardsOf(store.state), n);
  if (!got) return 0;
  save();
  const done = () => { refreshHud(); bumpHud(); };
  if (reducedMotion() || !hud) { done(); sfx('coin'); return got; }
  const from = centerOf(fromEl);
  const to = centerOf(hud);
  const k = Math.min(5, got);
  for (let i = 0; i < k; i++) {
    const f = h('div', { class: 'honey-fly', 'aria-hidden': 'true' }, honeySvg(18));
    f.style.left = from.x - 9 + (Math.random() * 30 - 15) + 'px';
    f.style.top = from.y - 9 + (Math.random() * 20 - 10) + 'px';
    f.style.setProperty('--dx', to.x - from.x + 'px');
    f.style.setProperty('--dy', to.y - from.y + 'px');
    f.style.animationDelay = i * 70 + 'ms';
    document.body.append(f);
    setTimeout(() => f.remove(), 900 + i * 70);
  }
  setTimeout(() => { done(); sfx('coin'); }, 650);
  return got;
}

const BURST = {
  stars: ['#F7C948', '#B9A8E8', '#F7B6CF', '#8CC6EA'],
  hearts: ['#F7B6CF', '#E58DB1', '#F497B5'],
  petals: ['#F9C6D8', '#FBDDE7', '#F497B5'],
  bubbles: ['#BFE0F5', '#E6DEFA', '#CDEFE0'],
};

// Nổ lấp lánh quanh nút vừa trả lời đúng
let lastBurst = { el: null, at: 0 };
export function burst(el, n = 12) {
  if (reducedMotion()) return;
  const now = performance.now();
  if (lastBurst.el === el && now - lastBurst.at < 250) return;
  lastBurst = { el, at: now };
  const kind = rewardsOf(store.state).wear.burst || 'stars';
  const colors = BURST[kind] || BURST.stars;
  const { x, y } = centerOf(el);
  const box = h('div', { class: `burst burst-${kind}`, 'aria-hidden': 'true' });
  box.style.left = x + 'px'; box.style.top = y + 'px';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.random() * 0.4;
    const d = 40 + Math.random() * 46;
    const p = h('i');
    p.style.setProperty('--x', Math.cos(a) * d + 'px');
    p.style.setProperty('--y', Math.sin(a) * d - (kind === 'bubbles' ? 30 : 0) + 'px');
    p.style.setProperty('--r', Math.random() * 360 + 'deg');
    p.style.color = colors[i % colors.length];
    p.style.animationDelay = Math.random() * 60 + 'ms';
    add(box, p);
  }
  document.body.append(box);
  setTimeout(() => box.remove(), 900);
}

// Chữ bay lên: "+2", "Combo x5!"
export function floatText(el, text, cls = '') {
  if (reducedMotion()) return;
  const { x, y } = centerOf(el);
  const f = h('div', { class: `float-text ${cls}`, 'aria-hidden': 'true' }, text);
  f.style.left = x + 'px'; f.style.top = y - 20 + 'px';
  document.body.append(f);
  setTimeout(() => f.remove(), 1100);
}

// Thanh combo hiện trong game: ngọn lửa + số câu đúng liên tiếp + hệ số mật ong
export function comboMeter() {
  const num = h('b', {}, '0');
  const mult = h('span', { class: 'combo-mult' });
  const honey = h('b', {}, '0');
  const el = h('div', { class: 'combo-meter', 'aria-live': 'polite' },
    h('span', { class: 'combo-flame' }, icon('flame'), ' Combo ', num, mult),
    h('span', { class: 'combo-honey' }, honeySvg(18), ' +', honey));
  let earned = 0;
  return {
    el,
    // Gọi sau mỗi câu. Trả về số mật ong cộng thêm.
    update(combo, ok, from) {
      num.textContent = String(combo);
      const m = comboMult(combo);
      mult.textContent = m > 1 ? ` ×${m}` : '';
      el.classList.toggle('hot', combo >= 5);
      el.classList.toggle('fire', combo >= 10);
      if (!ok) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); return 0; }
      el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
      const got = gainHoney(m, from);
      earned += got;
      honey.textContent = String(earned);
      floatText(from, `+${got}`, 'honey');
      if (comboMilestone(combo)) {
        setTimeout(() => { floatText(el, combo >= 10 ? `Combo ${combo}! Siêu đỉnh!` : `Combo ${combo}!`, 'combo'); sfx('combo', combo); }, 180);
      }
      return got;
    },
    get earned() { return earned; },
  };
}

// Hộp thoại phần thưởng cuối lượt: Bông nhảy, mật ong đếm tăng dần
export function rewardModal({ title, lines = [], honey = 0, course, mood = 'celebrate', onClose }) {
  const n = h('b', { class: 'reward-num' }, '0');
  const box = h('div', { class: 'reward-box' },
    h('div', { class: 'reward-bear' }, h('div', { class: 'rays', 'aria-hidden': 'true' }), mascotEl({ mood, course, bounce: true })),
    lines.map((l) => h('p', { class: 'center' }, l)),
    honey ? h('div', { class: 'reward-honey' }, honeySvg(34), ' +', n) : null,
    h('button', { class: 'btn primary block', onclick: () => close() }, 'Tuyệt!'));
  const close = modal(title, box, { onClose });
  sfx(mood === 'celebrate' ? 'win' : 'sparkle');
  if (mood === 'celebrate') confetti(70);
  if (honey) {
    const steps = Math.min(honey, 20);
    for (let i = 1; i <= steps; i++) setTimeout(() => { n.textContent = String(Math.round((honey * i) / steps)); }, 300 + i * 45);
  }
  return close;
}

// Mở quà mỗi ngày (nếu có)
export function openGift(course) {
  const r = rewardsOf(store.state);
  const g = giftStatus(r, today());
  if (!g.ready) return false;
  const got = claimGift(r, today());
  save();
  sfx('gift');
  refreshHud(); bumpHud();
  rewardModal({
    title: 'Quà hôm nay!',
    course,
    honey: got,
    lines: [g.streak > 1 ? `Mở quà ${g.streak} ngày liền, quà to dần lên đó!` : 'Ngày nào vào học cũng có quà. Mai quay lại nhé!'],
  });
  return true;
}
