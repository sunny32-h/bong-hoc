// Màn hình một unit: mục tiêu → từ vựng → ngữ pháp → nghe → đọc → nói → luyện tập → kiểm tra.
import { h, clear, fill, add, shuffleChoices } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { store, courseData, findUnit, commit, startTimer } from '../store.js';
import { LANGS } from '../lang/index.js';
import { backHeader, speakButtons, wordLabel, ipaText, feedback, say } from '../ui/widgets.js';
import { gamesFor, GAMES } from '../games/index.js';
import { recorderSupported, record, MAX_SECONDS } from '../core/recorder.js';
import { toast } from '../ui/fx.js';

const STEPS = [
  ['goal', 'Mục tiêu'], ['vocab', 'Từ vựng'], ['grammar', 'Ngữ pháp'], ['listen', 'Nghe'],
  ['read', 'Đọc'], ['speak', 'Nói'], ['practice', 'Luyện tập'], ['test', 'Kiểm tra'],
];

export async function unitScreen(view, { args, onCleanup }) {
  const [unitId, stepArg] = args;
  const course = unitId.split('-')[0];
  if (store.state.activeCourse !== course) store.state.activeCourse = course;
  await courseData(course);
  const unit = findUnit(course, unitId);
  if (!unit) throw new Error('Không tìm thấy unit này.');
  const L = LANGS[course];
  const us = (store.state.courses[course].units[unitId] ||= { best: 0, passed: false, attempts: 0 });
  us.seen ||= {};
  const step = STEPS.some(([k]) => k === stepArg) ? stepArg : 'goal';
  startTimer(course);

  add(view, backHeader(`${unit.level} · ${unit.title}`, '#/path'));
  const nav = h('div', { class: 'steps', role: 'tablist', 'aria-label': 'Các phần của unit' });
  for (const [k, label] of STEPS) {
    add(nav, h('button', {
      role: 'tab', 'aria-current': k === step ? 'step' : false, class: us.seen[k] ? 'done' : '',
      onclick: () => (location.hash = `#/unit/${unitId}/${k}`),
    }, label));
  }
  add(view, nav);
  const body = h('div');
  add(view, body);
  setTimeout(() => nav.querySelector('[aria-current="step"]')?.scrollIntoView({ inline: 'center', block: 'nearest' }), 50);

  const idx = STEPS.findIndex(([k]) => k === step);
  const nextBtn = (label = 'Tiếp tục') => {
    const n = STEPS[idx + 1];
    return h('button', { class: 'btn primary block', style: { marginTop: '12px' }, onclick: () => {
      us.seen[step] = true;
      if (step === 'vocab') us.learned = true;
      commit();
      location.hash = n ? `#/unit/${unitId}/${n[0]}` : '#/path';
    } }, label, icon('arrowRight'));
  };

  const renderers = {
    goal() {
      const fastLevels = store.state.settings.fastTrack[course] || [];
      add(body, h('div', { class: 'card' },
        h('h2', {}, unit.title_vi),
        // Từ B1: mục tiêu viết bằng ngôn ngữ đích, tiếng Việt nằm trong nút giải thích
        unit.can_do?.length
          ? [h('ul', { lang: course }, unit.can_do.map((c) => h('li', {}, c))),
            h('details', {}, h('summary', { class: 'small' }, 'Giải thích tiếng Việt'), h('ul', { class: 'small' }, unit.can_do_vi.map((c) => h('li', {}, c))))]
          : [h('p', { class: 'muted small' }, 'Học xong unit này, mày có thể:'), h('ul', {}, unit.can_do_vi.map((c) => h('li', {}, c)))],
        h('p', { class: 'small muted' }, `${unit.vocab.length} từ mới · 1 điểm ngữ pháp · nghe · đọc · nói · ${gamesFor(L, unit).length} game · kiểm tra (đạt từ 80%)`)));
      if (fastLevels.includes(unit.level) && !us.passed) {
        add(body, h('div', { class: 'card soft' },
          h('h3', {}, icon('zap'), ' Đi nhanh'),
          h('p', { class: 'small' }, 'Mày biết phần này rồi? Làm bài kiểm tra trước. Đạt từ 80% là xong unit, từ vựng vào hàng ôn với khoảng cách dài hơn. Câu sai sẽ vào Sổ lỗi.'),
          h('a', { class: 'btn secondary block', href: `#/test/${unitId}?fast=1` }, 'Kiểm tra trước')));
      }
      add(body, nextBtn('Học đầy đủ'));
    },

    vocab() {
      const card = h('div', { class: 'card' }, h('p', { class: 'muted small' }, course === 'de' ? 'Bấm loa để nghe. Danh từ tiếng Đức luôn học kèm der/die/das và số nhiều.' : 'Bấm loa để nghe. Chú ý a/an, đuôi số nhiều và đọc rõ âm cuối.'));
      for (const v of unit.vocab) {
        const meta = [];
        const POS_VI = { noun: 'danh từ', verb: 'động từ', adj: 'tính từ', adv: 'trạng từ', prep: 'giới từ', num: 'số', det: 'từ hạn định',
          conj: 'liên từ', interj: 'thán từ', modal: 'động từ khuyết thiếu', particle: 'tiểu từ', phrase: 'cụm từ', pron: 'đại từ' };
        if (!(course === 'de' && v.pos === 'noun')) meta.push(POS_VI[v.pos] || v.pos);
        if (course === 'de' && v.pos === 'noun') meta.push(v.no_plural ? 'không có số nhiều' : `số nhiều: ${v.plural}`);
        if (course === 'de' && v.pos === 'verb') meta.push(`er/sie ${v.praesens_3sg}`, `Perfekt: ${v.perfekt}`, ...(v.separable ? ['động từ tách'] : []), ...(v.reflexive ? ['phản thân'] : []));
        if (course === 'en' && v.pos === 'noun') {
          if (v.plural) meta.push(`số nhiều: ${v.plural}${v.irregular ? ' (bất quy tắc)' : ''}`);
          if (v.no_plural) meta.push('không đếm được');
          if (v.article) meta.push(`${v.article} ${v.lemma}`);
        }
        if (course === 'en' && v.pos === 'verb') meta.push(`he/she ${v.s3}`, `quá khứ: ${v.past}${v.irregular ? ' (bất quy tắc)' : ''}`);
        add(card, h('div', { class: 'vocab-item' },
          speakButtons(L.speakText(v), course, { compact: true }),
          h('div', { style: { flex: 1 } },
            h('div', { class: 'w', lang: course }, wordLabel(v, course)),
            ipaText(v),
            h('div', {}, v.meaning_vi, meta.length ? h('span', { class: 'small muted' }, ' · ' + meta.join(' · ')) : null),
            v.collocations?.length ? h('div', { class: 'small muted', lang: course }, 'Cụm hay gặp: ' + v.collocations.join(', ')) : null,
            v.examples.map((e) => h('div', { class: 'small', style: { marginTop: '4px' } },
              h('span', { lang: course }, e[course]), ' ', speakButtons(e[course], course, { compact: true }),
              h('div', { class: 'muted' }, e.vi))),
            v.tip_vi ? h('div', { class: 'small', style: { marginTop: '4px', color: 'var(--lav-text)' } }, 'Mẹo: ', v.tip_vi) : null)));
      }
      add(body, card, h('p', { class: 'small muted' }, 'Bấm "Tiếp tục" để đưa các từ này vào hàng ôn thẻ (tối đa ' + store.state.settings.newPerDay[course] + ' thẻ mới mỗi ngày).'), nextBtn());
    },

    grammar() {
      const g = unit.grammar;
      add(body, h('div', { class: 'card' },
        h('h2', {}, g.title || g.title_vi),
        // Từ B1: giải thích bằng ngôn ngữ đích; bản tiếng Việt chỉ hiện khi bấm "Giải thích tiếng Việt"
        g.explain?.length
          ? [g.explain.map((p) => h('p', { lang: course }, p)),
            h('details', { class: 'card soft' }, h('summary', {}, 'Giải thích tiếng Việt'), h('p', { class: 'small muted' }, g.title_vi), g.explain_vi.map((p) => h('p', { class: 'small' }, p)))]
          : g.explain_vi.map((p) => h('p', {}, p)),
        g.table ? h('div', { class: 'table-wrap' }, h('table', { class: 'gtable', lang: course },
          h('thead', {}, h('tr', {}, g.table.head.map((x) => h('th', { scope: 'col', lang: 'vi' }, x)))),
          h('tbody', {}, g.table.rows.map((r) => h('tr', {}, r.map((c, i) => (i === 0 ? h('th', { scope: 'row', lang: 'vi' }, c) : h('td', {}, c))))))))
          : null),
        g.explain?.length
          ? h('details', { class: 'card soft' }, h('summary', {}, 'So với tiếng Việt'), h('p', { class: 'small' }, g.compare_vi))
          : h('div', { class: 'card soft' }, h('h3', {}, 'So với tiếng Việt'), h('p', { class: 'small' }, g.compare_vi)),
        h('div', { class: 'card' }, h('h3', {}, 'Câu đúng'),
          g.correct.map((c) => h('div', { class: 'row between' }, h('span', { lang: course }, c), speakButtons(c, course, { compact: true })))),
        h('div', { class: 'card' }, h('h3', {}, 'Lỗi hay gặp'),
          g.wrong.map((w) => h('div', { style: { margin: '10px 0' } },
            h('div', { lang: course, style: { textDecoration: 'line-through', color: 'var(--text-2)' } }, w.text),
            h('div', { lang: course }, h('b', {}, w.fix)),
            h('div', { class: 'small muted' }, w.why_vi)))),
        nextBtn());
    },

    listen() { qa(unit.listening, true); },
    read() { qa(unit.reading, false); },

    speak() {
      const card = h('div', { class: 'card' },
        h('h2', {}, 'Nói theo (shadowing)'),
        h('p', { class: 'small muted' }, `Nghe mẫu → thu giọng mày (tối đa ${MAX_SECONDS} giây) → nghe lại và so sánh → tự chấm. Bản thu không được lưu lại.`));
      if (!recorderSupported()) add(card, feedback('info', 'Trình duyệt này không cho thu âm. Mày vẫn nghe mẫu và nói theo được.'));
      for (const s of unit.speaking.sentences) add(card, shadowRow(s));
      add(body, card, nextBtn());
    },

    practice() {
      const list = h('div', { class: 'grid2' });
      for (const g of gamesFor(L, unit)) {
        const info = GAMES[g];
        const best = us.games?.[g];
        add(list, h('a', { class: 'card', href: `#/game/${unitId}/${g}`, style: { textDecoration: 'none', color: 'inherit', marginBottom: 0 } },
          h('div', { style: { color: 'var(--lav-text)' } }, icon(info.icon)),
          h('b', { style: { display: 'block' } }, info.title),
          h('span', { class: 'small muted' }, info.desc),
          best !== undefined ? h('div', { class: 'small' }, icon('check'), ` ${Math.round(best * 100)}%`) : null));
      }
      add(body, h('p', { class: 'muted small' }, 'Chơi bao nhiêu game cũng được. Câu sai tự vào Sổ lỗi.'), list, nextBtn('Sang bài kiểm tra'));
    },

    test() {
      add(body, h('div', { class: 'card' },
        h('h2', {}, 'Bài kiểm tra cuối unit'),
        h('p', {}, `${unit.test.items.length} câu: từ vựng, ngữ pháp, nghe, đọc. Đạt từ 80% để mở unit sau.`),
        us.attempts ? h('p', { class: 'small muted' }, `Điểm cao nhất: ${Math.round(us.best * 100)}% · đã làm ${us.attempts} lần`) : null,
        h('a', { class: 'btn primary block', href: `#/test/${unitId}` }, 'Bắt đầu')));
    },
  };

  function qa(part, listening) {
    const showText = h('div', { hidden: listening });
    const card = h('div', { class: 'card' }, h('h2', {}, part.title_vi));
    if (listening) {
      const all = part.lines.map((l) => l.text).join(' ');
      add(card, h('p', { class: 'small muted' }, 'Nghe hội thoại trước, đừng nhìn chữ. Rồi trả lời câu hỏi.'),
        h('div', { class: 'row', style: { flexWrap: 'wrap' } },
          h('button', { class: 'btn primary pill-shape', onclick: () => playLines(part.lines, 1) }, icon('play'), 'Nghe cả bài'),
          h('button', { class: 'btn secondary pill-shape', onclick: () => playLines(part.lines, 0.7) }, icon('slow'), 'Nghe chậm')),
        h('button', { class: 'btn ghost', onclick: () => (showText.hidden = !showText.hidden) }, 'Hiện / ẩn lời thoại'));
      add(showText, ...part.lines.map((l) => h('div', { class: 'small', style: { margin: '6px 0' } },
        h('b', {}, l.speaker + ': '), h('span', { lang: course }, l.text), ' ', speakButtons(l.text, course, { compact: true }),
        h('div', { class: 'muted' }, l.vi))));
      void all;
    } else {
      add(card, h('p', { lang: course, style: { whiteSpace: 'pre-line', fontSize: '1.05rem' } }, part.text),
        h('details', {}, h('summary', { class: 'small' }, 'Xem bản dịch'), h('p', { class: 'small muted' }, part.vi)));
    }
    add(card, showText);
    const qs = h('div', { class: 'card' }, h('h3', {}, 'Câu hỏi'));
    part.questions.map((q0) => shuffleChoices(q0)).forEach((q, qi) => {
      const fb = h('div');
      const opts = h('div', { class: 'choices' });
      q.options.forEach((o, oi) => add(opts, h('button', { class: 'choice', lang: course, onclick: (e) => {
        const ok = oi === q.answer;
        for (const b of opts.children) b.disabled = true;
        e.currentTarget.classList.add(ok ? 'right' : 'retry');
        opts.children[q.answer].classList.add('right');
        fill(fb, feedback(ok ? 'right' : 'retry', ok ? 'Đúng!' : `Đáp án: ${q.options[q.answer]}`));
      } }, o)));
      add(qs, h('p', { style: { fontWeight: 700, marginTop: qi ? '14px' : 0 } }, `${qi + 1}. ${q.q_vi}`), opts, fb);
    });
    add(body, card, qs, nextBtn());
  }

  let stopPlay = false;
  onCleanup(() => { stopPlay = true; });
  function playLines(lines, rate) {
    stopPlay = false;
    let i = 0;
    const l = L.tts(store.state.settings);
    const playNext = () => {
      if (stopPlay || i >= lines.length) return;
      const u = new SpeechSynthesisUtterance(lines[i].text);
      u.lang = l; u.rate = rate;
      const v = speechSynthesis.getVoices().filter((x) => x.lang.replace('_', '-').toLowerCase().startsWith(l.slice(0, 2)));
      // hai người nói → hai giọng khác nhau nếu máy có
      if (v.length) u.voice = v[i % Math.min(2, v.length)];
      u.onend = () => { i++; setTimeout(playNext, 350); };
      speechSynthesis.speak(u);
    };
    speechSynthesis.cancel();
    if (!window.speechSynthesis) return toast('Trình duyệt không có giọng đọc.');
    playNext();
  }

  function shadowRow(s) {
    const audio = h('audio', { controls: true, hidden: true, style: { width: '100%', marginTop: '6px' } });
    const status = h('span', { class: 'small muted' });
    let rec = null;
    const recBtn = h('button', { class: 'btn secondary pill-shape', disabled: !recorderSupported(), onclick: async () => {
      if (rec) { rec.stop(); return; }
      try {
        rec = await record({ onTick: (n) => (status.textContent = `Đang thu… ${n}s`) });
        recBtn.replaceChildren(icon('stop'), 'Dừng');
        const url = await rec.done;
        rec = null;
        recBtn.replaceChildren(icon('mic'), 'Thu lại');
        status.textContent = 'Nghe lại giọng mày, so với mẫu:';
        audio.src = url; audio.hidden = false;
        rate.hidden = false;
      } catch (e) {
        rec = null;
        status.textContent = 'Không mở được micro. Kiểm tra quyền micro của trình duyệt.';
      }
    } }, icon('mic'), 'Thu giọng');
    const rate = h('div', { class: 'seg-ctrl', hidden: true, style: { marginTop: '6px' } },
      ['Chưa giống', 'Gần giống', 'Giống rồi'].map((t) => h('button', { 'aria-pressed': 'false', onclick: (e) => {
        for (const b of rate.children) b.setAttribute('aria-pressed', 'false');
        e.currentTarget.setAttribute('aria-pressed', 'true');
      } }, t)));
    return h('div', { style: { padding: '12px 0', borderBottom: '1px solid var(--lav-1)' } },
      h('div', { class: 'row between' }, h('b', { lang: course }, s.text), speakButtons(s.text, course)),
      h('div', { class: 'small muted' }, s.vi),
      h('div', { class: 'row', style: { marginTop: '8px' } }, recBtn, status), audio, rate);
  }

  renderers[step]();
  void say;
}
