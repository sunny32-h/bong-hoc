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
});
