// Luyện điểm yếu: danh sách chủ đề lỗi hay gặp của người Việt (luôn mở) + gợi ý theo Sổ lỗi.
import { h, fill, add, shuffle } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { store, courseData, commit, studied, addXp, skill, mistake, startTimer, today, activeCourse } from '../store.js';
import { backHeader, feedback, say, mascotSays } from '../ui/widgets.js';
import { GAMES } from '../games/index.js';
import { loadDrills } from '../games/drills.js';
import { getLang } from '../lang/index.js';
import { TOPICS, mergedUnit, pool, topicReady, recommend, MIN_ITEMS } from '../core/weak.js';
import { confetti } from '../ui/fx.js';
import { rewardModal, gainHoney } from '../ui/reward.js';
import { finishHoney } from '../core/rewards.js';

const weakCache = {};
const loadWeak = (c) => (weakCache[c] ||= fetch(`courses/${c}/weak.json`).then((r) => r.json()));

const unitsByCourse = {};
async function context(course) {
  const data = await courseData(course);
  unitsByCourse[course] = data.units;
  const cs = store.state.courses[course];
  const unit = mergedUnit(course, data.units, cs);
  const [weak, drills] = await Promise.all([loadWeak(course), loadDrills(course)]);
  return { course, unit, weak, drills, genderRules: getLang(course).genderRules || {} };
}

function saveResult(course, topicId, score) {
  const s = store.state;
  s.extras ||= {};
  const w = ((s.extras.weak ||= {})[course] ||= {});
  w[topicId] = { last: score, best: Math.max(w[topicId]?.best || 0, score), at: today() };
}

export async function weakScreen(view, { args, onCleanup }) {
  const course = ['de', 'en'].includes(args[0]) ? args[0] : activeCourse();
  const topicId = args[1];
  const ctx = await context(course);
  const topics = TOPICS[course];
  const titleOf = (id) => { const u = (unitsByCourse[course] || []).find((x) => x.id === id); return u ? `${u.id.split('-')[1].toUpperCase()} U${Number(u.id.slice(-2))} ${u.title}` : id; };
  const name = course === 'de' ? 'tiếng Đức' : 'tiếng Anh';

  if (!topicId) {
    add(view, backHeader(`Luyện điểm yếu (${name})`, '#/home'));
    const rec = recommend(store.state, course, topics.filter((t) => topicReady(t, ctx)), today());
    const done = store.state.extras?.weak?.[course] || {};
    add(view, h('div', { class: 'card' }, h('p', {}, 'Những lỗi người Việt hay mắc nhất, luyện riêng từng chỗ. Bài chỉ dùng từ và ngữ pháp mày đã học, nên học càng xa thì càng nhiều câu.')));
    if (rec.length) add(view, h('div', { class: 'card soft' }, h('div', { class: 'row' }, icon('target'), h('b', {}, 'Gợi ý cho mày')),
      rec.map((r) => { const t = topics.find((x) => x.id === r.id); return h('a', { class: 'row between', href: `#/weak/${course}/${t.id}`, style: { padding: '8px 0', color: 'inherit' } },
        h('span', {}, t.title), h('span', { class: 'small muted' }, [r.errs ? `${r.errs} lỗi gần đây` : '', r.last != null ? `lần trước ${Math.round(r.last * 100)}%` : ''].filter(Boolean).join(' · '))); })));
    for (const t of topics) {
      const ready = topicReady(t, ctx);
      const d = done[t.id];
      add(view, h(ready ? 'a' : 'div', { class: `card soft row ${ready ? '' : 'locked'}`, href: ready ? `#/weak/${course}/${t.id}` : undefined, style: { textDecoration: 'none', color: 'inherit', gap: '12px' } },
        icon(ready ? (t.listen || ['plural_s', 'past_ed', 'stress', 'sz'].includes(t.id) ? 'headphones' : 'target') : 'lock'),
        h('div', {}, h('b', {}, t.title), h('div', { class: 'small muted' }, ready ? t.desc + (d ? ` · tốt nhất ${Math.round(d.best * 100)}%` : '') : `Mở khi qua ${titleOf(t.from)}`))));
    }
    return;
  }

  const topic = topics.find((t) => t.id === topicId);
  if (!topic || !topicReady(topic, ctx)) throw new Error('Không tìm thấy mục này.');
  startTimer(course);
  const area = h('div', { class: 'card' });
  add(view, backHeader(topic.title, `#/weak/${course}`), h('div', { class: 'card soft' }, h('p', { class: 'small', style: { margin: 0 } }, topic.desc),
    topic.id === 'intonation' && ctx.weak.intonation_note_vi ? h('p', { class: 'small muted', style: { margin: '6px 0 0' } }, ctx.weak.intonation_note_vi) : null), area);
  let right = 0, total = 0;
  const skillCount = {};
  const run = {
    root: area, unit: ctx.unit, course, onCleanup,
    report(ok, info = {}) {
      total++; if (ok) right++;
      const sk = info.skill || 'vocab';
      (skillCount[sk] ||= [0, 0]); skillCount[sk][0] += ok ? 1 : 0; skillCount[sk][1]++;
      if (!ok && info.expected) mistake({ course, kind: `weak:${topic.id}`, unit: ctx.unit.id, prompt: info.prompt || '', answer: info.answer || '', expected: info.expected });
    },
    finish() {
      const score = total ? right / total : 1;
      saveResult(course, topic.id, score);
      for (const [k, [r, t]] of Object.entries(skillCount)) skill(course, k, r, t);
      const xp = 5 + right * 2;
      addXp(course, xp); studied(course);
      const honey = right + finishHoney(right, total);
      if (honey) gainHoney(honey, area);
      commit();
      rewardModal({ title: score >= 0.8 ? 'Khắc phục ngon lành!' : 'Luyện tiếp là lên!', course, honey, mood: score >= 0.8 ? 'celebrate' : 'cheer', lines: [`${right}/${total} câu đúng · +${xp} XP`] });
      fill(area, mascotSays(course, score >= 0.8 ? 'celebrate' : score >= 0.5 ? 'cheer' : 'sad', score >= 0.5 ? 'cheers' : 'comfort'),
        h('h2', { style: { marginTop: '16px' } }, `${right}/${total} câu đúng`),
        h('div', { class: 'progress', style: { margin: '8px 0 16px' } }, h('span', { style: { width: `${score * 100}%` } })),
        h('p', {}, icon('star'), ` +${xp} XP`),
        h('div', { class: 'stack' }, h('a', { class: 'btn primary block', href: `#/weak/${course}` }, 'Chọn chủ đề khác'),
          h('button', { class: 'btn secondary block', onclick: () => location.reload() }, icon('retry'), 'Luyện lại')));
    },
  };
  if (topic.game) return GAMES[topic.game].run(run);
  quiz(run, shuffle(pool(topic, ctx)).slice(0, 10), topic);
}

