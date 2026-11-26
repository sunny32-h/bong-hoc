// Mô-đun ngôn ngữ: tiếng Đức.

const ALT = [['ä', 'ae'], ['ö', 'oe'], ['ü', 'ue'], ['Ä', 'Ae'], ['Ö', 'Oe'], ['Ü', 'Ue'], ['ß', 'ss']];

export function toAlt(s) {
  let r = s;
  for (const [a, b] of ALT) r = r.split(a).join(b);
  return r;
}

const hasSpecial = (s) => /[äöüÄÖÜß]/.test(s);

function sameIgnoringFirstLetterCase(a, b) {
  return a.length === b.length && a.slice(1) === b.slice(1) && a[0]?.toLowerCase() === b[0]?.toLowerCase();
}

export function gradeOne(input, expected) {
  if (input === expected) return { score: 1, note: null };
  if (sameIgnoringFirstLetterCase(input, expected)) return { score: 1, note: null };

  const ai = toAlt(input), ae = toAlt(expected);
  const altMatch = ai === ae || sameIgnoringFirstLetterCase(ai, ae);
  if (altMatch && hasSpecial(expected)) {
    return { score: 1, note: `Đúng! Gõ ae/oe/ue/ss được chấp nhận, nhưng dạng chuẩn là: ${expected}` };
  }

  if (ai.toLowerCase() === ae.toLowerCase()) {
    return {
      score: 0.5,
      note: `Gần đúng. Danh từ tiếng Đức luôn viết hoa chữ đầu. Dạng đúng: ${expected}`,
    };
  }
  return { score: 0, note: null };
}

export const de = {
  code: 'de',
  label: 'DE',
  name: 'Tiếng Đức',
  nameNative: 'Deutsch',
  tts: () => 'de-DE',
  specialKeys: ['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü'],
  gradeOne,
  extraGames: ['derdiedas'],
  // Câu mascot nói: [câu tiếng Đức, nghĩa tiếng Việt]
  cheers: [
    ['Super gemacht!', 'Làm tốt lắm!'],
    ['Weiter so!', 'Cứ thế tiếp nhé!'],
    ['Sehr gut!', 'Rất tốt!'],
    ['Du schaffst das!', 'Bạn làm được mà!'],
  ],
  comfort: [['Kein Problem!', 'Không sao đâu!'], ['Noch einmal!', 'Thử lại lần nữa nào!']],
  // Hiển thị từ: danh từ kèm mạo từ
  display(item) {
    return item.pos === 'noun' ? `${item.article} ${item.lemma}` : item.lemma;
  },
  // Đáp án khi người học tự gõ (chiều Việt → Đức)
  recallAnswer(item) {
    return item.pos === 'noun' ? `${item.article} ${item.lemma}` : item.lemma;
  },
  speakText(item) {
    return item.pos === 'noun' ? `${item.article} ${item.lemma}` : item.lemma;
  },
};
