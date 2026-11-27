// Luyện điểm yếu: các chủ đề lỗi hay gặp của người Việt, luôn mở, chỉ dùng nội dung đã học.
// Hàm thuần, có test. Dữ liệu câu: từ vựng của các unit đã qua (đã kiểm chứng 2 nguồn),
// courses/<khóa>/weak.json (cặp âm tiếng Đức có IPA đối chiếu 2 nguồn; câu tự viết) và drills.json.
import { unitRank, reached } from '../games/drills.js';

const GENDER_VI = { m: 'giống đực', f: 'giống cái', n: 'giống trung' };

// Chủ đề theo kế hoạch giai đoạn 0. kinds = loại lỗi trong Sổ lỗi thuộc chủ đề này.
export const TOPICS = {
  de: [
    { id: 'gender', title: 'Giống và mạo từ', desc: 'der, die hay das? Học danh từ luôn kèm mạo từ.', from: 'de-a1-u04', kinds: ['derdiedas', 'match'] },
    { id: 'compound', title: 'Từ ghép', desc: 'Giống của từ ghép theo từ CUỐI: der Bahnhof (der Hof).', from: 'de-a1-u04', kinds: [] },
    { id: 'kasus', title: 'Các cách (Kasus)', desc: 'den, dem, der… theo Akkusativ / Dativ.', from: 'de-a1-u05', game: 'kasus', kinds: ['kasus'] },
    { id: 'verbpos', title: 'Vị trí động từ', desc: 'Thứ 2 trong câu chính, cuối câu trong câu phụ.', from: 'de-a1-u06', game: 'verbpos', kinds: ['verbpos', 'build', 'fix'] },
    { id: 'caps', title: 'Viết hoa danh từ', desc: 'Mọi danh từ tiếng Đức viết hoa chữ đầu.', from: 'de-a1-u04', kinds: ['dictation', 'gap'] },
    { id: 'siedu', title: 'Sie và du', desc: 'Khi nào xưng Sie, khi nào du, và chia động từ theo đó.', from: 'de-a1-u01', kinds: [] },
    { id: 'vowels', title: 'Nguyên âm dài – ngắn', desc: 'Miete hay Mitte? Dài/ngắn đổi cả nghĩa.', from: 'de-a1-u00', listen: 'Nguyên âm dài – ngắn', kinds: [] },
    { id: 'umlaut', title: 'ü, ö, ä', desc: 'Mutter – Mütter, schon – schön.', from: 'de-a1-u00', listen: /–\s*[üö]/, kinds: [] },
    { id: 'ch', title: 'ch: ich-Laut và ach-Laut', desc: 'Buch [x] – Bücher [ç].', from: 'de-a1-u00', listen: 'ch:', kinds: [] },
    { id: 'r', title: 'r và l', desc: 'Rand – Land, fahren – fallen.', from: 'de-a1-u00', listen: 'r – l', kinds: [] },
    { id: 'sz', title: 'ß hay ss', desc: 'Sau nguyên âm dài hoặc nguyên âm đôi: ß. Sau nguyên âm ngắn: ss.', from: 'de-a1-u00', kinds: [] },
  ],
  en: [
    { id: 'final', title: 'Âm cuối và cụm phụ âm', desc: 'Đừng nuốt âm cuối: rice – rise, bag – back.', from: 'en-a1-u00', listen: /Âm cuối|Cụm phụ âm/, kinds: ['minpairs'] },
    { id: 'th', title: '/θ/ và /ð/', desc: 'think không phải tink hay sink.', from: 'en-a1-u00', listen: /θ|ð/, kinds: ['minpairs'] },
    { id: 'rl', title: '/r/ và /l/', desc: 'right – light, rice – lice.', from: 'en-a1-u00', listen: '/l/ – /r/', kinds: ['minpairs'] },
    { id: 'vowels', title: 'Nguyên âm dài – ngắn', desc: 'ship – sheep, full – fool, bad – bed.', from: 'en-a1-u00', listen: 'Nguyên âm', kinds: ['minpairs'] },
    { id: 'plural_s', title: 'Đọc đuôi -s / -es', desc: '/s/, /z/ hay /ɪz/? Tùy âm cuối của từ.', from: 'en-a1-u04', kinds: [] },
    { id: 'past_ed', title: 'Đọc đuôi -ed', desc: '/t/, /d/ hay /ɪd/? Tùy âm cuối của động từ.', from: 'en-a2-u00', kinds: [] },
    { id: 'intonation', title: 'Ngữ điệu câu', desc: 'Câu kể và câu hỏi Wh- xuống giọng, câu hỏi Có/Không lên giọng, đuôi câu hỏi và câu hỏi lựa chọn.', from: 'en-a1-u02', kinds: [] },
    { id: 'stress', title: 'Trọng âm từ', desc: 'Nhấn đúng âm tiết: PHOtograph, phoTOgraphy.', from: 'en-a1-u02', kinds: [] },
    { id: 'tenses', title: 'Thì', desc: 'Chọn thì đúng, xem trên trục thời gian.', from: 'en-a1-u11', game: 'tenses', kinds: ['tenses'] },
    { id: 'articles', title: 'a / an / the / không mạo từ', desc: 'Lần đầu nhắc: a. Đã biết: the. Nói chung: không mạo từ.', from: 'en-a2-u13', kinds: ['aanthe'] },
    { id: 'prepositions', title: 'Giới từ', desc: 'in / on / at và giới từ đi kèm (good at, depend on).', from: 'en-a2-u12', kinds: [] },
    { id: 'phrasal', title: 'Cụm động từ (phrasal verbs)', desc: 'check in, look after, give up…', from: 'en-b1-u09', kinds: [] },
    { id: 'collocations', title: 'Collocation', desc: 'make a decision, heavy rain…', from: 'en-b2-u09', game: 'collocations', kinds: ['collocations'] },
  ],
};

