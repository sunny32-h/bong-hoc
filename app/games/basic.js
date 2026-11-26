// Game chung: Ghép cặp, Điền chỗ trống, Xây câu, Nghe – chép chính tả.
import { h, clear, shuffle, sample, fill, add } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { feedback, speakButtons, textInput, say, wordLabel } from '../ui/widgets.js';
import { grade } from '../core/grading.js';
import { getLang } from '../lang/index.js';

const next = (label, fn) => h('button', { class: 'btn primary block', onclick: fn, autofocus: true }, label, icon('arrowRight'));

// ---------- 1. Ghép cặp từ – nghĩa ----------
export function match(ctx) {
  const { root, unit, course } = ctx;
  const rounds = [sample(unit.vocab, 6), null];
  rounds[1] = sample(unit.vocab.filter((v) => !rounds[0].includes(v)), 6);
  let r = 0;

  function round() {
    const items = rounds[r];
    let pickedLeft = null, left = 0;
    const L = shuffle(items), R = shuffle(items);
    const leftBtns = new Map(), rightBtns = new Map();
    const grid = h('div', { class: 'match' });
    for (let i = 0; i < items.length; i++) {
      const a = L[i], b = R[i];
      const lb = h('button', { class: 'choice', lang: course, onclick: () => pickL(a) }, wordLabel(a, course));
      const rb = h('button', { class: 'choice', onclick: () => pickR(b) }, b.meaning_vi);
      leftBtns.set(a.id, lb); rightBtns.set(b.id, rb);
      add(grid, lb, rb);
    }
    function pickL(a) {
      for (const b of leftBtns.values()) b.classList.remove('selected');
      pickedLeft = a;
      leftBtns.get(a.id).classList.add('selected');
      say(getLang(course).speakText(a), course);
    }
    function pickR(b) {
      if (!pickedLeft) return;
      const ok = b.id === pickedLeft.id;
      const lb = leftBtns.get(pickedLeft.id), rb = rightBtns.get(b.id);
      ctx.report(ok, { prompt: getLang(course).display(pickedLeft), answer: b.meaning_vi, expected: pickedLeft.meaning_vi, skill: 'vocab' });
      if (ok) {
        for (const x of [lb, rb]) { x.classList.remove('selected'); x.classList.add('right'); x.disabled = true; }
        left++;
        pickedLeft = null;
        if (left === items.length) setTimeout(() => { r++; r < rounds.length && rounds[r].length ? round() : ctx.finish(); }, 500);
      } else {
        rb.classList.add('retry');
        setTimeout(() => rb.classList.remove('retry'), 400);
      }
    }
    fill(root, h('p', { class: 'muted' }, `Chạm một từ bên trái, rồi chạm nghĩa đúng bên phải. Lượt ${r + 1}/${rounds.length}.`), grid);
  }
  round();
}

// ---------- 3. Điền chỗ trống ----------
export function gap(ctx) {
  const { root, unit, course } = ctx;
  const items = shuffle(unit.practice.gap);
  let i = 0;
  function show() {
    if (i >= items.length) return ctx.finish();
    const it = items[i];
    const [before, after] = it.text.split('___');
    const blank = h('span', { class: 'pill', style: { minWidth: '60px', justifyContent: 'center' } }, '…');
    const sentence = h('p', { lang: course, style: { fontSize: '1.3rem', fontWeight: 700 } }, before, blank, after);
    const box = h('div', { class: 'stack' });
    const fb = h('div');
    const done = (ok, given) => {
      blank.textContent = it.answer;
      ctx.report(ok, { prompt: it.text, answer: given, expected: it.answer, skill: 'grammar' });
      add(fb, feedback(ok ? 'right' : 'retry', ok ? `Đúng! ${it.hint_vi || ''}` : `Đáp án: ${it.answer}. ${it.hint_vi || ''}`),
        next('Tiếp', () => { i++; show(); }));
      say(it.text.replace('___', it.answer), course);
    };
    if (it.options) {
      const opts = h('div', { class: 'choices' });
      for (const o of shuffle(it.options)) {
        const b = h('button', { class: 'choice', lang: course, onclick: () => {
          const ok = o === it.answer;
          for (const x of opts.children) { x.disabled = true; if (x.textContent === it.answer) x.classList.add('right'); else x.classList.add('dim'); }
          if (!ok) b.classList.replace('dim', 'retry');
          done(ok, o);
        } }, o);
        add(opts, b);
      }
      add(box, opts);
    } else {
      const check = () => {
        if (!t.input.value.trim()) return;
        const r = grade(getLang(course), t.input.value, it.answer);
        t.input.disabled = true; btn.disabled = true;
        if (r.note) add(fb, feedback('info', r.note));
        done(r.score >= 1, t.input.value);
      };
      const t = textInput(course, { onEnter: check });
      const btn = h('button', { class: 'btn primary block', onclick: check }, 'Kiểm tra');
      add(box, t.el, btn);
      setTimeout(() => t.input.focus(), 50);
    }
    fill(root, h('p', { class: 'muted small' }, `Câu ${i + 1}/${items.length} · ${it.vi}`), sentence, box, fb);
  }
  show();
}

// Tách câu thành ô chữ, giữ dấu câu dính vào từ
export const tokens = (s) => s.split(' ').filter(Boolean);

