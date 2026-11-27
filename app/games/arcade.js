// Game kiểu arcade dùng từ vựng của unit: Bóng bay, Lật thẻ trí nhớ, Đánh vần.
// Hàm thuần (chọn câu, xáo chữ) tách riêng để test được.
import { h, clear, fill, add, shuffle, sample } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { feedback, say, wordLabel, speakButtons } from '../ui/widgets.js';
import { getLang } from '../lang/index.js';
import { reducedMotion } from '../ui/dom.js';
import { sfx } from '../ui/sound.js';

const BALLOON_COLORS = ['#F7B6CF', '#BFE0F5', '#B9A8E8', '#FFF0B3', '#CDEFE0', '#FFDCCB'];

// ---------- Hàm thuần ----------

// Câu hỏi bóng bay: 1 nghĩa tiếng Việt + 4 từ (1 đúng, 3 nhiễu khác nghĩa)
export function balloonRounds(vocab, n = 8, rnd = Math.random) {
  const pool = vocab.filter((v) => v.lemma && v.meaning_vi);
  const picks = shuffle(pool, rnd).slice(0, Math.min(n, pool.length));
  return picks.map((answer) => {
    const others = shuffle(pool.filter((v) => v.id !== answer.id && v.meaning_vi !== answer.meaning_vi), rnd).slice(0, 3);
    return { answer, options: shuffle([answer, ...others], rnd) };
  });
}

// Từ dùng được cho Đánh vần: một từ, không dấu cách, dài 3–12 ký tự
export const spellable = (v) => /^[\p{L}]{3,12}$/u.test(v.lemma);

// Ô chữ: các chữ cái của từ, xáo lên, thêm vài chữ nhiễu
export function spellTiles(word, decoys = 2, rnd = Math.random) {
  const letters = [...word];
  const alphabet = 'aeinorstlu';
  const extra = [];
  for (let i = 0; i < decoys; i++) extra.push(alphabet[Math.floor(rnd() * alphabet.length)]);
  return shuffle([...letters, ...extra].map((ch, i) => ({ id: i, ch })), rnd);
}

// Cặp thẻ trí nhớ: mỗi từ thành 2 thẻ (từ + nghĩa)
export function memoryDeck(vocab, pairs = 6, rnd = Math.random) {
  const words = sample(vocab.filter((v) => v.lemma && v.meaning_vi), pairs);
  const cards = [];
  for (const v of words) {
    cards.push({ key: v.id, kind: 'word', v });
    cards.push({ key: v.id, kind: 'meaning', v });
  }
  return shuffle(cards, rnd);
}

// ---------- Bóng bay ----------
export function balloon(ctx) {
  const { root, unit, course, onCleanup } = ctx;
  const rounds = balloonRounds(unit.vocab, 8);
  const L = getLang(course);
  const slow = reducedMotion();
  let i = 0, timer = null;
  onCleanup?.(() => clearTimeout(timer));

  function show() {
    if (i >= rounds.length) return ctx.finish();
    const { answer, options } = rounds[i];
    let done = false;
    const sky = h('div', { class: `balloon-sky ${slow ? 'still' : ''}` });
    const fb = h('div', { style: { minHeight: '60px' } });
    const end = (ok, picked) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      ctx.report(ok, { prompt: answer.meaning_vi, answer: picked ? L.display(picked) : '(bay mất)', expected: L.display(answer), skill: 'vocab' });
      for (const b of sky.children) {
        b.disabled = true;
        if (b.dataset.id === answer.id) b.classList.add(ok ? 'popped' : 'reveal');
        else b.classList.add('fade');
      }
      say(L.speakText(answer), course);
      fill(fb, feedback(ok ? 'right' : 'retry', ok ? 'Bụp! Đúng rồi.' : picked ? `Là "${L.display(answer)}".` : `Bóng bay mất rồi! Là "${L.display(answer)}".`),
        h('button', { class: 'btn primary block', onclick: () => { i++; show(); } }, i + 1 < rounds.length ? 'Bóng tiếp' : 'Xem kết quả', icon('arrowRight')));
    };
    options.forEach((v, k) => {
      const b = h('button', {
        class: 'balloon', lang: course, 'data-id': v.id,
        style: `--c:${BALLOON_COLORS[(i + k) % BALLOON_COLORS.length]};--x:${4 + k * 24}%;--d:${k * 0.35}s;--t:${slow ? 0 : 10 + (k % 2)}s`,
        onclick: () => (v.id === answer.id ? (sfx('pop'), end(true, v)) : (b.classList.add('wrong'), sfx('wrong'), end(false, v))),
      }, h('span', {}, L.display(v)));
      add(sky, b);
    });
    fill(root,
      h('div', { class: 'row between' }, h('span', { class: 'muted small' }, `Bóng ${i + 1}/${rounds.length} · chạm đúng từ trước khi bóng bay mất`), speakButtons(L.speakText(answer), course, { compact: true })),
      h('h2', { class: 'balloon-q' }, answer.meaning_vi),
      sky, fb);
    if (!slow) timer = setTimeout(() => end(false, null), 12500);
  }
  show();
}

