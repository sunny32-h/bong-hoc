// Hàm nhỏ để tạo phần tử HTML mà không cần thư viện.
// h('button', { class: 'btn', onclick: fn }, 'Chữ') → <button class="btn">Chữ</button>

export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === false || v === null || v === undefined) continue;
    if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k === 'html') el.innerHTML = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  append(el, children);
  return el;
}

function append(el, children) {
  for (const c of children.flat(Infinity)) {
    if (c === null || c === undefined || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
}

// Xóa nội dung rồi thêm con mới (bỏ qua null/false, không in chữ "null")
export function fill(el, ...children) {
  clear(el);
  append(el, children);
  return el;
}

// Thêm con (bỏ qua null/false)
export function add(el, ...children) {
  append(el, children);
  return el;
}

export function clear(el) {
  while (el.firstChild) el.firstChild.remove();
  return el;
}

// Xáo lựa chọn của câu trắc nghiệm có đáp án là số thứ tự (answer: index), giữ đúng đáp án.
// Câu không có options hoặc answer không phải số thì trả lại nguyên.
export function shuffleChoices(q, rnd = Math.random) {
  if (!Array.isArray(q.options) || typeof q.answer !== 'number') return q;
  const order = shuffle(q.options.map((_, i) => i), rnd);
  return { ...q, options: order.map((i) => q.options[i]), answer: order.indexOf(q.answer) };
}

export function shuffle(arr, rnd = Math.random) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const sample = (arr, n) => shuffle(arr).slice(0, n);

export const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
