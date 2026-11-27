// Mô-đun Cầu nối Anh–Đức: từ đồng gốc theo quy luật đổi âm, từ dễ nhầm, so sánh cấu trúc câu, luyện tập.
// Chỉ hiện mục đã kiểm chứng (status "verified"). Giảng bằng tiếng Việt, không đưa vào hàng đợi ôn của khóa nào.
import { h, fill, add, shuffle, sample, shuffleChoices } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { store, courseData, commit } from '../store.js';
import { backHeader, feedback, say } from '../ui/widgets.js';
import { flatUnits } from '../core/content.js';
import { bridgeUnlocked, bridgeMissing } from '../core/extras.js';
import { confetti } from '../ui/fx.js';
import { gainHoney } from '../ui/reward.js';
import { sfx } from '../ui/sound.js';

let cached;
export async function loadBridge() {
  cached ||= fetch('bridge/bridge.json').then((r) => r.json());
  return cached;
}

const ok = (x) => x.status === 'verified';
const listen = (text, course) => h('button', { class: 'icon-btn', type: 'button', 'aria-label': `Nghe: ${text}`, onclick: () => say(text, course) }, icon('volume'));
const flag = (c) => h('span', { class: `pill ${c}`, style: { minWidth: '36px', justifyContent: 'center' } }, c.toUpperCase());

// Câu hỏi luyện tập (hàm thuần, có test)
export function bridgeQuiz(data, n = { cog: 4, ff: 4, st: 3 }) {
  const pairs = data.cognates.groups.flatMap((g) => g.pairs.filter(ok).map((p) => ({ ...p, group: g })));
  const ffs = data.falseFriends.items.filter(ok);
  const qs = [];
  for (const p of sample(pairs, n.cog)) {
    const wrong = sample(pairs.filter((x) => x.en !== p.en), 3).map((x) => x.en);
    qs.push({ q_vi: 'Từ tiếng Anh nào cùng gốc với từ này?', prompt: p.de, lang: 'de', optLang: 'en', options: [p.en, ...wrong], answer: 0, why_vi: `${p.de} ↔ ${p.en}. ${p.group.title_vi}: ${p.group.rule_vi}` });
  }
  for (const f of sample(ffs, n.ff)) {
    const others = sample(ffs.filter((x) => x !== f && x.meaning_vi !== f.trap_meaning_vi), 2).map((x) => x.meaning_vi);
    qs.push({ q_vi: 'Trong tiếng ĐỨC, từ này nghĩa là gì?', prompt: f.de, lang: 'de', optLang: 'vi', options: [...new Set([f.meaning_vi, f.trap_meaning_vi, ...others])], answer: 0, why_vi: `${f.de} = ${f.meaning_vi}. Còn "${f.trap}" tiếng Anh = ${f.trap_meaning_vi} (tiếng Đức: ${f.de_for_trap}).` });
  }
  for (const s of sample(data.structures.items.filter((x) => x.quiz), n.st)) qs.push({ ...s.quiz, lang: 'de', optLang: s.quiz.options.some((o) => /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i.test(o)) ? 'vi' : 'de' });
  return shuffle(qs).map((q) => shuffleChoices(q));
}

