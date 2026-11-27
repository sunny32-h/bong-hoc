// Hiệu ứng âm thanh tự tổng hợp bằng WebAudio: không có file âm thanh, không tải gì từ mạng.
// Mỗi tiếng là vài nốt ngắn (sóng sine/triangle + bao âm mềm) để nghe dễ thương, không chói.
import { store } from '../store.js';

let ac = null;
let master = null;

function ctx() {
  const st = store.state?.settings;
  if (!st || st.sound === false) return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!ac) {
    try {
      ac = new AC();
      master = ac.createGain();
      master.connect(ac.destination);
    } catch { return null; }
  }
  if (ac.state === 'suspended') ac.resume().catch(() => {});
  master.gain.value = Math.max(0, Math.min(1, st.soundVolume ?? 0.5)) * 0.6;
  return ac;
}

// Một nốt: tần số (Hz), lúc bắt đầu (giây, tính từ bây giờ), độ dài, kiểu sóng, độ to, trượt tần số
function note(a, f, at, dur, { type = 'sine', vol = 0.5, slide = 0 } = {}) {
  const t0 = a.currentTime + at;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, f + slide), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(master);
  o.start(t0); o.stop(t0 + dur + 0.02);
}

// Tần số nốt nhạc theo số bán cung so với La 440
const N = (semi) => 440 * Math.pow(2, semi / 12);
const C5 = 3, D5 = 5, E5 = 7, G5 = 10, A5 = 12, C6 = 15, E6 = 19, G6 = 22;

const SOUNDS = {
  tap: (a) => note(a, N(G5), 0, 0.06, { type: 'triangle', vol: 0.18 }),
  flip: (a) => note(a, 520, 0, 0.12, { type: 'triangle', vol: 0.22, slide: 380 }),
  correct: (a) => { note(a, N(E5), 0, 0.12, { vol: 0.4 }); note(a, N(A5), 0.08, 0.22, { vol: 0.42 }); },
  wrong: (a) => { note(a, N(D5), 0, 0.14, { type: 'triangle', vol: 0.3 }); note(a, N(C5) - 20, 0.11, 0.24, { type: 'triangle', vol: 0.26, slide: -60 }); },
  coin: (a) => { note(a, N(A5) * 2, 0, 0.07, { type: 'square', vol: 0.08 }); note(a, N(E6), 0.06, 0.2, { type: 'square', vol: 0.08 }); },
  sparkle: (a) => { [G5, C6, E6, G6].forEach((s, i) => note(a, N(s), i * 0.045, 0.16, { vol: 0.16 })); },
  win: (a) => { [C5, E5, G5, C6].forEach((s, i) => note(a, N(s), i * 0.11, 0.26, { type: 'triangle', vol: 0.32 })); note(a, N(E6), 0.46, 0.5, { vol: 0.28 }); },
  levelup: (a) => { [C5, E5, G5, C6, E6, G6].forEach((s, i) => note(a, N(s), i * 0.08, 0.3, { type: 'triangle', vol: 0.28 })); },
  gift: (a) => { note(a, 300, 0, 0.25, { type: 'triangle', vol: 0.25, slide: 500 }); [C6, E6, G6].forEach((s, i) => note(a, N(s), 0.22 + i * 0.07, 0.25, { vol: 0.22 })); },
  pop: (a) => note(a, 700, 0, 0.09, { type: 'sine', vol: 0.3, slide: -400 }),
};

// Combo: nốt cao dần theo độ dài chuỗi đúng
function combo(a, n) {
  const steps = [C5, D5, E5, G5, A5, C6, E6, G6];
  const s = steps[Math.min(steps.length - 1, Math.max(0, n - 2))];
  note(a, N(s), 0, 0.1, { vol: 0.3 });
  note(a, N(s + 7), 0.07, 0.2, { vol: 0.3 });
}

const lastAt = {};
export function sfx(name, arg) {
  const now = performance.now();
  if (now - (lastAt[name] || -1e9) < 150) return;
  lastAt[name] = now;
  const a = ctx();
  if (!a) return;
  try {
    if (name === 'combo') combo(a, arg || 2);
    else SOUNDS[name]?.(a);
  } catch { /* âm thanh lỗi thì bỏ qua, không làm hỏng bài học */ }
}

export const SFX_NAMES = [...Object.keys(SOUNDS), 'combo'];
