// Game riêng bổ sung (giai đoạn 4):
//   Đức: Kasus (chọn mạo từ đúng cách), Vị trí động từ (chạm chỗ đặt động từ)
//   Anh: Cặp âm tối thiểu (nghe rồi chọn từ), Dòng thời gian các thì (chọn thì + xem trên trục thời gian)
// Dữ liệu câu nằm ở courses/<khóa>/drills.json; mỗi mục có "from" = unit bắt đầu được dùng.
import { h, shuffle, sample, fill, add } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { feedback, say } from '../ui/widgets.js';

const LEVELS = ['a1', 'a2', 'b1', 'b2', 'c1'];

// Thứ tự của một unit trong khóa: de-a2-u03 → 103. Dùng để biết unit nào "đã học tới".
export function unitRank(id) {
  const m = /-(a1|a2|b1|b2|c1)-u(\d+)$/.exec(id || '');
  return m ? LEVELS.indexOf(m[1]) * 100 + Number(m[2]) : -1;
}
export const reached = (unitId, fromId) => unitRank(unitId) >= unitRank(fromId);

const cache = {};
export async function loadDrills(course) {
  cache[course] ||= fetch(`courses/${course}/drills.json`).then((r) => r.json());
  return cache[course];
}

const nextBtn = (label, fn) => h('button', { class: 'btn primary block', onclick: fn }, label, icon('arrowRight'));

// ---------------------------------------------------------------- Kasus
// Bảng mạo từ (số ít). Học ở A1 U4–U5 (Nominativ, Akkusativ) và A2 U3 (Dativ).
export const ARTICLES = {
  def: { nom: { m: 'der', f: 'die', n: 'das' }, akk: { m: 'den', f: 'die', n: 'das' }, dat: { m: 'dem', f: 'der', n: 'dem' } },
  indef: { nom: { m: 'ein', f: 'eine', n: 'ein' }, akk: { m: 'einen', f: 'eine', n: 'ein' }, dat: { m: 'einem', f: 'einer', n: 'einem' } },
};
const CASE_VI = {
  nom: 'Nominativ — chủ ngữ (ai/cái gì làm việc đó?)',
  akk: 'Akkusativ — tân ngữ trực tiếp (sau sehen, haben, kaufen…; sau für, ohne, durch…)',
  dat: 'Dativ — tân ngữ gián tiếp (sau helfen, geben, gefallen…; sau mit, bei, von, zu, aus…)',
};
export const KASUS_FROM = { akk: 'de-a1-u05', dat: 'de-a2-u03' };

export function casesFor(unitId) {
  return ['nom', ...['akk', 'dat'].filter((c) => reached(unitId, KASUS_FROM[c]))];
}

export function kasusPool(unit, n = 12) {
  // Đề cho sẵn mạo từ gốc (Nominativ), nên chỉ hỏi Nominativ khi chưa học cách nào khác
  const learned = casesFor(unit.id);
  const cases = learned.length > 1 ? learned.filter((c) => c !== 'nom') : learned;
  const nouns = unit.vocab.filter((v) => v.pos === 'noun' && v.gender);
  const out = [];
  for (const v of sample(nouns, Math.min(n, nouns.length))) {
    const cs = cases[Math.floor(Math.random() * cases.length)];
    const kind = Math.random() < 0.5 ? 'def' : 'indef';
    const answer = ARTICLES[kind][cs][v.gender];
    const all = kind === 'def' ? ['der', 'die', 'das', 'den', 'dem'] : ['ein', 'eine', 'einen', 'einem', 'einer'];
    const options = shuffle([answer, ...sample(all.filter((a) => a !== answer), 3)]);
    out.push({ v, cs, kind, answer, options });
  }
  return out;
}

