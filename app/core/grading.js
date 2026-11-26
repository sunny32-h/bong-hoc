// Chấm câu trả lời tự gõ. Phần chung ở đây; quy tắc riêng nằm trong mô-đun ngôn ngữ (lang/de.js, lang/en.js).

export function basicNormalize(s) {
  return String(s ?? '')
    .normalize('NFC')
    .replace(/[’‘`´]/g, "'")
    .replace(/[“”„]/g, '"')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[.!?,;:]+$/g, '')
    .trim();
}

// Bỏ dấu câu ở mọi chỗ (dùng cho bài chép chính tả).
export function stripPunctuation(s) {
  return basicNormalize(s).replace(/[.!?,;:"]/g, '').replace(/\s+/g, ' ').trim();
}

/**
 * Chấm một câu trả lời.
 * @param {object} lang  mô-đun ngôn ngữ, phải có hàm gradeOne(input, expected)
 * @param {string} input câu người học gõ
 * @param {string|string[]} expected một hoặc nhiều đáp án đúng
 * @param {object} opts  { ignorePunctuation }
 * @returns {{score:number, note:string|null, expected:string}}
 *   score 1 = đúng, 0.5 = gần đúng (lỗi nhỏ có nhắc), 0 = sai
 */
export function grade(lang, input, expected, opts = {}) {
  const list = Array.isArray(expected) ? expected : [expected];
  const prep = opts.ignorePunctuation ? stripPunctuation : basicNormalize;
  let best = { score: 0, note: null, expected: list[0] };
  for (const exp of list) {
    const r = lang.gradeOne(prep(input), prep(exp));
    // Điểm cao hơn thắng; cùng điểm thì ưu tiên kết quả có lời nhắc (giúp người học biết sai ở đâu)
    if (r.score > best.score || (r.score === best.score && r.note && !best.note)) best = { ...r, expected: exp };
    if (best.score === 1 && !best.note) break;
  }
  return best;
}

// Đổi điểm chấm thành mức nhớ cho thẻ ôn: đúng → Nhớ, gần đúng → Khó, sai → Quên.
export function scoreToGrade(score) {
  if (score >= 1) return 2;
  if (score >= 0.5) return 1;
  return 0;
}
