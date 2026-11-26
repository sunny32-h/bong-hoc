// Chuỗi ngày học. Không gây áp lực: có "đóng băng" để giữ chuỗi khi lỡ 1 ngày.

import { diffDays } from './dates.js';

export const FREEZE_EVERY = 7;
export const MAX_FREEZES = 2;

/**
 * Cập nhật chuỗi khi người học hoàn thành một khối học hôm nay.
 * streakObj: { shared, last, freezes, best } (chuỗi chung) hoặc { streak, lastStudied } (chuỗi từng khóa)
 * Trả về { usedFreeze, earnedFreeze }.
 */
export function markStudied(st, today) {
  const res = { usedFreeze: false, earnedFreeze: false };
  if (st.last === today) return res;
  const gap = st.last ? diffDays(st.last, today) : null;
  if (gap === 1) st.shared += 1;
  else if (gap === 2 && st.freezes > 0) {
    st.freezes -= 1;
    st.shared += 1;
    res.usedFreeze = true;
  } else st.shared = 1;
  st.last = today;
  st.best = Math.max(st.best || 0, st.shared);
  if (st.shared % FREEZE_EVERY === 0 && st.freezes < MAX_FREEZES) {
    st.freezes += 1;
    res.earnedFreeze = true;
  }
  return res;
}

// Chuỗi đang hiển thị hôm nay (nếu đã lỡ quá lâu thì là 0).
export function currentStreak(st, today) {
  if (!st.last) return 0;
  const gap = diffDays(st.last, today);
  if (gap <= 1) return st.shared;
  if (gap === 2 && st.freezes > 0) return st.shared; // vẫn cứu được bằng đóng băng
  return 0;
}

// Chuỗi riêng từng khóa (không có đóng băng).
export function markCourseStudied(cs, today) {
  if (cs.lastStudied === today) return;
  const gap = cs.lastStudied ? diffDays(cs.lastStudied, today) : null;
  cs.streak = gap === 1 ? cs.streak + 1 : 1;
  cs.lastStudied = today;
}

export function currentCourseStreak(cs, today) {
  if (!cs.lastStudied) return 0;
  return diffDays(cs.lastStudied, today) <= 1 ? cs.streak : 0;
}

export function daysSince(cs, today) {
  return cs.lastStudied ? diffDays(cs.lastStudied, today) : null;
}
