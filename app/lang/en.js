// Mô-đun ngôn ngữ: tiếng Anh.

// Cặp viết khác nhau giữa Anh-Mỹ và Anh-Anh, chấp nhận cả hai.
const US_UK = [['color', 'colour'], ['favorite', 'favourite'], ['center', 'centre'], ['gray', 'grey'], ['theater', 'theatre']];

function unifySpelling(s) {
  let r = s.toLowerCase();
  for (const [us, uk] of US_UK) r = r.split(uk).join(us);
  return r;
}

export function gradeOne(input, expected) {
  if (input === expected) return { score: 1, note: null };
  const a = unifySpelling(input), e = unifySpelling(expected);
  if (a === e) return { score: 1, note: null };

  // Thiếu đuôi số nhiều / ngôi thứ ba: lỗi người Việt rất hay gặp
  const aw = a.split(' '), ew = e.split(' ');
  if (aw.length === ew.length) {
    let diffs = 0, kind = null;
    for (let i = 0; i < ew.length; i++) {
      if (aw[i] === ew[i]) continue;
      diffs++;
      if (ew[i] === aw[i] + 's' || ew[i] === aw[i] + 'es') kind = 's';
      else if (ew[i].endsWith('ies') && aw[i] === ew[i].slice(0, -3) + 'y') kind = 's';
      else if (ew[i] === aw[i] + 'ed' || ew[i] === aw[i] + 'd') kind = 'ed';
      else if (aw[i] === 'a' && ew[i] === 'an') kind = 'an';
      else if (aw[i] === 'an' && ew[i] === 'a') kind = 'a';
      else kind = 'other';
    }
    if (diffs === 1 && kind !== 'other') {
      const notes = {
        s: 'Gần đúng, nhưng thiếu đuôi -s/-es. Người Việt rất hay quên âm cuối này!',
        ed: 'Gần đúng, nhưng thiếu đuôi -ed.',
        an: 'Gần đúng. Trước nguyên âm (âm đọc, không phải chữ viết) dùng "an".',
        a: 'Gần đúng. Trước phụ âm (âm đọc) dùng "a", ví dụ "a university" đọc /ju/.',
      };
      return { score: 0, note: `${notes[kind]} Đáp án: ${expected}` };
    }
  }
  return { score: 0, note: null };
}

export const en = {
  code: 'en',
  label: 'EN',
  name: 'Tiếng Anh',
  nameNative: 'English',
  tts: (settings) => (settings?.accent === 'uk' ? 'en-GB' : 'en-US'),
  specialKeys: [],
  gradeOne,
  extraGames: ['aanthe', 'minpairs', 'tenses', 'collocations'],
  cheers: [
    ['Well done!', 'Làm tốt lắm!'],
    ['Keep going!', 'Cứ tiếp tục nhé!'],
    ['Great job!', 'Tuyệt lắm!'],
    ['You can do it!', 'Bạn làm được mà!'],
  ],
  comfort: [['No worries!', 'Không sao đâu!'], ['Try again!', 'Thử lại nào!']],
  display(item) {
    return item.lemma;
  },
  recallAnswer(item) {
    return item.lemma;
  },
  speakText(item) {
    return item.lemma;
  },
};
