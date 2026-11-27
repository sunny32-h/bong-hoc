// Game chung: Tình huống hội thoại, Bắt lỗi, Boss cuối unit.
import { h, clear, shuffle, sample, fill, add } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { feedback, speakButtons, textInput, say, mascotSays } from '../ui/widgets.js';
import { grade } from '../core/grading.js';
import { getLang } from '../lang/index.js';
import { aanthePool, derdiedasPool } from './rush.js';

const next = (label, fn) => h('button', { class: 'btn primary block', onclick: fn }, label, icon('arrowRight'));

// ---------- 5. Tình huống hội thoại ----------
export function dialogue(ctx) {
  const { root, unit, course } = ctx;
  const d = unit.practice.dialogue;
  const chat = h('div', { class: 'chat', 'aria-live': 'polite' });
  const area = h('div');
  let i = 0;
  fill(root, h('div', { class: 'banner' }, icon('info'), h('div', {}, h('b', {}, d.title_vi), h('div', { class: 'small' }, d.scene_vi))), chat, area);

  function step() {
    clear(area);
    if (i >= d.turns.length) return add(area, next('Xong hội thoại', ctx.finish));
    const t = d.turns[i];
    if (t.speaker) {
      add(chat, h('div', { class: 'msg them' }, h('div', { class: 'who' }, t.speaker),
        h('div', { class: 'row between' }, h('span', { lang: course }, t.text), speakButtons(t.text, course, { compact: true })),
        h('div', { class: 'small muted' }, t.vi)));
      say(t.text, course);
      i++;
      return setTimeout(step, 350);
    }
    const opts = h('div', { class: 'choices' });
    const fb = h('div');
    let tried = false;
    for (const c of shuffle(t.choose)) {
      const b = h('button', { class: 'choice', lang: course, onclick: () => {
        if (b.disabled) return;
        if (!tried) ctx.report(c.ok, { prompt: d.title_vi, answer: c.text, expected: t.choose.find((x) => x.ok).text, skill: 'grammar' });
        tried = true;
        clear(fb);
        if (c.ok) {
          add(chat, h('div', { class: 'msg me' }, h('div', { class: 'who' }, 'Mày'), h('span', { lang: course }, c.text)));
          say(c.text, course);
          fill(area, feedback('right', c.why_vi));
          i++;
          setTimeout(step, 900);
        } else {
          b.classList.add('retry'); b.disabled = true;
          add(fb, feedback('retry', `${c.why_vi} Chọn câu khác nhé.`));
        }
      } }, c.text);
      add(opts, b);
    }
    add(area, h('p', { class: 'muted small' }, 'Mày trả lời:'), opts, fb);
  }
  step();
}

// ---------- 6. Bắt lỗi: tìm và sửa ----------
export function fix(ctx) {
  const { root, unit, course } = ctx;
  const items = shuffle(unit.practice.fix);
  let i = 0;
  function show() {
    if (i >= items.length) return ctx.finish();
    const it = items[i];
    const fb = h('div');
    let first = true;
    const words = h('div', { class: 'words', lang: course });
    it.words.forEach((w, k) => words.append(h('button', { onclick: (e) => pick(k, e.currentTarget) }, w)));
    function pick(k, btn) {
      if (k !== it.wrong) {
        if (first) ctx.report(false, { prompt: it.words.join(' '), answer: it.words[k], expected: it.words[it.wrong], skill: 'grammar' });
        first = false;
        fill(fb, feedback('retry', 'Từ này không sai. Tìm tiếp nhé!'));
        return;
      }
      for (const b of words.children) b.disabled = true;
      btn.classList.add('picked');
      // fix = "–": từ này thừa, chỉ cần tìm ra là đúng
      if (it.fix === '–') {
        if (first) ctx.report(true, { prompt: it.words.join(' '), skill: 'grammar' });
        const fixed = it.words.filter((_, j) => j !== it.wrong).join(' ');
        fill(fb, feedback('right', h('span', {}, 'Đúng! Từ này thừa, bỏ đi. ', it.why_vi.replace(/\s*\(gõ –[^)]*\)/, ''), h('br'), h('b', { lang: course }, fixed))),
          next('Tiếp', () => { i++; show(); }));
        say(fixed, course);
        return;
      }
      const check = () => {
        const r = grade(getLang(course), t.input.value, it.fix, { ignorePunctuation: true });
        const ok = r.score >= 1;
        if (first) ctx.report(ok, { prompt: it.words.join(' '), answer: t.input.value, expected: it.fix, skill: 'grammar' });
        t.input.disabled = true; cb.disabled = true;
        const fixed = it.words.map((w, j) => (j === it.wrong ? it.fix : w)).join(' ');
        fill(fb, feedback(ok ? 'right' : 'retry', h('span', {}, ok ? 'Sửa đúng! ' : `Sửa thành "${it.fix}". `, it.why_vi, h('br'), h('b', { lang: course }, fixed))),
          next('Tiếp', () => { i++; show(); }));
        say(fixed, course);
      };
      const t = textInput(course, { placeholder: 'Gõ từ đúng…', onEnter: check });
      const cb = h('button', { class: 'btn primary block', onclick: check }, 'Sửa');
      fill(fb, feedback('info', 'Đúng chỗ sai rồi! Giờ gõ từ đúng thay cho nó.'), t.el, cb);
      setTimeout(() => t.input.focus(), 50);
    }
    fill(root, h('p', { class: 'muted small' }, `Câu ${i + 1}/${items.length} · Câu này có MỘT từ sai. Chạm vào từ đó.`), words, fb);
  }
  show();
}

