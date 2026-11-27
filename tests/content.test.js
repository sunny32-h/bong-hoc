import { group, test, assert, eq } from './harness.js';
import { validateUnit, crossLanguageLeaks, crossUnitDuplicates } from '../tools/validate.js';
import { flatUnits } from '../app/core/content.js';
import { GAMES, gamesFor } from '../app/games/index.js';
import { LANGS } from '../app/lang/index.js';

export const contentWarnings = [];

async function json(p) {
  const r = await fetch(p, { cache: 'no-store' });
  if (!r.ok) throw new Error(`không tải được ${p}`);
  return r.json();
}

group('Nội dung khóa học', () => {
  for (const c of ['de', 'en']) {
    test(`${c}: course.json có 6 cấp A1–C2, mỗi cấp 12–16 unit (C2: 10), id không trùng`, async () => {
      const cj = await json(`courses/${c}/course.json`);
      eq(cj.levels.map((l) => l.id), ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']);
      for (const lv of cj.levels) {
        const n = lv.units.length;
        assert(lv.id === 'C2' ? n === 10 : n >= 12 && n <= 16, `${lv.id} có ${n} unit`);
      }
      const ids = flatUnits(cj).map((u) => u.id);
      eq(new Set(ids).size, ids.length, 'id unit trùng');
    });
    test(`${c}: mọi unit có nội dung đều qua script kiểm tra`, async () => {
      const cj = await json(`courses/${c}/course.json`);
      const avail = flatUnits(cj).filter((u) => u.available);
      assert(avail.length >= 1, 'chưa có unit nào');
      const errs = [];
      for (const m of avail) {
        const u = await json(`courses/${c}/${m.file}`);
        eq(u.id, m.id, 'id trong file khác course.json');
        const r = validateUnit(u);
        errs.push(...r.errors);
        contentWarnings.push(...r.warnings);
        const leaks = crossLanguageLeaks(u);
        if (leaks.length) errs.push(`${u.id}: nghi trộn ngôn ngữ: ${leaks.join(' | ')}`);
      }
      assert(!errs.length, errs.join('\n'));
    });
    test(`${c}: không có từ trùng giữa các unit`, async () => {
      const cj = await json(`courses/${c}/course.json`);
      const units = [];
      for (const m of flatUnits(cj).filter((u) => u.available)) units.push(await json(`courses/${c}/${m.file}`));
      const d = crossUnitDuplicates(units);
      assert(!d.length, d.join('\n'));
    });
  }
  for (const c of ['de', 'en']) {
    test(`${c}: đề thi thử cuối cấp hợp lệ`, async () => {
      const cj = await json(`courses/${c}/course.json`);
      const errs = [];
      for (const lv of cj.levels.filter((l) => l.levelTest)) {
        const t = await json(`courses/${c}/${lv.levelTest}`);
        if (!(t.pass > 0 && t.pass <= 1)) errs.push(`${lv.id}: ngưỡng đạt lạ`);
        const kinds = t.sections.map((x) => x.skill);
        for (const k of ['listening', 'reading', 'writing', 'speaking']) if (!kinds.includes(k)) errs.push(`${lv.id}: thiếu phần ${k}`);
        for (const sec of t.sections) {
          for (const [i, q] of (sec.items || []).entries()) {
            if (!(q.answer >= 0 && q.answer < q.options.length)) errs.push(`${lv.id} ${sec.id} câu ${i + 1}: đáp án ngoài lựa chọn`);
            if (sec.skill === 'listening' && !q.audio) errs.push(`${lv.id} ${sec.id} câu ${i + 1}: thiếu audio`);
          }
          if (sec.form) for (const f of sec.form.fields) if (!f.answer?.length) errs.push(`${lv.id}: ô ${f.label} thiếu đáp án`);
          if (sec.skill === 'writing') {
            const tasks = sec.tasks || (sec.task ? [sec.task] : []);
            if (!tasks.length) errs.push(`${lv.id}: phần Viết không có bài viết`);
            for (const tk of tasks) if (!tk.prompt_vi || !tk.sample || !tk.checklist_vi?.length) errs.push(`${lv.id}: bài viết thiếu đề / bài mẫu / checklist`);
          }
          if (sec.skill === 'speaking' && !sec.parts?.length) errs.push(`${lv.id}: phần Nói không có câu hỏi`);
        }
      }
      assert(!errs.length, errs.join('\n'));
    });
  }
  test('mỗi khóa có đủ 7 dạng game chung + ít nhất 1 game riêng', () => {
    for (const L of Object.values(LANGS)) {
      const g = gamesFor(L);  // không truyền unit: liệt kê mọi game của khóa
      for (const k of ['match', 'build', 'gap', 'dictation', 'dialogue', 'fix', 'boss']) assert(g.includes(k), `${L.code} thiếu ${k}`);
      assert(g.some((k) => GAMES[k].only === L.code), `${L.code} thiếu game riêng`);
    }
  });
  test('từ đồng gốc Buch/book được gắn cùng nhóm ở hai khóa', async () => {
    const d = await json('courses/de/a1/u04.json');
    const e = await json('courses/en/a1/u04.json');
    eq(d.vocab.find((v) => v.lemma === 'Buch').cognate_group, e.vocab.find((v) => v.lemma === 'book').cognate_group);
  });
  for (const c of ['de', 'en']) {
    test(`${c}: bài luyện riêng (drills.json) hợp lệ`, async () => {
      const cj = await json(`courses/${c}/course.json`);
      const ids = new Set(flatUnits(cj).map((u) => u.id));
      const d = await json(`courses/${c}/drills.json`);
      const errs = [];
      const all = [...(d.verbpos || []), ...(d.minpairs || []), ...(d.tenses || []), ...(d.collocations || [])];
      assert(all.length >= 20, 'quá ít câu luyện');
      for (const x of all) if (!ids.has(x.from)) errs.push(`from lạ: ${x.from}`);
      for (const x of d.verbpos || []) {
        if (!(x.slot >= 0 && x.slot <= x.words.length)) errs.push(`vị trí sai: ${x.words.join(' ')}`);
        if (!x.why_vi) errs.push(`thiếu giải thích: ${x.words.join(' ')}`);
      }
      for (const x of d.minpairs || []) if (x.pair.length !== 2 || !x.ipa || x.ipa.some((i) => !i)) errs.push(`cặp âm thiếu IPA: ${x.pair}`);
      for (const x of d.tenses || []) {
        if (!x.options.includes(x.answer)) errs.push(`đáp án ngoài lựa chọn: ${x.text}`);
        if (new Set(x.options).size !== x.options.length) errs.push(`lựa chọn trùng: ${x.text}`);
        if (x.text.split('___').length - 1 !== x.answer.split(' … ').length) errs.push(`số chỗ trống không khớp: ${x.text}`);
      }
      const { TENSES } = await import('../app/games/drills.js');
      for (const x of d.tenses || []) if (!TENSES[x.tense]) errs.push(`thì lạ: ${x.tense}`);
      for (const x of d.collocations || []) {
        if (!x.gap.includes('___') || !x.options.includes(x.answer) || new Set(x.options).size !== x.options.length) errs.push(`collocation lỗi: ${x.gap}`);
        if (!x.ex || !x.vi) errs.push(`collocation thiếu ví dụ/nghĩa: ${x.gap}`);
      }
      if (c === 'en') assert((d.collocations || []).length >= 15, 'quá ít collocation');
      assert(!errs.length, errs.join('\n'));
    });
  }
  test('Cầu nối Anh–Đức: dữ liệu hợp lệ, chỉ dùng mục đã kiểm chứng', async () => {
    const d = await json('bridge/bridge.json');
    const pairs = d.cognates.groups.flatMap((g) => g.pairs);
    const ok = pairs.filter((p) => p.status === 'verified');
    assert(ok.length >= 30, `mới có ${ok.length} cặp đồng gốc đã kiểm chứng`);
    for (const p of ok) assert((p.refs || []).length >= 2, `${p.de}/${p.en} thiếu nguồn`);
    for (const f of d.falseFriends.items) {
      assert(f.status === 'verified' && f.refs.length >= 2, `${f.de} chưa kiểm chứng`);
      for (const k of ['de', 'meaning_vi', 'trap', 'trap_meaning_vi', 'de_for_trap', 'ex_de', 'ex_vi']) assert(f[k], `${f.de} thiếu ${k}`);
    }
    for (const it of d.structures.items) {
      assert(it.pairs.length >= 2 && it.quiz, `${it.id} thiếu ví dụ hoặc câu luyện`);
      assert(it.quiz.answer >= 0 && it.quiz.answer < it.quiz.options.length, `${it.id}: đáp án lạ`);
    }
    const { bridgeQuiz } = await import('../app/screens/bridge.js');
    for (let k = 0; k < 10; k++) for (const q of bridgeQuiz(d)) {
      assert(q.options[q.answer] !== undefined && new Set(q.options).size === q.options.length, `câu luyện lỗi: ${q.prompt || q.q_vi}`);
    }
  });
  test('Tiếng Anh du lịch: 8 gói đủ phần', async () => {
    const d = await json('courses/en/travel.json');
    eq(d.packs.length, 8);
    for (const p of d.packs) {
      assert(p.phrases.length >= 8, `${p.id}: ít câu mẫu`);
      assert(p.model?.text && p.model?.vi, `${p.id}: thiếu bài mẫu`);
      assert(p.task?.checklist_vi?.length && p.task.sample, `${p.id}: thiếu bài tự luyện`);
      for (const t of p.dialogue.turns) if (t.choose) assert(t.choose.filter((c) => c.ok).length === 1, `${p.id}: hội thoại phải có đúng 1 câu đúng mỗi lượt`);
    }
  });
  test('Luyện điểm yếu: dữ liệu hợp lệ, phát âm đã kiểm chứng', async () => {
    const de = await json('courses/de/weak.json'), en = await json('courses/en/weak.json');
    for (const x of [...de.minpairs, ...de.sz]) assert(x.status === 'verified' && x.refs.length >= 2, `${x.pair || x.word} chưa đối chiếu 2 nguồn`);
    // Quy tắc ß/ss phải khớp IPA: trước ß là nguyên âm dài hoặc nguyên âm đôi
    for (const x of de.sz) { const pre = x.ipa.slice(0, x.ipa.indexOf('s')); assert(/ː$|ɪ̯$/.test(pre) === x.word.includes('ß'), `${x.word} ${x.ipa}`); }
    assert(de.siedu.every((x) => ['du', 'Sie'].includes(x.answer)));
    assert(en.intonation.length >= 10 && en.intonation.every((x) => x.options.includes(x.answer) && x.why_vi && x.from), 'ngữ điệu: dữ liệu lỗi');
    for (const x of [...de.sieduForms, ...en.articles, ...en.prepositions]) assert(x.answer >= 0 && x.answer < x.options.length && x.q.includes('___') && x.why_vi, x.q);
    // Đuôi -s ghi trong bài phải khớp cách tính từ IPA đã kiểm chứng
    const { sEnding } = await import('../app/core/weak.js');
    const cj = await json('courses/en/course.json');
    const bad = [];
    for (const u of flatUnits(cj).filter((x) => x.available)) {
      const unit = await json(`courses/en/${u.file}`);
      for (const v of unit.vocab) if (v.pos === 'noun' && v.plural_sound && !v.irregular && !v.lemma.includes(' ') && [v.lemma + 's', v.lemma + 'es'].includes(v.plural) && sEnding(v.ipa.us).replace('ɪ', 'i') !== v.plural_sound) bad.push(v.lemma);
    }
    assert(!bad.length, `đuôi -s lệch IPA: ${bad.join(', ')}`);
  });
  test('IELTS: dữ liệu làm quen đề hợp lệ', async () => {
    const d = await json('courses/en/ielts.json');
    eq(d.format.length, 4);
    eq(d.criteria.writing.length, 4); eq(d.criteria.speaking.length, 4);
    for (const it of d.reading_tfng.items) assert(['TRUE', 'FALSE', 'NOT GIVEN'].includes(it.answer), it.statement);
    assert(d.speaking1.length && d.speaking2.length && d.writing2.outline.length === 4);
    assert(d.choose?.academic_vi && d.choose?.general_vi, 'thiếu phần Academic hay General');
    eq(d.format_gt.length, 2);
    assert(!JSON.stringify(d.format_gt).includes('Cần kiểm lại'), 'General Training đã đối chiếu 2 nguồn');
    const words = (t) => t.trim().split(/\s+/).length;
    assert(words(d.writing1_ac.sample) >= 150 && words(d.writing1_gt.sample) >= 150, 'bài mẫu Task 1 phải ≥ 150 từ');
    for (const x of d.writing1_ac.chart.series) eq(x.values.length, d.writing1_ac.chart.years.length);
    assert(d.speaking3.topics.length >= 2 && d.speaking3.topics.every((t) => t.questions.length >= 3));
    const m = d.mock;
    eq(m.listening.parts.flatMap((p) => p.items).length, 10);
    eq(m.reading.items.length, 10);
    for (const it of [...m.listening.parts.flatMap((p) => p.items), ...m.reading.items]) {
      if (it.type === 'type') assert(it.answer?.length, 'thiếu đáp án');
      else if (it.type === 'tfng') assert(['TRUE', 'FALSE', 'NOT GIVEN'].includes(it.answer));
      else assert(it.answer >= 0 && it.answer < it.options.length && new Set(it.options).size === it.options.length, 'trắc nghiệm lỗi');
    }
    for (const it of m.listening.parts[0].items) assert(it.answer.some((a) => m.listening.parts[0].audio.toLowerCase().includes(a.toLowerCase())), `đáp án "${it.answer[0]}" không có trong bài nghe`);
    for (const it of m.reading.items.filter((x) => x.type === 'type')) assert(m.reading.passage.includes(it.answer[0]), `"${it.answer[0]}" không có trong bài đọc`);
    const { mockTypedOk } = await import('../app/screens/ielts.js');
    assert(mockTypedOk('Central Market', ['central market']) && mockTypedOk('35', ['35']) && !mockTypedOk('Fletch', ['Fletcher']), 'chấm câu tự gõ');
  });
});

