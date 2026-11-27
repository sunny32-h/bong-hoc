// Phần thưởng: mật ong của Bông (chỉ để vui, không mua bán gì thật).
// Kiếm mật ong khi học → đổi đồ cho Bông, nền trang trí, hiệu ứng khi trả lời đúng.
// Hàm thuần, có test. Dữ liệu nằm ở state.extras.rewards.
import { diffDays } from './dates.js';

export const SHOP = [
  // Đồ đội đầu / phụ kiện cho Bông (slot: hat)
  { id: 'bow', slot: 'hat', title: 'Nơ hồng', desc: 'Nơ lụa hồng phấn trên tai', cost: 25 },
  { id: 'flower', slot: 'hat', title: 'Vòng hoa', desc: 'Vòng hoa cúc nhỏ xinh', cost: 40 },
  { id: 'glasses', slot: 'hat', title: 'Kính tròn', desc: 'Trông Bông học giỏi hẳn', cost: 50 },
  { id: 'headphones', slot: 'hat', title: 'Tai nghe', desc: 'Để luyện nghe cả ngày', cost: 70 },
  { id: 'party', slot: 'hat', title: 'Mũ tiệc', desc: 'Mũ chóp có chấm bi', cost: 90 },
  { id: 'crown', slot: 'hat', title: 'Vương miện', desc: 'Cho nhà vô địch chăm chỉ', cost: 200 },
  // Nền trang trí (slot: decor)
  { id: 'clouds', slot: 'decor', title: 'Mây bồng bềnh', desc: 'Nền mây trắng trôi chầm chậm', cost: 60 },
  { id: 'garden', slot: 'decor', title: 'Vườn hoa', desc: 'Hoa nhỏ lấp ló quanh màn hình', cost: 100 },
  { id: 'night', slot: 'decor', title: 'Trời sao', desc: 'Sao nhấp nháy lung linh', cost: 120 },
  { id: 'candy', slot: 'decor', title: 'Kẹo ngọt', desc: 'Kẹo và tim bay lơ lửng', cost: 150 },
  // Hiệu ứng khi trả lời đúng (slot: burst). Mặc định là sao lấp lánh.
  { id: 'hearts', slot: 'burst', title: 'Tim bay', desc: 'Trả lời đúng là tim bay ra', cost: 50 },
  { id: 'petals', slot: 'burst', title: 'Cánh hoa', desc: 'Cánh hoa anh đào tung bay', cost: 80 },
  { id: 'bubbles', slot: 'burst', title: 'Bong bóng', desc: 'Bong bóng xà phòng bay lên', cost: 80 },
];

export const SLOTS = { hat: 'Đồ cho Bông', decor: 'Nền trang trí', burst: 'Hiệu ứng khi đúng' };

export const itemById = (id) => SHOP.find((x) => x.id === id) || null;

export function defaultRewards() {
  return { honey: 0, earned: 0, owned: [], wear: { hat: null, decor: null, burst: null }, gift: { day: null, streak: 0 }, bestCombo: 0 };
}

// Lấy (và tạo nếu chưa có) phần thưởng trong state; bổ sung trường thiếu cho bản lưu cũ.
export function rewardsOf(state) {
  state.extras ||= {};
  const base = defaultRewards();
  const r = (state.extras.rewards = { ...base, ...(state.extras.rewards || {}) });
  r.wear = { ...base.wear, ...(r.wear || {}) };
  r.gift = { ...base.gift, ...(r.gift || {}) };
  if (!Array.isArray(r.owned)) r.owned = [];
  return r;
}

// ---- Combo ----
export const comboNext = (combo, ok) => (ok ? combo + 1 : 0);
export const comboMult = (combo) => (combo >= 10 ? 3 : combo >= 5 ? 2 : 1);
// Mốc combo để khen to: 3, 5, 10, 15, 20…
export const comboMilestone = (combo) => combo === 3 || combo === 5 || (combo >= 10 && combo % 5 === 0);

// Mật ong cho một câu đúng (combo = độ dài chuỗi đúng tính cả câu này)
export const answerHoney = (combo) => comboMult(combo);

// Thưởng khi xong một lượt chơi
export function finishHoney(right, total) {
  if (!total) return 0;
  const perfect = right === total && total >= 3;
  return 5 + (perfect ? 10 : 0);
}

export function earn(r, n) {
  n = Math.max(0, Math.round(n || 0));
  r.honey += n;
  r.earned += n;
  return n;
}

// ---- Quà mỗi ngày ----
// Mở quà ngày liền nhau thì quà to dần: 10, 12, 14… tối đa 30. Bỏ một ngày thì quay về 10.
export function giftStatus(r, today) {
  if (r.gift.day === today) return { ready: false, amount: 0, streak: r.gift.streak };
  const cont = r.gift.day && diffDays(r.gift.day, today) === 1;
  const streak = cont ? r.gift.streak + 1 : 1;
  return { ready: true, amount: Math.min(30, 10 + 2 * (streak - 1)), streak };
}

export function claimGift(r, today) {
  const g = giftStatus(r, today);
  if (!g.ready) return 0;
  r.gift = { day: today, streak: g.streak };
  return earn(r, g.amount);
}

// ---- Cửa hàng ----
export function buy(r, id) {
  const it = itemById(id);
  if (!it) return { ok: false, reason: 'Không có món này.' };
  if (r.owned.includes(id)) return { ok: false, reason: 'Mày có món này rồi.' };
  if (r.honey < it.cost) return { ok: false, reason: `Còn thiếu ${it.cost - r.honey} hũ mật.` };
  r.honey -= it.cost;
  r.owned.push(id);
  r.wear[it.slot] = id;
  return { ok: true };
}

// Mặc / tháo món đã có
export function toggleWear(r, id) {
  const it = itemById(id);
  if (!it || !r.owned.includes(id)) return false;
  r.wear[it.slot] = r.wear[it.slot] === id ? null : id;
  return true;
}