// Unit "đã học" = đã qua bài kiểm tra hoặc kiểm tra đầu vào đánh dấu đã nắm
export function learnedUnits(units, cs) {
  const mastered = new Set(cs?.placement?.mastered || []);
  return units.filter((u) => u.vocab && (cs?.units?.[u.id]?.passed || mastered.has(u.id)));
}

// Mốc tiến độ để lọc bài: unit đã học xa nhất; chưa học gì thì lấy unit đầu tiên của khóa
export function frontierId(units, cs) {
  const learned = learnedUnits(units, cs);
  if (!learned.length) return units[0]?.id || null;
  return learned.reduce((a, b) => (unitRank(b.id) > unitRank(a.id) ? b : a)).id;
}

// Unit gộp để chạy lại các game có sẵn (kasus, verbpos, tenses, collocations) trên mọi thứ đã học
export function mergedUnit(course, units, cs) {
  const learned = learnedUnits(units, cs);
  const id = frontierId(units, cs);
  const base = units.find((u) => u.id === id) || {};
  return {
    ...base, id, course,
    vocab: learned.flatMap((u) => u.vocab),
    grammar: { ...(base.grammar || {}), rules_vi: Object.assign({}, ...learned.map((u) => u.grammar?.rules_vi || {})) },
    practice: { aanthe: learned.flatMap((u) => u.practice?.aanthe || []) },
  };
}

// ---------------------------------------------------------------- Phát âm tiếng Anh từ IPA đã kiểm chứng
const IPA_VOWELS = 'aeiouæɑɒɔəɛɜɪʊʌɚɝɐ';
const cleanIpa = (ipa) => (ipa || '').replace(/^\/|\/$/g, '').replace(/\([^)]*\)$/, '').replace(/[ˈˌːˑ.̯̃]/g, '');
const lastSound = (ipa) => {
  const s = cleanIpa(ipa);
  for (const d of ['tʃ', 'dʒ']) if (s.endsWith(d)) return d;
  return s.slice(-1);
};
// Đuôi -s / -es: sau âm xuýt → /ɪz/, sau âm vô thanh → /s/, còn lại → /z/
export function sEnding(ipa) {
  const l = lastSound(ipa);
  if (['s', 'z', 'ʃ', 'ʒ', 'tʃ', 'dʒ'].includes(l)) return 'ɪz';
  if (['p', 't', 'k', 'f', 'θ'].includes(l)) return 's';
  return 'z';
}
// Đuôi -ed: sau /t/ /d/ → /ɪd/, sau âm vô thanh → /t/, còn lại → /d/
export function edEnding(ipa) {
  const l = lastSound(ipa);
  if (['t', 'd'].includes(l)) return 'ɪd';
  if (['p', 'k', 'f', 's', 'ʃ', 'tʃ', 'θ'].includes(l)) return 't';
  return 'd';
}
// Trọng âm: đếm nhóm nguyên âm (âm tiết) trước dấu ˈ. Trả về { syllables, stressed } hoặc null nếu không chắc.
export function stressInfo(ipa) {
  const s = (ipa || '').replace(/^\/|\/$/g, '').replace(/\([^)]*\)/g, '');
  if ((s.match(/ˈ/g) || []).length !== 1 || /[ˌ̩]/.test(s)) return null;
  // Hai nguyên âm đứng sát nhau mà không phải nguyên âm đôi (idea /aɪˈdiə/) thì đếm âm tiết dễ sai → bỏ qua
  if (new RegExp(`[${IPA_VOWELS}]ə|[${IPA_VOWELS}]{3,}`).test(s.replace(/[ˈːˑ.̯]/g, ''))) return null;
  const groups = (str) => (str.replace(/[ˈˌːˑ.̯]/g, '').match(new RegExp(`[${IPA_VOWELS}]+`, 'g')) || []).length;
  const syllables = groups(s), before = groups(s.slice(0, s.indexOf('ˈ')));
  if (syllables < 2 || syllables > 4) return null;
  return { syllables, stressed: before + 1 };
}

