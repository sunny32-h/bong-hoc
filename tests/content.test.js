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
    test(`${c}: course.json có 4 cấp A1–B2, mỗi cấp 12–16 unit, id không trùng`, async () => {
      const cj = await json(`courses/${c}/course.json`);
      eq(cj.levels.map((l) => l.id), ['A1', 'A2', 'B1', 'B2']);
      for (const lv of cj.levels) {
        const n = lv.units.length;
        assert(n >= 12 && n <= 16, `${lv.id} có ${n} unit`);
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
      const all = [...(d.verbpos || []), ...(d.minpairs || []), ...(d.tenses || [])];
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
      assert(!errs.length, errs.join('\n'));
    });
  }
});

