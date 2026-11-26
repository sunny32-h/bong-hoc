// Dựng hàng đợi ôn tập cho MỘT khóa, và "cognate guard" (chặn từ đồng gốc Đức–Anh đứng gần nhau).
// Hai khóa có hai hàng đợi riêng: mọi cardId bắt đầu bằng mã khóa ("de-…", "en-…").

import { isDue, newCard } from './srs.js';
import { courseOfId } from './state.js';

export const BOUNDARY = 5;

export const cardId = (itemId, dir) => `${itemId}:${dir}`;
export const itemOfCard = (cid) => cid.split(':')[0];

function resetNewToday(state, today) {
  if (state.newToday.day !== today) state.newToday = { day: today, de: [], en: [] };
  for (const k of Object.keys(state.courses)) state.newToday[k] ||= [];
}

// Nhóm đồng gốc của khóa KHÁC đã giới thiệu hôm nay.
export function otherCourseGroupsToday(state, course, today) {
  resetNewToday(state, today);
  const s = new Set();
  for (const [k, groups] of Object.entries(state.newToday)) {
    if (k === 'day' || k === course) continue;
    for (const g of groups) if (g) s.add(g);
  }
  return s;
}

/**
 * Chọn thẻ mới hôm nay cho một khóa.
 * items: Map itemId → item (đã lọc: chỉ item của unit người học đã mở phần từ vựng)
 * Quy tắc cognate guard 1: không giới thiệu từ mới nếu từ đồng gốc của nó ở khóa kia
 * vừa được giới thiệu hôm nay → lùi sang ngày mai.
 */
export function pickNewCards(state, course, items, today) {
  resetNewToday(state, today);
  const limit = state.settings.newPerDay[course] ?? 12;
  const already = state.newToday[course].length;
  const room = Math.max(0, limit - already);
  const blocked = otherCourseGroupsToday(state, course, today);
  const out = [];
  const deferred = [];
  for (const [id, item] of items) {
    if (out.length >= room) break;
    if (courseOfId(id) !== course) continue;
    const recog = state.cards[cardId(id, 'recog')];
    const recall = state.cards[cardId(id, 'recall')];
    let dir = null;
    if (!recog) dir = 'recog';
    else if (!recall && recog.introduced && recog.introduced < today) dir = 'recall';
    if (!dir) continue;
    if (item.cognate_group && blocked.has(item.cognate_group)) {
      deferred.push(id);
      continue;
    }
    out.push({ cid: cardId(id, dir), itemId: id, dir });
  }
  return { fresh: out, deferred };
}

export function markIntroduced(state, course, group, today) {
  resetNewToday(state, today);
  state.newToday[course].push(group || null);
}

export function introduceCard(state, course, cid, item, today) {
  if (!state.cards[cid]) state.cards[cid] = newCard(cid, { today, due: today });
  markIntroduced(state, course, item?.cognate_group, today);
}

/** Thẻ đến hạn của một khóa, thẻ "khó" lên trước, rồi theo ngày đến hạn. */
export function dueCards(state, course, today, { cap, busy = false } = {}) {
  const max = cap ?? state.settings.reviewCap[course] ?? 120;
  const list = Object.values(state.cards).filter(
    (c) => courseOfId(c.id) === course && c.introduced && c.introduced < today && isDue(c, today),
  );
  list.sort((a, b) => (b.hard - a.hard) || a.due.localeCompare(b.due));
  const picked = busy ? list.filter((c) => c.hard).concat(list.filter((c) => !c.hard)) : list;
  return picked.slice(0, busy ? Math.min(max, 15) : max).map((c) => c.id);
}

/**
 * Cognate guard 2 (chỗ chuyển khối): K thẻ đầu của khối sau không được cùng nhóm đồng gốc
 * với K thẻ cuối của khối trước. Thẻ vi phạm bị đẩy ra sau vị trí K.
 * prevTailGroups: nhóm của các thẻ cuối khối trước; groupOf(cid) → nhóm hoặc null
 */
export function guardBoundary(queue, prevTailGroups, groupOf, k = BOUNDARY) {
  const bad = new Set(prevTailGroups.filter(Boolean));
  if (!bad.size) return queue.slice();
  const head = [], moved = [];
  const rest = queue.slice();
  while (head.length < k && rest.length) {
    const c = rest.shift();
    const g = groupOf(c);
    if (g && bad.has(g)) moved.push(c);
    else head.push(c);
  }
  return head.concat(rest, moved);
}

/** Kiểm tra (dùng trong test): có cặp đồng gốc nào vi phạm ở chỗ nối hai khối không. */
export function boundaryViolations(tailA, headB, groupOf, k = BOUNDARY) {
  const a = new Set(tailA.slice(-k).map(groupOf).filter(Boolean));
  return headB.slice(0, k).filter((c) => a.has(groupOf(c)));
}
