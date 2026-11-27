// Thành phần giao diện dùng lại nhiều nơi.
import { h } from './dom.js';
import { icon } from './icons.js';
import { mascotEl } from './mascot.js';
import { speak, hasVoice, ttsSupported } from '../core/tts.js';
import { store, lang } from '../store.js';
import { toast } from './fx.js';
import { sfx } from './sound.js';
import { burst } from './reward.js';

export function ttsLang(course) {
  return lang(course).tts(store.state.settings);
}

export function say(text, course, slow = false) {
  const l = ttsLang(course);
  if (!ttsSupported()) { toast('Trình duyệt này không có giọng đọc.'); return; }
  if (!hasVoice(l)) toast(`Máy chưa có giọng ${l}. Xem Cài đặt → Giọng đọc.`);
  speak(text, l, { rate: (slow ? 0.65 : 1) * (store.state.settings.ttsRate || 1) });
}

// Nút nghe + nghe chậm
export function speakButtons(text, course, { compact = false } = {}) {
  const normal = h('button', { class: 'icon-btn', type: 'button', 'aria-label': `Nghe: ${text}`, onclick: (e) => { e.stopPropagation(); say(text, course); } }, icon('volume'));
  if (compact) return normal;
  const slow = h('button', { class: 'icon-btn', type: 'button', 'aria-label': `Nghe chậm: ${text}`, onclick: (e) => { e.stopPropagation(); say(text, course, true); } }, icon('slow'));
  return h('span', { class: 'row', style: { gap: '6px' } }, normal, slow);
}

// Bàn phím ä ö ü ß cho ô nhập (khóa Đức)
export function specialKeys(input, course) {
  const keys = lang(course).specialKeys;
  if (!keys.length) return null;
  return h('div', { class: 'keys', role: 'group', 'aria-label': 'Ký tự đặc biệt' },
    keys.map((k) => h('button', {
      type: 'button', 'aria-label': `Chèn ${k}`,
      onmousedown: (e) => e.preventDefault(),
      onclick: () => {
        const s = input.selectionStart ?? input.value.length, e = input.selectionEnd ?? s;
        input.value = input.value.slice(0, s) + k + input.value.slice(e);
        input.setSelectionRange(s + 1, s + 1);
        input.focus();
        input.dispatchEvent(new Event('input'));
      },
    }, k)));
}

export function textInput(course, { placeholder = 'Gõ câu trả lời…', onEnter } = {}) {
  const input = h('input', {
    class: 'input', type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false',
    lang: course, placeholder, 'aria-label': placeholder,
    onkeydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); onEnter?.(); } },
  });
  return { input, el: h('div', {}, input, specialKeys(input, course)) };
}

export function articleBadge(article) {
  return h('span', { class: `art g-${article}` }, article);
}

// Hiện từ: danh từ Đức kèm mạo từ có màu
export function wordLabel(item, course) {
  if (course === 'de' && item.pos === 'noun') return h('span', {}, articleBadge(item.article), ' ', item.lemma);
  if (item.reflexive) return h('span', {}, h('span', { class: 'muted' }, 'sich '), item.lemma);
  return h('span', {}, item.lemma);
}

export function ipaText(item) {
  if (!store.state.settings.showIpa || !item.ipa) return null;
  const parts = [item.ipa.us];
  if (item.ipa.us_plural) parts.push(`số nhiều ${item.ipa.us_plural}`);
  return h('div', { class: 'ipa small muted' }, parts.join(' · '), store.state.settings.accent === 'uk' ? ' (IPA giọng Mỹ)' : '');
}

export function feedback(kind, text) {
  const ic = kind === 'right' ? 'check' : kind === 'retry' ? 'retry' : 'info';
  if (kind === 'right') { sfx('correct'); burst(document.activeElement); }
  else if (kind === 'retry') sfx('wrong');
  return h('div', { class: `feedback ${kind}`, role: 'status' }, icon(ic), h('div', {}, text));
}

export function backHeader(title, href = '#/path') {
  return h('div', { class: 'row', style: { marginBottom: '12px' } },
    h('a', { class: 'icon-btn', href, 'aria-label': 'Quay lại' }, icon('arrowLeft')),
    h('h1', { style: { margin: 0, fontSize: '1.3rem' } }, title));
}

// Mascot nói một câu bằng ngôn ngữ đang học kèm nghĩa
export function mascotSays(course, mood = 'cheer', kind = 'cheers') {
  const list = lang(course)[kind];
  const [t, vi] = list[Math.floor(Math.random() * list.length)];
  return h('div', { class: 'row', style: { alignItems: 'flex-end' } },
    h('div', { style: { width: '72px', height: '72px', flex: 'none' } }, mascotEl({ mood, course, bounce: mood === 'celebrate' })),
    h('div', { class: 'bubble' }, h('b', { lang: course }, t), h('div', { class: 'small muted' }, vi)));
}
