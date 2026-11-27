// Script kiểm tra nội dung unit. Chạy trong tests.html (không cần cài gì).
// Trả về { errors: [], warnings: [] } cho một unit.

const REQUIRED_UNIT = ['id', 'course', 'level', 'title', 'title_vi', 'can_do_vi', 'vocab', 'grammar', 'listening', 'reading', 'speaking', 'practice', 'test'];
const ARTICLES = { m: 'der', f: 'die', n: 'das' };

function wordsOf(s) {
  return s.toLowerCase().normalize('NFC').split(/[^\p{L}'-]+/u).filter(Boolean);
}

export function validateUnit(unit) {
  const errors = [], warnings = [];
  const where = (x) => `${unit.id || '?'}: ${x}`;
  for (const k of REQUIRED_UNIT) if (unit[k] === undefined) errors.push(where(`thiếu trường "${k}"`));
  if (errors.length) return { errors, warnings };

  const n = unit.vocab.length;
  if (n < 15 || n > 25) errors.push(where(`có ${n} từ, cần 15–25`));

  const ids = new Set(), lemmas = new Set();
  for (const v of unit.vocab) {
    const w = (x) => where(`${v.id || v.lemma}: ${x}`);
    for (const k of ['id', 'lemma', 'pos', 'meaning_vi', 'examples', 'status']) if (!v[k]) errors.push(w(`thiếu "${k}"`));
    if (ids.has(v.id)) errors.push(w('trùng id')); ids.add(v.id);
    const key = `${v.lemma}|${v.pos}`;
    if (lemmas.has(key)) errors.push(w('trùng từ')); lemmas.add(key);
    if (!v.id?.startsWith(unit.course + '-')) errors.push(w(`id phải bắt đầu bằng "${unit.course}-"`));
    if (!['verified', 'draft', 'needs_check'].includes(v.status)) errors.push(w(`status lạ: ${v.status}`));
    if (v.status !== 'verified') errors.push(w(`status "${v.status}": chưa kiểm chứng thì không được đưa vào bài chính thức`));
    if ((v.refs || []).length < 2) warnings.push(w(`mới có ${(v.refs || []).length} nguồn kiểm chứng (cần 2): ${(v.refs || []).join(', ') || 'không có'}`));

    // Ví dụ phải chứa từ đích (hoặc dạng số nhiều)
    const forms = [v.lemma, v.plural?.replace(/^die /, ''), v.praesens_3sg, v.perfekt?.split(' ').pop(), v.s3, v.past, ...(v.forms || [])]
      .filter(Boolean).map((x) => x.toLowerCase());
    for (const ex of v.examples || []) {
      const text = ex[unit.course];
      if (!text) { errors.push(w(`ví dụ thiếu câu ${unit.course}`)); continue; }
      if (!ex.vi) errors.push(w('ví dụ thiếu nghĩa tiếng Việt'));
      const ws = wordsOf(text);
      if (!forms.some((f) => ws.includes(f) || text.toLowerCase().includes(f))) errors.push(w(`ví dụ "${text}" không chứa từ đích`));
    }

    if (unit.course === 'de' && v.pos === 'verb' && (!v.praesens_3sg || !v.perfekt)) errors.push(w('động từ thiếu dạng ngôi 3 số ít hoặc Perfekt'));
    if (unit.course === 'de' && v.pos === 'noun') {
      if (!ARTICLES[v.gender]) errors.push(w('danh từ thiếu giống (gender m/f/n)'));
      if (v.article !== ARTICLES[v.gender]) errors.push(w(`mạo từ "${v.article}" không khớp giống "${v.gender}"`));
      if (!v.no_plural && (!v.plural || !v.plural.startsWith('die '))) errors.push(w('danh từ thiếu số nhiều dạng "die …" (hoặc ghi no_plural)'));
      if (v.lemma[0] !== v.lemma[0].toUpperCase()) errors.push(w('danh từ tiếng Đức phải viết hoa'));
    }
    if (unit.course === 'en') {
      if (!v.pos) errors.push(w('từ tiếng Anh thiếu từ loại'));
      if (v.pos === 'noun' && !v.no_plural && !['a', 'an'].includes(v.article)) errors.push(w('danh từ thiếu a/an'));
      if (v.pos === 'verb' && !v.s3) errors.push(w('động từ thiếu dạng ngôi 3 số ít'));
      if (!v.ipa?.us) warnings.push(w('thiếu IPA giọng Mỹ'));
    }
  }

  // Ngữ pháp
  const g = unit.grammar;
  if (!g.explain_vi?.length || !g.compare_vi || !g.correct?.length || !g.wrong?.length) errors.push(where('ngữ pháp thiếu giải thích / so sánh / câu đúng / câu sai'));
  // Từ B1: hướng dẫn bằng ngôn ngữ đích, tiếng Việt chỉ hiện khi bấm "giải thích"
  if (['B1', 'B2', 'C1', 'C2'].includes(unit.level) && (!g.explain?.length || !unit.can_do?.length)) errors.push(where('từ B1 cần giải thích ngữ pháp (explain) và mục tiêu (can_do) bằng ngôn ngữ đích'));

  // Câu hỏi trắc nghiệm: đáp án phải nằm trong lựa chọn
  const checkMc = (q, label) => {
    if (!Array.isArray(q.options) || typeof q.answer !== 'number' || q.answer < 0 || q.answer >= q.options.length) errors.push(where(`${label}: đáp án không hợp lệ`));
    if (q.options && new Set(q.options).size !== q.options.length) errors.push(where(`${label}: lựa chọn bị trùng`));
  };
  unit.listening.questions.forEach((q, i) => checkMc(q, `nghe câu ${i + 1}`));
  unit.reading.questions.forEach((q, i) => checkMc(q, `đọc câu ${i + 1}`));

  const p = unit.practice;
  for (const k of ['build', 'gap', 'dictation', 'dialogue', 'fix']) if (!p[k]) errors.push(where(`thiếu dữ liệu game "${k}"`));
  for (const it of p.gap || []) {
    if (!it.text.includes('___')) errors.push(where(`điền chỗ trống "${it.text}" thiếu ___`));
    if (it.options && !it.options.includes(it.answer)) errors.push(where(`điền chỗ trống "${it.text}": đáp án không có trong lựa chọn`));
  }
  for (const it of p.fix || []) {
    if (it.wrong < 0 || it.wrong >= it.words.length) errors.push(where(`bắt lỗi "${it.words.join(' ')}": vị trí sai`));
    if (it.words[it.wrong] === it.fix) errors.push(where(`bắt lỗi "${it.words.join(' ')}": từ sửa giống từ sai`));
  }
  for (const t of p.dialogue?.turns || []) if (t.choose && t.choose.filter((c) => c.ok).length !== 1) errors.push(where('hội thoại: mỗi lượt chọn phải có đúng 1 câu đúng'));
  // Game riêng không bắt buộc ở mọi unit (ví dụ unit phát âm): thiếu dữ liệu thì game tự ẩn.
  if (p.aanthe) for (const x of p.aanthe) if (!['a', 'an'].includes(x.answer)) errors.push(where(`A/An: "${x.word}" đáp án lạ`));

  // Bài kiểm tra
  if (unit.test.pass !== 0.8) errors.push(where('ngưỡng qua phải là 0.8'));
  unit.test.items.forEach((q, i) => {
    if (q.type === 'type') { if (!q.answer?.length) errors.push(where(`kiểm tra câu ${i + 1}: thiếu đáp án`)); }
    else checkMc(q, `kiểm tra câu ${i + 1}`);
    if (!['vocab', 'grammar', 'listening', 'reading'].includes(q.skill)) errors.push(where(`kiểm tra câu ${i + 1}: kỹ năng lạ`));
  });
  if (unit.test.items.length < 10) errors.push(where('bài kiểm tra cần ≥ 10 câu'));
  return { errors, warnings };
}

// Không trộn hai ngôn ngữ: câu tiếng Đức không được nằm trong unit tiếng Anh và ngược lại (kiểm tra thô bằng chữ đặc trưng)
export function crossLanguageLeaks(unit) {
  const leaks = [];
  const texts = [];
  for (const v of unit.vocab) for (const e of v.examples) texts.push(e[unit.course]);
  for (const b of unit.practice.build) texts.push(b.answer);
  for (const l of unit.listening.lines) texts.push(l.text);
  texts.push(unit.reading.text);
  const deMark = /\b(der|die|das|ist|und|nicht|kein|keine|ich)\b|[äöüß]/i;
  const enMark = /\b(the|is|are|this|these|those|and|not|my)\b/i;
  for (const t of texts) {
    if (unit.course === 'en' && deMark.test(t) && !enMark.test(t)) leaks.push(t);
    if (unit.course === 'de' && enMark.test(t) && !deMark.test(t)) leaks.push(t);
  }
  return leaks;
}

// Không để cùng một từ (cùng từ loại) xuất hiện ở hai unit của một khóa: thẻ ôn sẽ bị trùng.
export function crossUnitDuplicates(units) {
  const seen = new Map(), dups = [];
  for (const u of units) for (const v of u.vocab) {
    const k = `${v.lemma.toLowerCase()}|${v.pos}`;
    if (seen.has(k)) dups.push(`${v.lemma} (${v.pos}): ${seen.get(k)} và ${u.id}`);
    else seen.set(k, u.id);
  }
  return dups;
}
