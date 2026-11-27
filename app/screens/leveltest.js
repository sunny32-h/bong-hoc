// Thi thử cuối cấp: Nghe, Đọc (chấm tự động), Viết (phiếu chấm tự động + bài viết tự chấm), Nói (thu âm, tự chấm).
import { h, fill, add } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { store, courseData, commit, studied, addXp, skill, today, startTimer } from '../store.js';
import { getLang, LANGS } from '../lang/index.js';
import { backHeader, feedback, say, mascotSays } from '../ui/widgets.js';
import { grade } from '../core/grading.js';
import { recorderSupported, record, MAX_SECONDS } from '../core/recorder.js';
import { flatUnits } from '../core/content.js';
import { confetti } from '../ui/fx.js';

const MAX_PLAYS = 2;

export function levelScore(auto) {
  const total = auto.reduce((a, s) => a + s.total, 0);
  const right = auto.reduce((a, s) => a + s.right, 0);
  return total ? right / total : 0;
}

export async function leveltestScreen(view, { args }) {
  const [course, levelId] = args;
  store.state.activeCourse = course;
  const L = getLang(course);
  const data = await courseData(course);
  const lv = data.course.levels.find((x) => x.id === levelId);
  if (!lv?.levelTest) throw new Error('Cấp này chưa có bài thi thử.');
  const test = await (await fetch(`courses/${course}/${lv.levelTest}`)).json();
  startTimer(course);
  const cs = store.state.courses[course];
  const units = flatUnits(data.course).filter((u) => u.level === levelId);
  const left = units.filter((u) => !cs.units[u.id]?.passed).length;

  add(view, backHeader(test.title_vi, '#/path'));
  const area = h('div', { class: 'card' });
  add(view, area);
  const results = { auto: [], self: {} };
  let s = 0;

  fill(area,
    h('p', {}, test.note_vi),
    left ? h('div', { class: 'banner' }, icon('info'), h('div', { class: 'small' }, `Mày còn ${left} unit của cấp ${levelId} chưa qua. Vẫn làm thử được, nhưng nên học xong trước.`)) : null,
    h('ul', {}, test.sections.map((x) => h('li', {}, x.title))),
    h('p', { class: 'small muted' }, `Đạt khi phần chấm tự động (Nghe, Đọc, điền phiếu) từ ${Math.round(test.pass * 100)}%.`),
    h('button', { class: 'btn primary block', onclick: () => section() }, 'Bắt đầu'));

  function section() {
    if (s >= test.sections.length) return end();
    const sec = test.sections[s];
    if (sec.items) return mcSection(sec);
    if (sec.form) return writingSection(sec);
    return speakingSection(sec);
  }
  const nextSection = () => { s++; section(); };

  function mcSection(sec) {
    let i = 0, right = 0;
    const one = () => {
      if (i >= sec.items.length) {
        results.auto.push({ id: sec.id, right, total: sec.items.length });
        skill(course, sec.skill, right, sec.items.length);
        return nextSection();
      }
      const it = sec.items[i];
      const fb = h('div');
      let plays = 0;
      const playBtn = it.audio ? h('button', { class: 'btn secondary pill-shape', onclick: (e) => {
        if (plays >= MAX_PLAYS) return;
        plays++;
        say(it.audio, course);
        if (plays >= MAX_PLAYS) { e.currentTarget.disabled = true; e.currentTarget.lastChild.textContent = 'Đã nghe 2 lần'; }
      } }, icon('volume'), h('span', {}, `Nghe (tối đa ${MAX_PLAYS} lần)`)) : null;
      const opts = h('div', { class: 'choices' });
      it.options.forEach((o, oi) => add(opts, h('button', { class: 'choice', lang: course, onclick: (e) => {
        for (const b of opts.children) b.disabled = true;
        const ok = oi === it.answer;
        if (ok) right++;
        e.currentTarget.classList.add(ok ? 'right' : 'retry');
        opts.children[it.answer].classList.add('right');
        add(fb, feedback(ok ? 'right' : 'retry', ok ? 'Đúng!' : `Đáp án: ${it.options[it.answer]}`),
          h('button', { class: 'btn primary block', onclick: () => { i++; one(); } }, 'Tiếp', icon('arrowRight')));
      } }, o)));
      fill(area, h('p', { class: 'pill' }, sec.title), h('p', { class: 'muted small' }, `${sec.intro_vi} · Câu ${i + 1}/${sec.items.length}`),
        it.passage ? h('p', { class: 'card soft', lang: course }, it.passage) : null, playBtn,
        h('p', { style: { fontWeight: 800, marginTop: '12px' } }, it.q_vi), opts, fb);
    };
    one();
  }

  function writingSection(sec) {
    const inputs = sec.form.fields.map((f) => h('input', { class: 'input', lang: course, autocomplete: 'off', 'aria-label': f.label }));
    fill(area, h('p', { class: 'pill' }, sec.title), h('p', { class: 'muted small' }, sec.intro_vi),
      h('h3', {}, 'Phần 1: Điền phiếu'), h('p', {}, sec.form.intro_vi),
      sec.form.fields.map((f, k) => h('label', { class: 'field' }, h('span', { class: 'lbl', lang: course }, f.label), inputs[k])),
      h('button', { class: 'btn primary block', onclick: () => {
        let right = 0;
        sec.form.fields.forEach((f, k) => {
          const ok = grade(L, inputs[k].value, f.answer).score >= 1;
          if (ok) right++;
          inputs[k].disabled = true;
          inputs[k].style.borderColor = ok ? 'var(--sky)' : 'var(--retry-bg)';
          if (!ok) inputs[k].insertAdjacentElement('afterend', h('span', { class: 'small muted' }, `Đáp án: ${f.answer[0]}`));
        });
        results.auto.push({ id: 'form', right, total: sec.form.fields.length });
        task();
      } }, 'Chấm phiếu'));

    function task() {
      const ta = h('textarea', { class: 'input', rows: 6, lang: course, 'aria-label': 'Bài viết của mày', style: { minHeight: '140px' } });
      const boxes = sec.task.checklist_vi.map((c) => h('input', { type: 'checkbox' }));
      const words = h('span', { class: 'small muted' }, '0 từ');
      ta.addEventListener('input', () => { words.textContent = `${ta.value.trim().split(/\s+/).filter(Boolean).length} từ`; });
      add(area, h('h3', { style: { marginTop: '16px' } }, 'Phần 2: Viết tin nhắn'), h('p', {}, sec.task.prompt_vi), ta, words,
        h('details', {}, h('summary', { class: 'small' }, 'Xem bài mẫu (sau khi viết xong)'), h('p', { lang: course, class: 'small' }, sec.task.sample)),
        h('p', { style: { fontWeight: 800, marginTop: '12px' } }, 'Tự chấm: tick những điều bài của mày làm được'),
        sec.task.checklist_vi.map((c, k) => h('label', { class: 'row', style: { minHeight: '44px' } }, boxes[k], h('span', { class: 'small' }, c))),
        h('button', { class: 'btn primary block', onclick: () => {
          results.self.writing = boxes.filter((b) => b.checked).length / boxes.length;
          nextSection();
        } }, 'Sang phần Nói', icon('arrowRight')));
    }
  }

  function speakingSection(sec) {
    const boxes = sec.checklist_vi.map(() => h('input', { type: 'checkbox' }));
    fill(area, h('p', { class: 'pill' }, sec.title), h('p', { class: 'muted small' }, sec.intro_vi),
      sec.parts.map((p) => speakPart(p)),
      h('p', { style: { fontWeight: 800, marginTop: '12px' } }, 'Tự chấm phần Nói'),
      sec.checklist_vi.map((c, k) => h('label', { class: 'row', style: { minHeight: '44px' } }, boxes[k], h('span', { class: 'small' }, c))),
      h('button', { class: 'btn primary block', onclick: () => {
        results.self.speaking = boxes.filter((b) => b.checked).length / boxes.length;
        nextSection();
      } }, 'Xem kết quả', icon('arrowRight')));
  }

  function speakPart(p) {
    const audio = h('audio', { controls: true, hidden: true, style: { width: '100%' } });
    const status = h('span', { class: 'small muted' });
    let rec = null;
    const btn = h('button', { class: 'btn secondary pill-shape', disabled: !recorderSupported(), onclick: async () => {
      if (rec) return rec.stop();
      try {
        rec = await record({ onTick: (n) => (status.textContent = `Đang thu… ${n}/${MAX_SECONDS}s`) });
        btn.replaceChildren(icon('stop'), 'Dừng');
        audio.src = await rec.done; audio.hidden = false;
        rec = null; btn.replaceChildren(icon('mic'), 'Thu lại'); status.textContent = 'Nghe lại bài nói của mày:';
      } catch { rec = null; status.textContent = 'Không mở được micro.'; }
    } }, icon('mic'), 'Thu âm');
    return h('div', { style: { padding: '12px 0', borderBottom: '1px solid var(--lav-1)' } },
      h('b', {}, p.title_vi), h('p', { lang: course, style: { margin: '6px 0' } }, p.prompt), h('p', { class: 'small muted' }, p.prompt_vi),
      h('div', { class: 'row' }, btn, status), audio,
      h('details', {}, h('summary', { class: 'small' }, 'Xem câu mẫu'), h('p', { lang: course, class: 'small' }, p.sample, ' '),
        h('button', { class: 'btn ghost', onclick: () => say(p.sample, course) }, icon('volume'), 'Nghe mẫu')));
  }

  function end() {
    const score = levelScore(results.auto);
    const passed = score >= test.pass;
    const lvState = ((cs.levels ||= {})[levelId] ||= { best: 0, passed: false, attempts: 0 });
    lvState.attempts++;
    lvState.best = Math.max(lvState.best, score);
    if (passed) lvState.passed = true;
    lvState.last = { date: today(), score, writing: results.self.writing ?? null, speaking: results.self.speaking ?? null };
    addXp(course, passed ? 100 : 20);
    studied(course);
    commit();
    if (passed) confetti(120);
    const pct = (x) => (x === null || x === undefined ? '—' : `${Math.round(x * 100)}%`);
    fill(area,
      mascotSays(course, passed ? 'celebrate' : 'cheer', passed ? 'cheers' : 'comfort'),
      h('h2', { style: { marginTop: '16px' } }, passed ? `Đạt cấp ${levelId}!` : 'Chưa đạt lần này'),
      h('table', { class: 'gtable' }, h('tbody', {},
        results.auto.map((r) => h('tr', {}, h('th', {}, { form: 'Điền phiếu' }[r.id] || test.sections.find((x) => x.id === r.id)?.title || r.id), h('td', {}, `${r.right}/${r.total}`))),
        h('tr', {}, h('th', {}, 'Viết (tự chấm)'), h('td', {}, pct(results.self.writing))),
        h('tr', {}, h('th', {}, 'Nói (tự chấm)'), h('td', {}, pct(results.self.speaking))))),
      h('p', { style: { marginTop: '12px' } }, `Điểm chấm tự động: ${Math.round(score * 100)}% (cần ${Math.round(test.pass * 100)}%).`),
      h('p', { class: 'small muted' }, 'Phần Viết và Nói tự chấm chỉ để mày tự theo dõi. Khi đi thi thật, nên nhờ giáo viên chấm vài bài.'),
      h('a', { class: 'btn primary block', href: '#/path' }, 'Về Lộ trình'));
  }
}
