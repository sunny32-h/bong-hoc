// Tiệm của Bông: mở quà mỗi ngày, đổi mật ong lấy đồ cho Bông, nền trang trí, hiệu ứng khi đúng.
import { h, fill, add } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { store, commit, today } from '../store.js';
import { SHOP, SLOTS, rewardsOf, buy, toggleWear, giftStatus } from '../core/rewards.js';
import { mascotEl } from '../ui/mascot.js';
import { honeySvg, applyLook, openGift, burst, refreshHud } from '../ui/reward.js';
import { sfx } from '../ui/sound.js';
import { toast } from '../ui/fx.js';

// Hình xem trước nhỏ cho nền và hiệu ứng
function preview(it, course) {
  if (it.slot === 'hat') return mascotEl({ mood: 'happy', course, hat: it.id });
  return h('div', { class: `shop-swatch sw-${it.id}`, 'aria-hidden': 'true' }, h('i'), h('i'), h('i'), h('i'));
}

export async function shopScreen(view) {
  const course = store.state.activeCourse;
  const body = h('div');
  add(view, h('h1', {}, 'Tiệm của Bông'), body);

  const draw = () => {
    const r = rewardsOf(store.state);
    const g = giftStatus(r, today());
    fill(body,
      h('section', { class: 'hero shop-hero' },
        h('div', { class: 'hero-text' },
          h('p', { class: 'muted small', style: { margin: 0 } }, 'Hũ mật của mày'),
          h('div', { class: 'shop-honey' }, honeySvg(36), h('b', {}, String(r.honey))),
          h('p', { class: 'small', style: { margin: 0 } }, 'Trả lời đúng liên tiếp để nhân mật ong (×2 từ combo 5, ×3 từ combo 10). Xong lượt, ôn thẻ, qua bài kiểm tra đều có thưởng.')),
        h('div', { class: 'hero-bear' }, mascotEl({ mood: 'happy', course, bounce: true }))),
      h('div', { class: `card gift-card ${g.ready ? 'ready' : ''}` },
        h('div', { class: 'row between' },
          h('div', {},
            h('h2', { style: { margin: 0 } }, icon('gift'), ' Quà mỗi ngày'),
            h('p', { class: 'small muted', style: { margin: '4px 0 0' } }, g.ready
              ? `Hôm nay được ${g.amount} hũ mật${g.streak > 1 ? ` (mở ${g.streak} ngày liền)` : ''}.`
              : `Đã mở hôm nay. Mai mở tiếp để quà to hơn (chuỗi ${r.gift.streak} ngày).`)),
          g.ready ? h('button', { class: 'btn primary gift-btn', onclick: () => { openGift(course); draw(); } }, icon('gift'), 'Mở quà') : h('span', { class: 'pill' }, icon('check'), 'Đã mở'))),
      Object.entries(SLOTS).map(([slot, title]) => h('div', { class: 'card' },
        h('h2', {}, title),
        h('div', { class: 'shop-grid' }, SHOP.filter((it) => it.slot === slot).map((it) => {
          const own = r.owned.includes(it.id);
          const on = r.wear[slot] === it.id;
          const btn = own
            ? h('button', { class: `btn ${on ? 'primary' : 'secondary'} small-btn`, 'aria-pressed': String(on), onclick: (e) => {
              toggleWear(r, it.id); commit(); applyLook(); sfx('tap'); if (!on) burst(e.currentTarget, 10); draw();
            } }, on ? 'Đang dùng' : 'Dùng')
            : h('button', { class: 'btn secondary small-btn', disabled: r.honey < it.cost, onclick: (e) => {
              const res = buy(r, it.id);
              if (!res.ok) { sfx('wrong'); return toast(res.reason); }
              commit(); applyLook(); refreshHud(); sfx('levelup'); burst(e.currentTarget, 18);
              toast(it.slot === 'hat' ? `Đã mua ${it.title}! Bông đội luôn rồi đó.` : it.slot === 'decor' ? `Đã mua nền ${it.title}! Nhìn quanh màn hình xem.` : `Đã mua ${it.title}! Trả lời đúng là thấy ngay.`);
              draw();
            } }, honeySvg(16), ` ${it.cost}`);
          return h('div', { class: `shop-item ${on ? 'on' : ''}` },
            h('div', { class: 'shop-prev' }, preview(it, course)),
            h('b', {}, it.title),
            h('span', { class: 'small muted' }, it.desc),
            btn);
        }))),
      ),
      h('p', { class: 'small muted', style: { textAlign: 'center' } }, 'Mật ong chỉ để vui trong app, không mua bằng tiền thật được và không có quảng cáo.'));
  };
  draw();
}