export function kasus(ctx) {
  const { root, unit, course } = ctx;
  const pool = kasusPool(unit);
  let i = 0;
  function show() {
    if (i >= pool.length) return ctx.finish();
    const q = pool[i];
    const fb = h('div');
    const opts = h('div', { class: 'choices' });
    const blank = h('span', { class: 'pill' }, '…');
    for (const o of q.options) add(opts, h('button', { class: 'choice', lang: 'de', onclick: (e) => {
      const ok = o === q.answer;
      for (const b of opts.children) { b.disabled = true; if (b.textContent === q.answer) b.classList.add('right'); }
      if (!ok) e.currentTarget.classList.add('retry');
      blank.textContent = q.answer;
      ctx.report(ok, { prompt: `${q.cs.toUpperCase()} · ${q.v.article} ${q.v.lemma}`, answer: o, expected: `${q.answer} ${q.v.lemma}`, skill: 'grammar' });
      const gen = { m: 'giống đực', f: 'giống cái', n: 'giống trung' }[q.v.gender];
      add(fb, feedback(ok ? 'right' : 'retry', `${ok ? 'Đúng! ' : ''}${q.v.article} ${q.v.lemma} (${gen}) → ${CASE_VI[q.cs].split(' — ')[0]}: ${q.answer} ${q.v.lemma}.`),
        nextBtn('Tiếp', () => { i++; show(); }));
      say(`${q.answer} ${q.v.lemma}`, course);
    } }, o));
    fill(root,
      h('p', { class: 'muted small' }, `Câu ${i + 1}/${pool.length} · Chọn mạo từ ${q.kind === 'def' ? 'xác định (der/die/das…)' : 'không xác định (ein/eine…)'} đúng cách.`),
      h('p', { class: 'pill' }, CASE_VI[q.cs].split(' — ')[0]),
      h('p', { class: 'small muted' }, CASE_VI[q.cs].split(' — ')[1]),
      h('p', { lang: 'de', style: { fontSize: '1.4rem', fontWeight: 800, margin: '12px 0' } }, blank, ' ', q.v.lemma),
      h('p', { class: 'small muted' }, `Gốc: ${q.v.article} ${q.v.lemma} · ${q.v.meaning_vi}`),
      opts, fb);
  }
  show();
}

// ---------------------------------------------------------------- Vị trí động từ
export async function verbpos(ctx) {
  const { root, unit, course } = ctx;
  const data = await loadDrills(course);
  const items = shuffle(data.verbpos.filter((x) => reached(unit.id, x.from))).slice(0, 10);
  let i = 0;
  function show() {
    if (i >= items.length) return ctx.finish();
    const it = items[i];
    const fb = h('div');
    const line = h('div', { class: 'verbpos', lang: 'de' });
    const slots = [];
    for (let k = 0; k <= it.words.length; k++) {
      const s = h('button', { class: 'slot', 'aria-label': `Đặt động từ vào vị trí ${k + 1}`, onclick: () => pick(k) }, '＋');
      slots.push(s);
      add(line, s);
      if (k < it.words.length) add(line, h('span', { class: 'word' }, it.words[k]));
    }
    function pick(k) {
      const ok = k === it.slot;
      for (const s of slots) s.disabled = true;
      slots[it.slot].textContent = it.verb;
      slots[it.slot].classList.add('placed');
      if (!ok) { slots[k].classList.add('wrong'); slots[k].textContent = '✕'; }
      const full = [...it.words.slice(0, it.slot), it.verb, ...it.words.slice(it.slot)].join(' ');
      ctx.report(ok, { prompt: `${it.words.join(' ')} (+ ${it.verb})`, answer: [...it.words.slice(0, k), it.verb, ...it.words.slice(k)].join(' '), expected: full, skill: 'grammar' });
      add(fb, feedback(ok ? 'right' : 'retry', `${ok ? 'Đúng! ' : ''}${it.why_vi}`), h('p', { lang: 'de', style: { fontWeight: 700 } }, full),
        nextBtn('Tiếp', () => { i++; show(); }));
      say(full, course);
    }
    fill(root,
      h('p', { class: 'muted small' }, `Câu ${i + 1}/${items.length} · Chạm vào chỗ đúng để đặt động từ.`),
      h('p', { style: { fontWeight: 800 } }, 'Động từ: ', h('span', { class: 'pill', lang: 'de' }, it.verb)),
      line, fb);
  }
  show();
}

