// Giọng đọc dùng Web Speech API có sẵn trong trình duyệt. Không dùng file âm thanh có bản quyền.
// Lưu ý: trên iPhone chỉ phát được khi người dùng vừa bấm nút.

const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
let voicesCache = [];

const norm = (l) => (l || '').replace('_', '-').toLowerCase();

export function loadVoices() {
  return new Promise((resolve) => {
    if (!synth) return resolve([]);
    const v = synth.getVoices();
    if (v.length) { voicesCache = v; return resolve(v); }
    // Chrome/Android nạp giọng không đồng bộ; Safari thì không bắn sự kiện này
    const t = setTimeout(() => resolve((voicesCache = synth.getVoices())), 1500);
    synth.addEventListener?.('voiceschanged', () => {
      clearTimeout(t);
      resolve((voicesCache = synth.getVoices()));
    }, { once: true });
  });
}

export function voicesFor(lang) {
  const want = norm(lang);
  const base = want.split('-')[0];
  const exact = voicesCache.filter((v) => norm(v.lang) === want);
  const same = voicesCache.filter((v) => norm(v.lang).split('-')[0] === base && norm(v.lang) !== want);
  return [...exact, ...same];
}

export function hasVoice(lang) {
  return voicesFor(lang).length > 0;
}

export function speak(text, lang, { rate = 1, onend } = {}) {
  if (!synth) return false;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang;
  const v = voicesFor(lang)[0];
  if (v) u.voice = v;
  u.rate = rate;
  if (onend) u.onend = onend;
  synth.speak(u);
  return true;
}

export const ttsSupported = () => !!synth;

export const INSTALL_HELP_VI = {
  ios: 'iPhone/iPad: Cài đặt → Trợ năng → Nội dung được đọc → Giọng nói → chọn ngôn ngữ (Deutsch / English) → tải một giọng về. Sau đó mở lại app.',
  android: 'Android: Cài đặt → Hệ thống → Ngôn ngữ → Chuyển văn bản thành giọng nói → Công cụ của Google → Cài đặt dữ liệu giọng nói → tải tiếng Đức / tiếng Anh. Tên mục có thể khác tùy hãng máy.',
  desktop: 'Máy tính: thêm giọng đọc trong phần cài đặt Ngôn ngữ/Giọng nói của hệ điều hành, rồi mở lại trình duyệt.',
};