// Trắc nghiệm chung cho mọi chủ đề không dùng game có sẵn
function quiz(ctx, items, topic) {
  const { root, course } = ctx;
  const skillOf = topic.id === 'intonation' ? 'listening' : topic.listen || ['plural_s', 'past_ed', 'stress'].includes(topic.id) ? 'listening' : 'grammar';
  let i = 0;
  function show() {
    if (i >= items.length) return ctx.finish();
    const it = items[i];
    const fb = h('div');
    const opts = h('div', { class: `choices ${it.options.length === 2 ? 'two' : ''}` });
    const optLang = it.optLang === 'vi' || it.optLang === 'ipa' ? undefined : (it.optLang || course);
    for (const o of shuffle(it.options)) add(opts, h('button', { class: 'choice', lang: optLang, onclick: (e) => {
      const ok = o === it.answer;
      for (const b of opts.children) { b.disabled = true; if (b.textContent === it.answer) b.classList.add('right'); }
      if (!ok) e.currentTarget.classList.add('retry');
      ctx.report(ok, { prompt: it.listen ? `Nghe: ${it.options.join(' / ')}` : it.prompt, answer: o, expected: it.answer, skill: skillOf });
      add(fb, feedback(ok ? 'right' : 'retry', `${ok ? 'Đúng! ' : ''}${it.why_vi || ''}`),
        it.speakAll ? h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap', margin: '8px 0' } }, ...it.speakAll.map((w) => h('button', { class: 'btn secondary pill-shape', onclick: () => say(w, course) }, icon('volume'), w))) : null,
        h('button', { class: 'btn primary block', onclick: () => { i++; show(); } }, 'Tiếp', icon('arrowRight')));
      if (it.speak) say(it.speak, course);
    } }, o));
    fill(root, h('p', { class: 'muted small' }, `Câu ${i + 1}/${items.length}`),
      it.listen
        ? h('div', {}, h('p', {}, 'Nghe rồi chọn từ đúng.'), h('div', { class: 'row', style: { gap: '8px' } },
            h('button', { class: 'btn primary pill-shape', onclick: () => say(it.listen, course) }, icon('volume'), 'Nghe'),
            h('button', { class: 'btn secondary pill-shape', onclick: () => say(it.listen, course, true) }, icon('slow'), 'Nghe chậm')))
        : h('p', { lang: it.promptLang === 'vi' ? undefined : course, style: { fontSize: it.prompt.length > 30 ? '1.05rem' : '1.4rem', fontWeight: 700, textAlign: 'center' } }, it.prompt),
      it.context ? h('p', { class: 'small muted', style: { textAlign: 'center' } }, it.context) : null,
      it.readAloud ? h('p', { class: 'small', style: { textAlign: 'center' } }, 'Đọc to câu này trước, rồi chọn ngữ điệu đúng.') : null,
      opts, fb);
    if (it.listen) setTimeout(() => say(it.listen, course), 300);
  }
  if (items.length < MIN_ITEMS) return fill(root, h('p', {}, 'Chưa đủ câu cho chủ đề này. Học thêm rồi quay lại nhé.'));
  show();
}