// ---------- 7. Boss cuối unit: trộn tất cả, có thanh máu ----------
export function boss(ctx) {
  const { root, unit, course } = ctx;
  const L = getLang(course);
  const pool = [];
  for (const v of sample(unit.vocab, 6)) {
    const wrong = sample(unit.vocab.filter((x) => x.id !== v.id), 2).map((x) => x.meaning_vi);
    pool.push({ q: `"${L.display(v)}" nghĩa là gì?`, options: shuffle([v.meaning_vi, ...wrong]), answer: v.meaning_vi, skill: 'vocab', speak: L.speakText(v) });
  }
  for (const g of sample(unit.practice.gap.filter((x) => x.options), 3)) pool.push({ q: g.text, sub: g.vi, options: shuffle(g.options), answer: g.answer, skill: 'grammar' });
  for (const f of sample(unit.practice.fix, 2)) {
    const right = f.words.map((w, j) => (j === f.wrong ? f.fix : w)).join(' ');
    pool.push({ q: 'Câu nào đúng?', options: shuffle([right, f.words.join(' ')]), answer: right, skill: 'grammar' });
  }
  const special = course === 'de' ? derdiedasPool(unit).slice(0, 3) : aanthePool(unit).slice(0, 3);
  for (const s of special) pool.push({ q: s.prompt, options: s.options, answer: s.answer, skill: 'grammar' });
  const qs = shuffle(pool);
  const MAX = 100;
  let hp = MAX, i = 0;
  const dmg = Math.ceil(MAX / Math.min(qs.length, 12));
  const bar = h('span', { style: { width: '100%' } });
  const head = h('div', { class: 'hp', 'aria-live': 'polite' }, icon('swords'), h('div', { class: 'bar', role: 'progressbar', 'aria-label': 'Máu của Boss' }, bar), h('b', {}, ''));
  const body = h('div');
  fill(root, h('p', { class: 'muted small' }, 'Đánh bại "Quái Quên Bài"! Mỗi câu đúng làm nó mất máu. Sai không sao, nó chỉ hồi một chút.'), head, body);
  function upd() { bar.style.width = `${Math.max(0, hp)}%`; head.lastChild.textContent = `${Math.max(0, hp)}`; }
  upd();
  function show() {
    if (hp <= 0 || i >= qs.length) {
      fill(body, hp <= 0 ? mascotSays(course, 'celebrate') : mascotSays(course, 'cheer'),
        h('p', {}, hp <= 0 ? 'Boss đã bị hạ!' : 'Hết câu hỏi. Boss còn chút máu, lần sau hạ nó nhé!'), next('Xem kết quả', ctx.finish));
      return;
    }
    const q = qs[i];
    const opts = h('div', { class: 'choices' });
    const fb = h('div');
    for (const o of q.options) {
      add(opts, h('button', { class: 'choice', lang: course, onclick: (e) => {
        const ok = o === q.answer;
        ctx.report(ok, { prompt: q.q, answer: o, expected: q.answer, skill: q.skill });
        for (const b of opts.children) { b.disabled = true; if (b.textContent === q.answer) b.classList.add('right'); else b.classList.add('dim'); }
        if (!ok) e.currentTarget.classList.replace('dim', 'retry');
        hp = ok ? hp - dmg : Math.min(MAX, hp + 4);
        upd();
        add(fb, feedback(ok ? 'right' : 'retry', ok ? 'Trúng đòn!' : `Đáp án: ${q.answer}`), next('Tiếp', () => { i++; show(); }));
      } }, o));
    }
    fill(body, h('p', { style: { fontWeight: 800, fontSize: '1.15rem', marginTop: '16px' }, lang: course }, q.q,
      q.speak ? ' ' : null, q.speak ? speakButtons(q.speak, course, { compact: true }) : null),
      q.sub ? h('p', { class: 'muted small' }, q.sub) : null, opts, fb);
  }
  show();
}
