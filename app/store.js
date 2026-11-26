// Nơi giữ trạng thái đang chạy của app và các thao tác ghi tiến độ dùng chung cho mọi màn hình.

import { defaultState, migrate, addStudyMinutes, recordSkill, addMistake } from './core/state.js';
import { loadRaw, saveRaw, requestPersist } from './core/storage.js';
import { toDay } from './core/dates.js';
import { markStudied, markCourseStudied } from './core/streak.js';
import { loadAvailableUnits } from './core/content.js';
import { getLang } from './lang/index.js';

export const store = {
  state: null,
  data: {},       // course → { course, metas, units }
  listeners: new Set(),
};

export const today = () => toDay();

export async function initStore() {
  store.state = migrate(await loadRaw()) || defaultState();
  requestPersist();
  return store.state;
}

export function save() {
  return saveRaw(store.state);
}

export function onChange(fn) {
  store.listeners.add(fn);
  return () => store.listeners.delete(fn);
}

export function commit() {
  save();
  for (const fn of store.listeners) fn(store.state);
}

export async function courseData(course) {
  if (!store.data[course]) store.data[course] = await loadAvailableUnits(course);
  return store.data[course];
}

export function findUnit(course, unitId) {
  return store.data[course]?.units.find((u) => u.id === unitId);
}

export const activeCourse = () => store.state.activeCourse;
export const lang = (course = activeCourse()) => getLang(course);

export function setActiveCourse(c) {
  store.state.activeCourse = c;
  document.documentElement.dataset.course = c;
  commit();
}

// ---- Ghi nhận học ----

export function studied(course) {
  const s = store.state;
  const t = today();
  const res = markStudied(s.streak, t);
  markCourseStudied(s.courses[course], t);
  commit();
  return res;
}

export function addXp(course, n) {
  store.state.courses[course].xp += n;
}

export function skill(course, name, right, total = 1) {
  recordSkill(store.state, course, name, right, total);
}

export function mistake(m) {
  addMistake(store.state, { ...m, date: today() });
}

// Đếm thời gian học thật: chỉ tính khi app đang mở trên màn hình
let timer = null;
export function startTimer(course) {
  stopTimer();
  let last = Date.now();
  timer = setInterval(() => {
    if (document.visibilityState !== 'visible') { last = Date.now(); return; }
    const now = Date.now();
    const mins = (now - last) / 60000;
    last = now;
    if (mins > 0 && mins < 2) {
      addStudyMinutes(store.state, course, mins, today());
      save();
    }
  }, 15000);
}
export function stopTimer() {
  clearInterval(timer);
  timer = null;
}