export async function bridgeScreen(view, { args }) {
  const [section = 'home'] = args;
  const data = await loadBridge();
  const en = await courseData('en');
  const enUnits = flatUnits(en.course);
  const s = store.state;
  add(view, backHeader(data.title_vi, section === 'home' ? '#/home' : '#/bridge'));
  const area = h('div', { class: 'stack' });
  add(view, area);

  if (!bridgeUnlocked(s, enUnits)) {
    const miss = bridgeMissing(s, enUnits);
    fill(area, h('div', { class: 'card' }, h('div', { class: 'row' }, icon('lock'), h('h2', { style: { margin: 0 } }, 'Chưa mở')),
      h('p', {}, data.intro_vi), h('p', { style: { fontWeight: 700 } }, 'Cần thêm:'),
      h('ul', {}, miss.map((m) => h('li', {}, m))),
      h('p', { class: 'small muted' }, 'Mô-đun này dùng để hiểu sâu khi đã có nền ở cả hai thứ tiếng, nên mở muộn một chút để không bị nhiễu.')));
    return;
  }

  if (section === 'home') {
    const best = s.extras?.bridge?.best;
    fill(area, h('div', { class: 'card' }, h('p', {}, data.intro_vi)),
      ...[
        ['cognates', 'sparkle', data.cognates.title_vi, 'Quy luật đổi âm để đoán nghĩa'],
        ['false', 'target', data.falseFriends.title_vi, 'Gift, bekommen, also, Chef…'],
        ['structures', 'list', data.structures.title_vi, 'Vị trí động từ, câu hỏi, quá khứ…'],
        ['quiz', 'gamepad', 'Luyện tập', best != null ? `Điểm cao nhất: ${Math.round(best * 100)}%` : 'Trộn cả ba phần'],
      ].map(([id, ic, t, d]) => h('a', { class: 'card soft row', href: `#/bridge/${id}`, style: { textDecoration: 'none', color: 'inherit', gap: '12px' } },
        icon(ic), h('div', {}, h('b', {}, t), h('div', { class: 'small muted' }, d)))));
    return;
  }

  if (section === 'cognates') {
    fill(area, h('div', { class: 'card' }, h('h2', {}, data.cognates.title_vi), h('p', {}, data.cognates.intro_vi)),
      ...data.cognates.groups.map((g) => {
        const pairs = g.pairs.filter(ok);
        if (!pairs.length) return null;
        return h('section', { class: 'card' }, h('h3', {}, g.title_vi), h('p', { class: 'small' }, g.rule_vi),
          h('div', { class: 'pair-grid' },
            h('div', { class: 'pair-head' }, flag('de'), h('span', { class: 'small muted' }, 'Đức')), h('div', { class: 'pair-head' }, flag('en'), h('span', { class: 'small muted' }, 'Anh')),
            ...pairs.flatMap((p) => [
              h('div', { class: 'pair-cell' }, h('b', { lang: 'de' }, p.de), listen(p.de, 'de')),
              h('div', { class: 'pair-cell' }, h('b', { lang: 'en' }, p.en), listen(p.en, 'en'))])));
      }),
      h('p', { class: 'small muted' }, 'Mỗi cặp đã đối chiếu 2 nguồn: phần từ nguyên của DWDS và của en.wiktionary.'));
    return;
  }

  if (section === 'false') {
    fill(area, h('div', { class: 'card' }, h('h2', {}, data.falseFriends.title_vi), h('p', {}, data.falseFriends.intro_vi)),
      ...data.falseFriends.items.filter(ok).map((f) => h('section', { class: 'card' },
        h('div', { class: 'row', style: { gap: '6px' } }, flag('de'), h('h3', { lang: 'de', style: { margin: 0 } }, f.de), listen(f.de, 'de')),
        h('p', {}, h('b', {}, 'Nghĩa: '), f.meaning_vi),
        h('p', { class: 'small', lang: 'de' }, f.ex_de, ' ', listen(f.ex_de, 'de')), h('p', { class: 'small muted' }, f.ex_vi),
        h('div', { class: 'feedback info' }, icon('info'), h('div', {},
          h('b', {}, 'Bẫy: '), h('span', { lang: 'en' }, `"${f.trap}"`), ` tiếng Anh nghĩa là ${f.trap_meaning_vi}. Muốn nói ý đó bằng tiếng Đức: `,
          h('b', { lang: 'de' }, f.de_for_trap), '.')),
        f.note_vi ? h('p', { class: 'small muted' }, f.note_vi) : null)));
    return;
  }

  if (section === 'structures') {
    fill(area, h('div', { class: 'card' }, h('h2', {}, data.structures.title_vi), h('p', {}, data.structures.intro_vi)),
      ...data.structures.items.map((it) => h('section', { class: 'card' }, h('h3', {}, it.title_vi), h('p', {}, it.explain_vi),
        h('div', { class: 'stack' }, it.pairs.map((p) => h('div', { class: 'card soft' },
          h('div', { class: 'row', style: { gap: '6px' } }, flag('en'), h('span', { lang: 'en' }, p.en), listen(p.en, 'en')),
          h('div', { class: 'row', style: { gap: '6px', marginTop: '4px' } }, flag('de'), h('b', { lang: 'de' }, p.de), listen(p.de, 'de')),
          h('p', { class: 'small muted', style: { margin: '6px 0 0' } }, p.note_vi)))))));
    return;
  }

  if (section === 'quiz') {
    const qs = bridgeQuiz(data);
    let i = 0, right = 0;
    const card = h('div', { class: 'card' });
    fill(area, card);
    const show = () => {
      if (i >= qs.length) {
        const score = right / qs.length;
        s.extras ||= {};
        s.extras.bridge = { best: Math.max(s.extras.bridge?.best || 0, score), last: score };
        commit();
        if (right) gainHoney(right, card);
        if (score >= 0.8) { confetti(); sfx('win'); }
        fill(card, h('h2', {}, `${right}/${qs.length} câu đúng`),
          h('p', {}, score >= 0.8 ? 'Giỏi lắm! Mày đã nắm được chỗ giống và khác của hai thứ tiếng.' : 'Đọc lại phần giải thích rồi thử lại nhé.'),
          h('div', { class: 'stack' }, h('button', { class: 'btn primary block', onclick: () => location.reload() }, icon('retry'), 'Làm lại'),
            h('a', { class: 'btn secondary block', href: '#/bridge' }, 'Về Cầu nối')));
        return;
      }
      const q = qs[i];
      const fb = h('div');
      const opts = h('div', { class: 'choices' });
      q.options.forEach((o, oi) => add(opts, h('button', { class: 'choice', lang: q.optLang, onclick: (e) => {
        const good = oi === q.answer;
        if (good) right++;
        for (const b of opts.children) b.disabled = true;
        opts.children[q.answer].classList.add('right');
        if (!good) e.currentTarget.classList.add('retry');
        add(fb, feedback(good ? 'right' : 'retry', `${good ? 'Đúng! ' : ''}${q.why_vi}`),
          h('button', { class: 'btn primary block', onclick: () => { i++; show(); } }, 'Tiếp', icon('arrowRight')));
      } }, o)));
      fill(card, h('p', { class: 'muted small' }, `Câu ${i + 1}/${qs.length}`), h('p', { style: { fontWeight: 800 } }, q.q_vi),
        q.prompt ? h('p', { lang: q.lang, style: { fontSize: '1.4rem', fontWeight: 800 } }, q.prompt, ' ', listen(q.prompt, q.lang)) : null,
        opts, fb);
    };
    show();
    return;
  }
  throw new Error('Không tìm thấy mục này.');
}
