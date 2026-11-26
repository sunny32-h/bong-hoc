// Danh sách mô-đun ngôn ngữ. Thêm ngôn ngữ thứ ba: tạo lang/xx.js và đăng ký ở đây.
import { de } from './de.js';
import { en } from './en.js';

export const LANGS = { de, en };
export const COURSE_IDS = Object.keys(LANGS);
export const getLang = (code) => LANGS[code];