// ---------------------------------------------------------------- Bộ câu cho từng chủ đề
const ORD = ['', 'thứ nhất', 'thứ hai', 'thứ ba', 'thứ tư'];
export function pool(topic, { course, unit, weak = {}, drills = {}, genderRules = {} }) {
  const fid = unit.id;
  const okFrom = (x) => !x.from || reached(fid, x.from);
  const nouns = unit.vocab.filter((v) => v.pos === 'noun');
  const verified = (x) => !x.status || x.status === 'verified';
  // Mỗi cặp hỏi 2 lượt (đích chọn ngẫu nhiên) để bài nghe đủ dài
  const listenPool = (list) => list.filter((x) => okFrom(x) && verified(x)).flatMap((x) => [x, x]).map((x) => {
    const t = Math.random() < 0.5 ? 0 : 1;
    return { kind: 'listen', listen: x.pair[t], options: x.pair, answer: x.pair[t], why_vi: `${x.group_vi}: ${x.pair.map((w, k) => `${w} ${x.ipa?.[k] || ''}`).join(' · ')}`, speakAll: x.pair };
  });
  switch (`${course}:${topic.id}`) {
    case 'de:gender':
      return nouns.map((v) => ({ kind: 'mc', prompt: `___ ${v.lemma}`, options: ['der', 'die', 'das'], answer: v.article, speak: `${v.article} ${v.lemma}`,
        why_vi: `${v.article} ${v.lemma} (${GENDER_VI[v.gender]}). ${genderRules[v.rule || ''] || ''}`.trim() }));
    case 'de:compound':
      return nouns.filter((v) => v.rule === 'compound').map((v) => ({ kind: 'mc', prompt: `___ ${v.lemma}`, options: ['der', 'die', 'das'], answer: v.article, speak: `${v.article} ${v.lemma}`,
        why_vi: `${v.article} ${v.lemma}: từ ghép lấy giống của từ cuối cùng.` }));
    case 'de:caps': {
      const out = [];
      for (const v of nouns) for (const ex of v.examples || []) {
        const re = new RegExp(`(^|[^\\p{L}])${v.lemma}([^\\p{L}]|$)`, 'u');
        if (!re.test(ex.de) || ex.de.startsWith(v.lemma)) continue;
        const wrong = ex.de.replace(re, (m, a, b) => `${a}${v.lemma.toLowerCase()}${b}`);
        out.push({ kind: 'mc', prompt: 'Câu nào viết đúng?', options: [ex.de, wrong], answer: ex.de, why_vi: `${v.lemma} là danh từ nên viết hoa chữ đầu.`, optLang: 'de' });
        break;
      }
      return out;
    }
    case 'de:siedu':
      return [...(weak.siedu || []).map((x) => ({ kind: 'mc', prompt: x.q, promptLang: 'vi', options: ['du', 'Sie'], answer: x.answer, why_vi: x.why_vi })),
        ...(weak.sieduForms || []).map((x) => ({ kind: 'mc', prompt: x.q, options: x.options, answer: x.options[x.answer], why_vi: x.why_vi }))];
    case 'de:sz':
      return (weak.sz || []).filter((x) => okFrom(x) && verified(x)).map((x) => {
        const hasSz = x.word.includes('ß');
        return { kind: 'mc', prompt: x.word.replace(/ß|ss/, '__'), options: ['ß', 'ss'], answer: hasSz ? 'ß' : 'ss', speak: x.word,
          why_vi: `${x.word} ${x.ipa}: ${hasSz ? 'trước đó là nguyên âm dài hoặc nguyên âm đôi → ß' : 'trước đó là nguyên âm ngắn → ss'}.` };
      });
    case 'en:plural_s':
      return nouns.filter((v) => v.ipa?.us && !v.irregular && v.plural && (v.plural === v.lemma + 's' || v.plural === v.lemma + 'es') && !v.lemma.includes(' '))
        .map((v) => { const e = sEnding(v.ipa.us); return { kind: 'mc', prompt: v.plural, options: ['/s/', '/z/', '/ɪz/'], answer: `/${e}/`, speak: v.plural, optLang: 'ipa',
          why_vi: `${v.lemma} ${v.ipa.us} kết thúc bằng âm ${lastSound(v.ipa.us)} → đuôi -s đọc /${e}/.` }; });
    case 'en:past_ed':
      return unit.vocab.filter((v) => v.pos === 'verb' && v.ipa?.us && !v.irregular && v.past && !v.lemma.includes(' ') && (v.past === v.lemma + 'ed' || v.past === v.lemma + 'd'))
        .map((v) => { const e = edEnding(v.ipa.us); return { kind: 'mc', prompt: v.past, options: ['/t/', '/d/', '/ɪd/'], answer: `/${e}/`, speak: v.past, optLang: 'ipa',
          why_vi: `${v.lemma} ${v.ipa.us} kết thúc bằng âm ${lastSound(v.ipa.us)} → -ed đọc /${e}/.` }; });
    case 'en:stress':
      return unit.vocab.filter((v) => !v.lemma.includes(' ') && stressInfo(v.ipa?.us)).map((v) => {
        const { syllables, stressed } = stressInfo(v.ipa.us);
        const options = ORD.slice(1, syllables + 1).map((o) => `âm tiết ${o}`);
        return { kind: 'mc', prompt: v.lemma, options, answer: options[stressed - 1], speak: v.lemma, why_vi: `${v.lemma} ${v.ipa.us}: dấu ˈ đứng trước âm tiết được nhấn (${ORD[stressed]}).` };
      });
    case 'en:articles':
      return [...(weak.articles || []).map((x) => ({ kind: 'mc', prompt: x.q, options: x.options, answer: x.options[x.answer], why_vi: x.why_vi })),
        ...(unit.practice?.aanthe || []).map((x) => ({ kind: 'mc', prompt: `___ ${x.word}`, options: ['a', 'an'], answer: x.answer, why_vi: x.why_vi }))];
    case 'en:intonation':
      return (weak.intonation || []).filter(okFrom).map((x) => ({ kind: 'mc', prompt: x.q, context: x.context_vi, options: x.options, answer: x.answer, optLang: 'vi', why_vi: x.why_vi, readAloud: true }));
    case 'en:prepositions':
      return (weak.prepositions || []).map((x) => ({ kind: 'mc', prompt: x.q, options: x.options, answer: x.options[x.answer], why_vi: x.why_vi }));
    case 'en:phrasal': {
      const pv = unit.vocab.filter((v) => v.pos === 'verb' && v.lemma.includes(' '));
      return pv.map((v) => ({ kind: 'mc', prompt: v.lemma, options: [v.meaning_vi, ...pv.filter((x) => x !== v).sort(() => Math.random() - 0.5).slice(0, 2).map((x) => x.meaning_vi)],
        answer: v.meaning_vi, optLang: 'vi', speak: v.lemma, why_vi: `${v.lemma}: ${v.meaning_vi}. Ví dụ: ${v.examples?.[0]?.en || ''}` })).filter((q) => q.options.length === 3);
    }
    default:
      if (topic.listen) {
        const src = course === 'de' ? weak.minpairs : drills.minpairs;
        const m = topic.listen;
        return listenPool((src || []).filter((x) => (m instanceof RegExp ? m.test(x.group_vi) : x.group_vi.includes(m))));
      }
      return [];
  }
}

