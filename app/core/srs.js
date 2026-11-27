// Ôn lặp lại ngắt quãng, dựa trên SM-2 (thuật toán SuperMemo 2, Anki dùng nhiều năm).
// Điểm: 0 = Quên, 1 = Khó, 2 = Nhớ, 3 = Dễ.
// Thẻ mới đi qua "bước học" ngay trong phiên rồi mới được hẹn sang ngày sau.

import { addDays } from './dates.js';

export const GRADE = { AGAIN: 0, HARD: 1, GOOD: 2, EASY: 3 };
export const MIN_EASE = 1.3;
export const HARD_AFTER_LAPSES = 4;

export function newCard(id, opts = {}) {
  return {
    id,
    ease: 2.5,
    interval: 0,       // số ngày
    reps: 0,           // số lần nhớ liên tiếp sau khi đã "tốt nghiệp"
    lapses: 0,         // số lần quên
    learning: true,    // còn trong bước học
    due: opts.due || null,
    hard: false,
    introduced: opts.today || null,
  };
}

// Thẻ của unit học bằng chế độ "Đi nhanh": coi như đã biết, hẹn sau 4 ngày.
export function fastTrackCard(id, today) {
  const c = newCard(id, { today });
  c.learning = false;
  c.reps = 1;
  c.interval = 4;
  c.due = addDays(today, 4);
  return c;
}

// Trả về { card, requeue }. requeue = true nghĩa là hỏi lại thẻ này trong phiên hôm nay.
export function review(card, grade, today) {
  const c = { ...card };
  if (grade === GRADE.AGAIN) {
    c.lapses += c.learning ? 0 : 1;
    c.wrong = (c.wrong || 0) + 1;
    if (!c.learning) c.ease = Math.max(MIN_EASE, c.ease - 0.2);
    c.reps = 0;
    c.interval = 0;
    c.learning = true;
    delete c._step;
    c.due = today;
    if (c.wrong >= HARD_AFTER_LAPSES) c.hard = true;
    return { card: c, requeue: true };
  }

  if (c.learning) {
    // Bước học: lần đầu "Nhớ" → hỏi lại trong phiên; lần sau → hẹn ngày mai.
    if (grade === GRADE.EASY) {
      c.learning = false; c.reps = 1; c.interval = 4; c.ease += 0.15;
    } else if (grade === GRADE.GOOD && c._step === 1) {
      c.learning = false; c.reps = 1; c.interval = 1;
    } else {
      c._step = 1;
      c.due = today;
      return { card: c, requeue: true };
    }
    delete c._step;
    c.due = addDays(today, c.interval);
    return { card: c, requeue: false };
  }

  // Thẻ đã tốt nghiệp
  if (grade === GRADE.HARD) {
    c.ease = Math.max(MIN_EASE, c.ease - 0.15);
    c.interval = Math.max(1, Math.round(c.interval * 1.2));
  } else if (grade === GRADE.GOOD) {
    c.interval = c.reps === 1 ? Math.max(c.interval + 1, 6) : Math.round(c.interval * c.ease);
  } else if (grade === GRADE.EASY) {
    c.ease += 0.15;
    c.interval = Math.round(Math.max(c.interval + 1, 6) * c.ease * (c.reps === 1 ? 1 : 1.3));
  }
  c.reps += 1;
  c.interval = Math.min(c.interval, 365);
  c.due = addDays(today, c.interval);
  return { card: c, requeue: false };
}

export function isDue(card, today) {
  return !!card.due && card.due <= today;
}

// "Nhớ vững" = khoảng cách ôn từ 21 ngày trở lên.
export function isMastered(card) {
  return !card.learning && card.interval >= 21;
}

// Ôn thẻ kiểu game (chọn 1 trong 4): đúng và nhanh = Nhớ, đúng nhưng chậm = Khó, sai = Quên.
// Không cho "Dễ" vì trắc nghiệm dễ hơn tự nhớ ra; thẻ mới học vẫn cần ôn kiểu lật để lên mức cao.
export const GAME_SLOW_MS = 8000;
export function gradeFromGame(ok, ms) {
  if (!ok) return GRADE.AGAIN;
  return ms > GAME_SLOW_MS ? GRADE.HARD : GRADE.GOOD;
}

// Chọn 3 phương án nhiễu cho một mục: ưu tiên cùng từ loại, khác nghĩa
export function gameDistractors(item, pool, n = 3, rnd = Math.random) {
  const others = pool.filter((x) => x.id !== item.id && x.meaning_vi !== item.meaning_vi && x.lemma !== item.lemma);
  const same = others.filter((x) => x.pos === item.pos);
  const pick = (arr) => arr.map((x) => [rnd(), x]).sort((a, b) => a[0] - b[0]).map((p) => p[1]);
  const out = pick(same).slice(0, n);
  for (const x of pick(others)) { if (out.length >= n) break; if (!out.includes(x)) out.push(x); }
  return out;
}