// ---------------------------------------------------------------- Cặp âm tối thiểu
export async function minpairs(ctx) {
  const { root, unit, course } = ctx;
  const data = await loadDrills(course);
  const pairs = shuffle(data.minpairs.filter((x) => reached(unit.id, x.from))).slice(0, 10);
  let i = 0;
  function show() {
    if (i >= pairs.length) return ctx.finish();
    const p = pairs[i];
    const t = Math.random() < 0.5 ? 0 : 1;
    const target = p.pair[t];
    const fb = h('div');
    const opts = h('div', { class: 'choices two' });
    p.pair.forEach((w, k) => add(opts, h('button', { class: 'choice', lang: 'en', style: { fontSize: '1.3rem' }, onclick: (e) => {
      const ok = k === t;
      for (const b of opts.children) b.disabled = true;
      opts.children[t].classList.add('right');
      if (!ok) e.currentTarget.classList.add('retry');
      ctx.report(ok, { prompt: `Nghe: ${p.pair.join(' / ')}`, answer: w, expected: target, skill: 'listening' });
      add(fb, feedback(ok ? 'right' : 'retry', `${ok ? 'Đúng! ' : ''}Từ vừa nghe: "${target}". ${p.group_vi}.${p.note_vi ? ' ' + p.note_vi : ''}`),
        h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap', margin: '8px 0' } },
          ...p.pair.map((x, j) => h('button', { class: 'btn secondary pill-shape', onclick: () => say(x, course) }, icon('volume'), `${x} ${p.ipa?.[j] || ''}`))),
        nextBtn('Tiếp', () => { i++; show(); }));
    } }, w)));
    fill(root,
      h('p', { class: 'muted small' }, `Lượt ${i + 1}/${pairs.length} · ${p.group_vi}`),
      h('p', {}, 'Nghe rồi chọn từ đúng. Đeo tai nghe sẽ dễ hơn.'),
      h('div', { class: 'row', style: { gap: '8px' } },
        h('button', { class: 'btn primary pill-shape', onclick: () => say(target, course) }, icon('volume'), 'Nghe'),
        h('button', { class: 'btn secondary pill-shape', onclick: () => say(target, course, true) }, icon('slow'), 'Nghe chậm')),
      opts, fb);
    setTimeout(() => say(target, course), 300);
  }
  show();
}

// ---------------------------------------------------------------- Dòng thời gian các thì
export const TENSES = {
  'past-simple': { vi: 'Quá khứ đơn', pos: 15, span: 0 },
  'past-perfect': { vi: 'Quá khứ hoàn thành (trước một việc quá khứ)', pos: 8, span: 0 },
  'past-continuous': { vi: 'Quá khứ tiếp diễn', pos: 15, span: 10 },
  'present-perfect': { vi: 'Hiện tại hoàn thành', pos: 25, span: 25, to: 50 },
  'pp-continuous': { vi: 'Hiện tại hoàn thành tiếp diễn', pos: 30, span: 20, to: 50 },
  'present-simple': { vi: 'Hiện tại đơn (thói quen)', pos: 50, span: 40 },
  'present-continuous': { vi: 'Hiện tại tiếp diễn', pos: 50, span: 8 },
  'going-to': { vi: 'going to (dự định)', pos: 80, span: 0 },
  will: { vi: 'will (quyết ngay, đề nghị, đoán)', pos: 85, span: 0 },
  'future-continuous': { vi: 'Tương lai tiếp diễn (đang diễn ra lúc đó)', pos: 80, span: 10 },
  'future-perfect': { vi: 'Tương lai hoàn thành (xong trước mốc tương lai)', pos: 60, span: 0, to: 80 },
};

function timeline(tense) {
  const t = TENSES[tense];
  const bar = h('div', { class: 'timeline', role: 'img', 'aria-label': `Trục thời gian: ${t.vi}` },
    h('span', { class: 'tl-line' }), h('span', { class: 'tl-now', style: { left: '50%' } }),
    t.to ? h('span', { class: 'tl-span', style: { left: `${t.pos}%`, width: `${t.to - t.pos}%` } })
      : t.span ? h('span', { class: 'tl-span', style: { left: `${t.pos - t.span / 2}%`, width: `${t.span}%` } }) : null,
    h('span', { class: 'tl-dot', style: { left: `${t.to || t.pos}%` } }));
  return h('div', { style: { margin: '12px 0' } }, bar,
    h('div', { class: 'row between small muted' }, h('span', {}, 'Quá khứ'), h('span', {}, 'Bây giờ'), h('span', {}, 'Tương lai')),
    h('p', { class: 'small', style: { fontWeight: 700, textAlign: 'center' } }, t.vi));
}

