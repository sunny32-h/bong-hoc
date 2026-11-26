// Hiệu ứng nhỏ: confetti pastel, thông báo ngắn, hộp thoại.
import { h, reducedMotion, add } from './dom.js';
import { icon } from './icons.js';

const COLORS = ['#B9A8E8', '#F7B6CF', '#BFE0F5', '#FFF0B3', '#CDEFE0'];

export function confetti(n = 60) {
  if (reducedMotion()) return;
  const box = h('div', { class: 'confetti', 'aria-hidden': 'true' });
  for (let i = 0; i < n; i++) {
    const p = h('i');
    p.style.left = Math.random() * 100 + 'vw';
    p.style.background = COLORS[i % COLORS.length];
    p.style.animationDelay = Math.random() * 400 + 'ms';
    p.style.animationDuration = 1200 + Math.random() * 900 + 'ms';
    add(box, p);
  }
  document.body.append(box);
  setTimeout(() => box.remove(), 2600);
}

export function toast(msg, ms = 2600) {
  const t = h('div', { class: 'toast', role: 'status' }, msg);
  document.body.append(t);
  setTimeout(() => t.remove(), ms);
}

// Hộp thoại trượt từ dưới lên. Trả về hàm đóng.
export function modal(title, content, { onClose } = {}) {
  const prev = document.activeElement;
  const close = () => { back.remove(); document.removeEventListener('keydown', onKey); prev?.focus?.(); onClose?.(); };
  const onKey = (e) => e.key === 'Escape' && close();
  const box = h('div', { class: 'modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': title },
    h('div', { class: 'row between' }, h('h2', {}, title),
      h('button', { class: 'icon-btn', 'aria-label': 'Đóng', onclick: close }, icon('close'))),
    content);
  const back = h('div', { class: 'modal-backdrop', onclick: (e) => e.target === back && close() }, box);
  document.body.append(back);
  document.addEventListener('keydown', onKey);
  box.querySelector('button')?.focus();
  return close;
}