// ---------- Lật thẻ trí nhớ ----------
export function memory(ctx) {
  const { root, unit, course } = ctx;
  const L = getLang(course);
  const deck = memoryDeck(unit.vocab, 6);
  let open = [], found = 0, moves = 0, lock = false;
  const seen = new Set();
  const movesEl = h('b', {}, '0');
  const grid = h('div', { class: 'memory' });
  const fb = h('div', { style: { minHeight: '40px' } });
  const els = deck.map((c) => {
    const face = c.kind === 'word' ? h('span', { lang: course }, wordLabel(c.v, course)) : h('span', {}, c.v.meaning_vi);
    const b = h('button', { class: `mem-card ${c.kind}`, 'aria-label': 'Thẻ úp', onclick: () => flip(c, b) },
      h('span', { class: 'mem-inner' }, h('span', { class: 'mem-back', 'aria-hidden': 'true' }, '?'), h('span', { class: 'mem-front' }, face)));
    return b;
  });
  add(grid, els);

  function flip(c, b) {
    if (lock || b.classList.contains('open') || b.classList.contains('done')) return;
    b.classList.add('open');
    b.setAttribute('aria-label', c.kind === 'word' ? L.display(c.v) : c.v.meaning_vi);
    sfx('flip');
    if (c.kind === 'word') say(L.speakText(c.v), course);
    open.push({ c, b });
    setTimeout(() => seen.add(c.key + ':' + c.kind), 0);
    if (open.length < 2) return;
    moves++; movesEl.textContent = String(moves);
    const [x, y] = open;
    open = [];
    if (x.c.key === y.c.key && x.c.kind !== y.c.kind) {
      found++;
      for (const o of [x, y]) { o.b.classList.add('done'); o.b.disabled = true; }
      ctx.report(true, { prompt: L.display(x.c.v), skill: 'vocab' });
      if (found === deck.length / 2) setTimeout(() => {
        fill(fb, feedback('right', `Tìm đủ ${found} cặp sau ${moves} lượt lật!`), h('button', { class: 'btn primary block', onclick: ctx.finish }, 'Xem kết quả', icon('arrowRight')));
      }, 400);
    } else {
      lock = true;
      // Chỉ tính là nhầm khi đã từng thấy thẻ cặp của nó (lỗi trí nhớ thật), lần lật đầu là khám phá
      const knew = [x, y].some((o) => seen.has(o.c.key + (o.c.kind === 'word' ? ':meaning' : ':word')));
      if (knew) ctx.report(false, { skill: 'vocab' });
      setTimeout(() => { for (const o of [x, y]) { o.b.classList.remove('open'); o.b.setAttribute('aria-label', 'Thẻ úp'); } lock = false; }, 900);
    }
  }
  fill(root, h('div', { class: 'row between' }, h('span', { class: 'muted small' }, 'Lật hai thẻ: tìm từ và nghĩa của nó.'), h('span', { class: 'pill' }, icon('retry'), ' ', movesEl, ' lượt')), grid, fb);
}

// ---------- Đánh vần ----------
export function spell(ctx) {
  const { root, unit, course } = ctx;
  const L = getLang(course);
  const words = shuffle(unit.vocab.filter(spellable)).slice(0, 6);
  let i = 0;
  if (!words.length) return ctx.finish();

  function show() {
    if (i >= words.length) return ctx.finish();
    const v = words[i];
    const target = v.lemma;
    const tiles = spellTiles(target, 2);
    let typed = [];
    let done = false;
    const slots = h('div', { class: 'spell-slots', 'aria-live': 'polite' });
    const pool = h('div', { class: 'spell-pool' });
    const fb = h('div', { style: { minHeight: '60px' } });
    const draw = () => {
      clear(slots);
      for (let k = 0; k < target.length; k++) add(slots, h('span', { class: `spell-slot ${typed[k] ? 'filled' : ''}`, lang: course }, typed[k]?.ch || ''));
    };
    const check = () => {
      if (done) return;
      done = true;
      const given = typed.map((t) => t.ch).join('');
      const ok = given === target;
      ctx.report(ok, { prompt: v.meaning_vi, answer: given, expected: target, skill: 'vocab' });
      slots.classList.add(ok ? 'ok' : 'bad');
      say(L.speakText(v), course);
      fill(fb, feedback(ok ? 'right' : 'retry', ok ? 'Đúng chính tả!' : `Viết đúng là: ${target}`),
        h('button', { class: 'btn primary block', onclick: () => { i++; show(); } }, i + 1 < words.length ? 'Từ tiếp' : 'Xem kết quả', icon('arrowRight')));
    };
    for (const t of tiles) {
      const b = h('button', { class: 'spell-tile', lang: course, onclick: () => {
        if (done || typed.length >= target.length) return;
        typed.push(t); b.disabled = true; sfx('tap'); draw();
        if (typed.length === target.length) check();
      } }, t.ch);
      t.el = b;
      add(pool, b);
    }
    const undo = h('button', { class: 'btn secondary', onclick: () => { if (done || !typed.length) return; const t = typed.pop(); t.el.disabled = false; draw(); } }, icon('arrowLeft'), 'Xóa chữ');
    draw();
    const hint = course === 'de' && v.pos === 'noun' ? h('span', { class: 'pill' }, `${v.article} …`) : null;
    fill(root,
      h('div', { class: 'row between' }, h('span', { class: 'muted small' }, `Từ ${i + 1}/${words.length} · chạm chữ theo đúng thứ tự (có 2 chữ thừa)`), speakButtons(L.speakText(v), course, { compact: true })),
      h('h2', { class: 'balloon-q' }, v.meaning_vi, ' ', hint),
      slots, pool, h('div', { class: 'row', style: { marginTop: '8px' } }, undo), fb);
  }
  show();
}