// Chủ đề có mở được không: đã tới mốc và có đủ câu (game có sẵn thì do game tự lọc)
export const MIN_ITEMS = 4;
export function topicReady(topic, ctx) {
  if (!reached(ctx.unit.id, topic.from)) return false;
  if (topic.game) return true;
  return pool(topic, ctx).length >= MIN_ITEMS;
}

// Gợi ý: chủ đề có nhiều lỗi chưa sửa gần đây (30 ngày) hoặc điểm luyện gần nhất dưới 80%
export function recommend(state, course, topics, today, n = 3) {
  const since = new Date(today); since.setDate(since.getDate() - 30);
  const recent = (state.mistakes || []).filter((m) => m.course === course && !m.fixed && new Date(m.date) >= since);
  const done = state.extras?.weak?.[course] || {};
  const scored = topics.map((t) => {
    const errs = recent.filter((m) => t.kinds.includes(m.kind) || m.kind === `weak:${t.id}`).length;
    const last = done[t.id]?.last;
    const score = errs + (last != null && last < 0.8 ? 3 : 0);
    return { t, score, errs, last };
  });
  const picked = scored.filter((x) => x.score > 0).sort((a, b) => b.score - a.score).slice(0, n);
  return picked.map((x) => ({ id: x.t.id, errs: x.errs, last: x.last }));
}
