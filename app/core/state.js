// Trạng thái tiến độ của người học (cả hai khóa) và cách sao lưu/khôi phục.

import { COURSE_IDS } from '../lang/index.js';

export const STATE_VERSION = 1;

export function defaultCourseState() {
  return {
    units: {},          // unitId → { best, passed, fast, attempts, learned }
    lastStudied: null,  // ngày học gần nhất
    streak: 0,
    xp: 0,
    skills: {},         // kỹ năng → { right, total }
    levels: {},         // cấp → { best, passed, attempts, last } (thi thử cuối cấp)
    placement: null,    // kết quả kiểm tra đầu vào { date, mastered: [unitId], start }
  };
}

export function defaultState() {
  const courses = {};
  for (const id of COURSE_IDS) courses[id] = defaultCourseState();
  return {
    version: STATE_VERSION,
    createdAt: new Date().toISOString(),
    activeCourse: 'de',
    settings: {
      mode: 'parallel',              // parallel | alternate | focus
      focusCourse: 'de',
      minutes: { de: 40, en: 30 },
      breakMinutes: 5,
      newPerDay: { de: 12, en: 12 },
      reviewCap: { de: 120, en: 120 },
      accent: 'us',
      showIpa: true,
      theme: 'system',               // system | light | dark
      fastTrack: { en: ['A1', 'A2'], de: [] },
      reminderTime: '19:30',
      ttsRate: 1,
      travel: true,                  // chuyên đề Tiếng Anh du lịch (mở từ A2)
      ielts: true,                   // nhánh IELTS
      ieltsType: 'undecided',        // undecided | academic | general
      sound: true,                   // hiệu ứng âm thanh khi học
      soundVolume: 0.5,
      sparkle: true,                 // lấp lánh trang trí nền
    },
    courses,
    cards: {},           // cardId → thẻ SRS. cardId bắt đầu bằng mã khóa: "de-…" / "en-…"
    reviewLog: [],       // [cardId, thời điểm ISO, điểm 0–3]
    mistakes: [],        // { course, kind, prompt, answer, expected, date, fixed }
    streak: { shared: 0, last: null, freezes: 0, best: 0 },
    studyDays: {},       // ngày → { de: phút, en: phút }
    newToday: { day: null, de: [], en: [] }, // thẻ mới đã giới thiệu hôm nay (cho cognate guard)
    calendar: { goals: { de: { days: 6, minutes: 240 }, en: { days: 6, minutes: 180 } } },
    badges: [],
    extras: {},          // tiến độ mô-đun mở rộng: bridge, travel, ielts
  };
}

export function courseOfId(id) {
  return id.split('-')[0];
}

// Gộp state đã lưu với mặc định, để thêm trường mới không làm hỏng bản cũ.
export function migrate(saved) {
  const base = defaultState();
  if (!saved || typeof saved !== 'object') return base;
  const s = { ...base, ...saved };
  s.settings = { ...base.settings, ...(saved.settings || {}) };
  s.settings.minutes = { ...base.settings.minutes, ...(saved.settings?.minutes || {}) };
  s.settings.newPerDay = { ...base.settings.newPerDay, ...(saved.settings?.newPerDay || {}) };
  s.settings.reviewCap = { ...base.settings.reviewCap, ...(saved.settings?.reviewCap || {}) };
  s.settings.fastTrack = { ...base.settings.fastTrack, ...(saved.settings?.fastTrack || {}) };
  s.courses = { ...base.courses };
  for (const id of COURSE_IDS) s.courses[id] = { ...defaultCourseState(), ...(saved.courses?.[id] || {}) };
  s.streak = { ...base.streak, ...(saved.streak || {}) };
  s.calendar = { ...base.calendar, ...(saved.calendar || {}) };
  s.version = STATE_VERSION;
  return s;
}

// ---- Sao lưu ----

export function exportBackup(state) {
  return JSON.stringify({ app: 'song-ngu-de-en', exportedAt: new Date().toISOString(), state }, null, 2);
}

export function importBackup(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('File không đọc được (không phải JSON).');
  }
  if (!data || data.app !== 'song-ngu-de-en' || !data.state) {
    throw new Error('Đây không phải file sao lưu của app này.');
  }
  if (typeof data.state.version !== 'number' || data.state.version > STATE_VERSION) {
    throw new Error('File sao lưu từ phiên bản app mới hơn. Hãy cập nhật app trước.');
  }
  return migrate(data.state);
}

// ---- Ghi nhận việc học ----

export function addStudyMinutes(state, course, minutes, day) {
  const d = (state.studyDays[day] ||= {});
  d[course] = Math.round(((d[course] || 0) + minutes) * 10) / 10;
}

export function recordSkill(state, course, skill, right, total = 1) {
  const sk = (state.courses[course].skills[skill] ||= { right: 0, total: 0 });
  sk.right += right;
  sk.total += total;
}

export function addMistake(state, m) {
  state.mistakes.unshift({ ...m, fixed: false });
  if (state.mistakes.length > 300) state.mistakes.length = 300;
}