// ---------- 2. Xây câu kéo thả ----------
export function build(ctx) {
  const { root, unit, course } = ctx;
  const items = shuffle(unit.practice.build);
  let i = 0;
  function show() {
    if (i >= items.length) return ctx.finish();
    const it = items[i];
    const words = tokens(it.answer);
    let bank = shuffle(words.map((w, k) => ({ w, k })));
    if (bank.every((x, k) => x.k === k) && bank.length > 1) bank = bank.reverse();
    let ans = [];
    const answerEl = h('div', { class: 'tiles answer', 'aria-label': 'Câu của bạn', role: 'list' });
    const bankEl = h('div', { class: 'tiles', 'aria-label': 'Các từ', role: 'list' });
    const fb = h('div');
    let locked = false;

    function render() {
      clear(answerEl); clear(bankEl);
      if (!ans.length) answerEl.append(h('span', { class: 'muted small' }, 'Kéo hoặc chạm từ vào đây'));
      ans.forEach((t) => answerEl.append(tile(t, true)));
      bank.forEach((t) => bankEl.append(tile(t, false)));
    }
    function move(t, toAnswer) {
      if (locked) return;
      if (toAnswer) { bank = bank.filter((x) => x !== t); ans.push(t); }
      else { ans = ans.filter((x) => x !== t); bank.push(t); }
      render();
    }
    function tile(t, inAnswer) {
      const el = h('button', { class: 'tile', lang: course, role: 'listitem' }, t.w);
      // Chạm = chuyển chỗ. Kéo = thả vào khung câu (hoặc kéo ra lại).
      let sx, sy, moved = false;
      el.addEventListener('pointerdown', (e) => {
        if (locked) return;
        sx = e.clientX; sy = e.clientY; moved = false;
        el.setPointerCapture(e.pointerId);
      });
      el.addEventListener('pointermove', (e) => {
        if (sx === undefined) return;
        const dx = e.clientX - sx, dy = e.clientY - sy;
        if (!moved && Math.hypot(dx, dy) > 8) { moved = true; el.classList.add('dragging'); }
        if (moved) el.style.transform = `translate(${dx}px, ${dy}px) scale(1.06)`;
      });
      el.addEventListener('pointerup', (e) => {
        if (sx === undefined) return;
        sx = undefined;
        if (!moved) return move(t, !inAnswer);
        el.classList.remove('dragging'); el.style.transform = '';
        const r = answerEl.getBoundingClientRect();
        const over = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top - 20 && e.clientY <= r.bottom + 20;
        if (over !== inAnswer) move(t, over);
      });
      el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); move(t, !inAnswer); } });
      el.addEventListener('click', (e) => e.preventDefault());
      return el;
    }
    const checkBtn = h('button', { class: 'btn primary block', onclick: () => {
      if (!ans.length) return;
      locked = true; checkBtn.disabled = true;
      const given = ans.map((t) => t.w).join(' ');
      const ok = given === it.answer;
      ctx.report(ok, { prompt: it.vi, answer: given, expected: it.answer, skill: 'grammar' });
      add(fb, feedback(ok ? 'right' : 'retry', ok ? 'Đúng rồi!' : `Câu đúng: ${it.answer}`), next('Tiếp', () => { i++; show(); }));
      say(it.answer, course);
    } }, 'Kiểm tra');
    fill(root, 
      h('p', { class: 'muted small' }, `Câu ${i + 1}/${items.length}`),
      h('p', { style: { fontWeight: 700, fontSize: '1.1rem' } }, `Xếp thành câu: "${it.vi}"`),
      answerEl, bankEl, checkBtn, fb);
    render();
  }
  show();
}

// ---------- 4. Nghe – chép chính tả ----------
export function dictation(ctx) {
  const { root, unit, course } = ctx;
  const items = shuffle(unit.practice.dictation);
  let i = 0;
  function show() {
    if (i >= items.length) return ctx.finish();
    const it = items[i];
    const fb = h('div');
    const check = () => {
      if (!t.input.value.trim()) return;
      const r = grade(getLang(course), t.input.value, it.text, { ignorePunctuation: true });
      t.input.disabled = true; btn.disabled = true;
      const ok = r.score >= 1;
      ctx.report(ok, { prompt: '(nghe) ' + it.text, answer: t.input.value, expected: it.text, skill: 'listening' });
      if (r.note) add(fb, feedback('info', r.note));
      add(fb, feedback(ok ? 'right' : 'retry', h('span', {}, ok ? 'Chính xác! ' : 'Câu đúng: ', h('b', { lang: course }, it.text), h('br'), it.vi)),
        next('Tiếp', () => { i++; show(); }));
    };
    const t = textInput(course, { placeholder: 'Gõ lại câu vừa nghe…', onEnter: check });
    const btn = h('button', { class: 'btn primary block', onclick: check }, 'Kiểm tra');
    fill(root, 
      h('p', { class: 'muted small' }, `Câu ${i + 1}/${items.length} · Bấm nghe (nghe lại bao nhiêu lần cũng được)`),
      h('div', { class: 'row', style: { justifyContent: 'center', margin: '16px 0' } },
        h('button', { class: 'btn primary pill-shape', onclick: () => say(it.text, course) }, icon('volume'), 'Nghe'),
        h('button', { class: 'btn secondary pill-shape', onclick: () => say(it.text, course, true) }, icon('slow'), 'Chậm')),
      t.el, btn, fb);
  }
  show();
}

export { speakButtons };
