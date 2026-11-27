// Game riêng theo ngôn ngữ: Der-Die-Das Rush (Đức), A/An Rush (Anh). Có đồng hồ nhưng không phạt.
import { h, clear, shuffle, fill } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { feedback, say, mascotSays } from '../ui/widgets.js';
import { getLang } from '../lang/index.js';

export function derdiedasPool(unit) {
  const rules = { ...getLang('de').genderRules, ...(unit.grammar.rules_vi || {}) };
  return shuffle(unit.vocab.filter((v) => v.pos === 'noun')).map((v) => ({
    prompt: `___ ${v.lemma}`, word: v.lemma, options: ['der', 'die', 'das'], answer: v.article,
    hint: rules[v.rule || 'none'] || '', speak: `${v.article} ${v.lemma}`,
  }));
}

export function aanthePool(unit) {
  return shuffle(unit.practice.aanthe || []).map((x) => ({
    prompt: `___ ${x.word}`, word: x.word, options: ['a', 'an'], answer: x.answer, hint: x.why_vi, speak: `${x.answer} ${x.word}`,
  }));
}

function rush(ctx, pool, { seconds, colored }) {
  const { root, course } = ctx;
  let left = seconds, i = 0, right = 0, total = 0, timerId = null, busy = false;
  const bar = h('span', { style: { width: '100%' } });
  const wordEl = h('div', { class: 'rush-word', lang: course, 'aria-live': 'polite' });
  const btns = h('div', { class: `rush-btns ${pool[0]?.options.length === 2 ? 'two' : ''}` });
  const fb = h('div', { style: { minHeight: '64px' } });
  const score = h('b', {}, '0');
  fill(root, 
    h('div', { class: 'row between' }, h('span', { class: 'muted small' }, 'Chọn thật nhanh! Hết giờ không bị trừ điểm.'), h('span', { class: 'pill' }, icon('star'), score)),
    h('div', { class: 'rush-timer', role: 'timer', 'aria-label': 'Thời gian còn lại' }, bar), wordEl, btns, fb);

  function show() {
    if (left <= 0 || i >= pool.length * 2) return end();
    const q = pool[i % pool.length];
    busy = false;
    wordEl.textContent = q.word;
    clear(btns);
    for (const o of q.options) {
      btns.append(h('button', { class: `btn ${colored ? 'g-' + o : 'secondary'}`, onclick: () => answer(q, o) }, o));
    }
  }
  function answer(q, o) {
    if (busy) return;
    busy = true;
    const ok = o === q.answer;
    total++; if (ok) right++;
    score.textContent = String(right);
    ctx.report(ok, { prompt: q.prompt, answer: o, expected: q.answer, skill: 'grammar' });
    wordEl.textContent = `${q.answer} ${q.word}`;
    fill(fb, feedback(ok ? 'right' : 'retry', ok ? (q.hint || 'Đúng!') : `Là "${q.answer}". ${q.hint || ''}`));
    say(q.speak, course);
    i++;
    setTimeout(show, ok ? 700 : 1600);
  }
  function end() {
    clearInterval(timerId);
    fill(root, mascotSays(course, right >= total * 0.8 ? 'celebrate' : 'cheer'),
      h('p', { style: { marginTop: '12px' } }, `Đúng ${right}/${total} trong ${seconds - Math.max(0, left)} giây.`),
      h('button', { class: 'btn primary block', onclick: ctx.finish }, 'Xem kết quả', icon('arrowRight')));
  }
  timerId = setInterval(() => {
    left--;
    bar.style.width = `${Math.max(0, (left / seconds) * 100)}%`;
    if (left <= 0) { clearInterval(timerId); setTimeout(end, 300); }
  }, 1000);
  ctx.onCleanup?.(() => clearInterval(timerId));
  show();
}

export function derdiedas(ctx) {
  rush(ctx, derdiedasPool(ctx.unit), { seconds: 60, colored: true });
}

export function aanthe(ctx) {
  rush(ctx, aanthePool(ctx.unit), { seconds: 45, colored: false });
}