export async function tenses(ctx) {
  const { root, unit, course } = ctx;
  const data = await loadDrills(course);
  const items = shuffle(data.tenses.filter((x) => reached(unit.id, x.from))).slice(0, 10);
  let i = 0;
  function show() {
    if (i >= items.length) return ctx.finish();
    const it = items[i];
    const fb = h('div');
    const opts = h('div', { class: 'choices' });
    for (const o of shuffle(it.options)) add(opts, h('button', { class: 'choice', lang: 'en', onclick: (e) => {
      const ok = o === it.answer;
      for (const b of opts.children) { b.disabled = true; if (b.textContent === it.answer) b.classList.add('right'); }
      if (!ok) e.currentTarget.classList.add('retry');
      const full = fillSentence(it.text, it.answer);
      ctx.report(ok, { prompt: it.text, answer: o, expected: it.answer, skill: 'grammar' });
      add(fb, feedback(ok ? 'right' : 'retry', `${ok ? 'Đúng! ' : ''}${it.why_vi}`), h('p', { lang: 'en', style: { fontWeight: 700 } }, full),
        timeline(it.tense), nextBtn('Tiếp', () => { i++; show(); }));
      say(full, course);
    } }, o));
    fill(root,
      h('p', { class: 'muted small' }, `Câu ${i + 1}/${items.length} · Chọn dạng đúng của động từ trong ngoặc.`),
      h('p', { lang: 'en', style: { fontSize: '1.25rem', fontWeight: 700 } }, it.text, ' ', h('span', { class: 'muted' }, `(${it.verb})`)),
      opts, fb);
  }
  show();
}

// "___ you ever ___ durian?" + "Have … tried" → "Have you ever tried durian?"
export function fillSentence(text, answer) {
  const parts = answer.split(' … ');
  let k = 0;
  let out = text.replace(/___/g, () => parts[k++] ?? '');
  out = out.replace(/ '/g, "'");
  return out.charAt(0).toUpperCase() + out.slice(1);
}

// ---------------------------------------------------------------- Ghép collocation (Anh, từ B2 U9)
export const COLLOC_FROM = 'en-b2-u09';
export async function collocations(ctx) {
  const { root, unit, course } = ctx;
  const data = await loadDrills(course);
  const items = shuffle((data.collocations || []).filter((x) => reached(unit.id, x.from))).slice(0, 10);
  let i = 0;
  function show() {
    if (i >= items.length) return ctx.finish();
    const it = items[i];
    const fb = h('div');
    const opts = h('div', { class: 'choices' });
    for (const o of shuffle(it.options)) add(opts, h('button', { class: 'choice', lang: 'en', onclick: (e) => {
      const ok = o === it.answer;
      for (const b of opts.children) { b.disabled = true; if (b.textContent === it.answer) b.classList.add('right'); }
      if (!ok) e.currentTarget.classList.add('retry');
      ctx.report(ok, { prompt: it.gap, answer: o, expected: it.answer, skill: 'vocab' });
      add(fb, feedback(ok ? 'right' : 'retry', `${ok ? 'Đúng! ' : ''}${it.gap.replace('___', it.answer)} – ${it.vi}`),
        h('p', { lang: 'en', style: { fontWeight: 700 } }, it.ex),
        h('button', { class: 'btn secondary pill-shape', onclick: () => say(it.ex, course) }, icon('volume'), 'Nghe câu ví dụ'),
        nextBtn('Tiếp', () => { i++; show(); }));
    } }, o));
    fill(root,
      h('p', { class: 'muted small' }, `Lượt ${i + 1}/${items.length}`),
      h('p', {}, 'Chọn từ đi cùng tự nhiên nhất:'),
      h('p', { lang: 'en', style: { fontSize: '1.4rem', fontWeight: 700, textAlign: 'center' } }, it.gap),
      opts, fb);
  }
  show();
}
