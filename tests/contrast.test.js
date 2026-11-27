// Đọc biến màu thật trong app.css và kiểm tra tương phản WCAG AA cho từng cặp chữ/nền.
import { group, test, assert } from './harness.js';

function lum(hex) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
export function ratio(a, b) {
  const x = lum(a), y = lum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

function parseVars(css, selector) {
  const start = css.indexOf(selector + ' {');
  const block = css.slice(start, css.indexOf('}', start));
  const vars = {};
  for (const m of block.matchAll(/--([\w-]+):\s*(#[0-9A-Fa-f]{6})/g)) vars[m[1]] = m[2].toUpperCase();
  return vars;
}

// [chữ, nền, mô tả, ngưỡng]
const PAIRS = [
  ['text', 'bg', 'chữ chính / nền kem'], ['text', 'bg-2', 'chữ chính / vanilla'], ['text', 'surface', 'chữ chính / thẻ'],
  ['text-2', 'bg', 'chữ phụ / nền'], ['text-2', 'surface', 'chữ phụ / thẻ'], ['text-2', 'bg-2', 'chữ phụ / vanilla (huy hiệu)'], ['text-2-on-lav', 'lav-1', 'chữ phụ / lavender nhạt'],
  ['text', 'lav-1', 'chữ / lavender nhạt'], ['on-primary', 'lav-3', 'chữ nút chính'], ['lav-text', 'bg', 'chữ tím / nền'], ['lav-text', 'surface', 'chữ tím / thẻ'],
  ['text', 'pink', 'chữ / hồng'], ['text', 'sky', 'chữ / sky'], ['sky-text', 'sky', 'phản hồi đúng'], ['retry-text', 'retry-bg', 'phản hồi chưa đúng'],
  ['der-text', 'der-bg', 'der'], ['die-text', 'die-bg', 'die'], ['das-text', 'das-bg', 'das'],
  ['text', 'course-de-soft', 'chữ / nền khóa Đức'], ['text', 'course-en-soft', 'chữ / nền khóa Anh'],
  ['course-de', 'surface', 'viền khóa Đức (thành phần giao diện, cần 3:1)', 3], ['course-en', 'surface', 'viền khóa Anh (cần 3:1)', 3],
];

group('Tương phản màu (WCAG AA)', () => {
  for (const theme of [[':root', 'sáng'], [':root[data-theme="dark"]', 'tối']]) {
    test(`chế độ ${theme[1]}: mọi cặp chữ/nền đạt chuẩn`, async () => {
      const css = await (await fetch('assets/css/app.css', { cache: 'no-store' })).text();
      const base = parseVars(css, ':root');
      const v = theme[0] === ':root' ? base : { ...base, ...parseVars(css, theme[0]) };
      const fails = [];
      for (const [fg, bg, label, min = 4.5] of PAIRS) {
        if (!v[fg] || !v[bg]) { fails.push(`thiếu biến ${fg}/${bg}`); continue; }
        const r = ratio(v[fg], v[bg]);
        if (r < min) fails.push(`${label}: ${r.toFixed(2)}:1 (${v[fg]} trên ${v[bg]}, cần ${min})`);
      }
      assert(!fails.length, fails.join('\n'));
    });
  }
});
