// Cài đặt: chế độ học, thời gian, giới hạn thẻ, giọng, giao diện, sao lưu.
import { h, clear, add } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { store, commit, save as persist } from '../store.js';
import { LANGS } from '../lang/index.js';
import { exportBackup, importBackup, defaultState } from '../core/state.js';
import { loadVoices, voicesFor, INSTALL_HELP_VI, ttsSupported } from '../core/tts.js';
import { toast, modal } from '../ui/fx.js';
import { say } from '../ui/widgets.js';
import { sfx } from '../ui/sound.js';
import { applyLook } from '../ui/reward.js';

function seg(options, current, onPick, label) {
  const box = h('div', { class: 'seg-ctrl', role: 'group', 'aria-label': label });
  for (const [v, text] of options) {
    add(box, h('button', { 'aria-pressed': String(current === v), onclick: (e) => {
      for (const b of box.children) b.setAttribute('aria-pressed', 'false');
      e.currentTarget.setAttribute('aria-pressed', 'true');
      onPick(v);
    } }, text));
  }
  return box;
}

function num(value, { min, max, step = 1, label, onSet }) {
  return h('input', { class: 'input', type: 'number', min, max, step, value, 'aria-label': label,
    onchange: (e) => { const v = Math.min(max, Math.max(min, Number(e.target.value) || min)); e.target.value = v; onSet(v); } });
}

export async function settingsScreen(view) {
  const s = store.state;
  const st = s.settings;
  const save = (msg = 'Đã lưu') => { commit(); toast(msg, 1200); };
  add(view, h('h1', {}, 'Cài đặt'));

  // Chế độ học
  add(view, h('div', { class: 'card' },
    h('h2', {}, 'Chế độ học'),
    seg([['parallel', 'Song song mỗi ngày'], ['alternate', 'Luân phiên ngày'], ['focus', 'Tập trung 1 khóa']], st.mode, (v) => { st.mode = v; save(); }, 'Chế độ học'),
    h('div', { class: 'field' }, h('span', { class: 'lbl' }, 'Khóa tập trung (chế độ 3)'),
      seg(Object.entries(LANGS).map(([k, l]) => [k, l.name]), st.focusCourse, (v) => { st.focusCourse = v; save(); }, 'Khóa tập trung')),
    h('div', { class: 'grid2' },
      h('label', { class: 'field' }, h('span', { class: 'lbl' }, 'Phút tiếng Đức'), num(st.minutes.de, { min: 5, max: 180, step: 5, label: 'Phút tiếng Đức', onSet: (v) => { st.minutes.de = v; save(); } })),
      h('label', { class: 'field' }, h('span', { class: 'lbl' }, 'Phút tiếng Anh'), num(st.minutes.en, { min: 5, max: 180, step: 5, label: 'Phút tiếng Anh', onSet: (v) => { st.minutes.en = v; save(); } }))),
    h('label', { class: 'field' }, h('span', { class: 'lbl' }, 'Nghỉ giữa hai khối (phút)'), num(st.breakMinutes, { min: 0, max: 30, label: 'Phút nghỉ', onSet: (v) => { st.breakMinutes = v; save(); } }))));

  // Ôn thẻ
  add(view, h('div', { class: 'card' },
    h('h2', {}, 'Ôn thẻ'),
    h('p', { class: 'small muted' }, 'Giới hạn để không bị ngợp. Thẻ quá hạn dư ra sẽ dời sang hôm sau.'),
    Object.entries(LANGS).map(([k, l]) => h('div', { class: 'grid2' },
      h('label', { class: 'field' }, h('span', { class: 'lbl' }, `Thẻ mới/ngày (${l.label})`), num(st.newPerDay[k], { min: 0, max: 50, label: `Thẻ mới mỗi ngày ${l.name}`, onSet: (v) => { st.newPerDay[k] = v; save(); } })),
      h('label', { class: 'field' }, h('span', { class: 'lbl' }, `Tối đa thẻ ôn (${l.label})`), num(st.reviewCap[k], { min: 10, max: 500, step: 10, label: `Tối đa thẻ ôn ${l.name}`, onSet: (v) => { st.reviewCap[k] = v; save(); } })))),
    h('label', { class: 'row', style: { minHeight: '44px' } },
      h('input', { type: 'checkbox', checked: (st.fastTrack.en || []).length > 0, onchange: (e) => { st.fastTrack.en = e.target.checked ? ['A1', 'A2'] : []; save(); } }),
      h('span', {}, 'Cho "Đi nhanh" ở tiếng Anh A1–A2 (kiểm tra trước, đạt thì qua unit)'))));

  // Mô-đun mở rộng
  add(view, h('div', { class: 'card' },
    h('h2', {}, 'Mô-đun mở rộng'),
    h('label', { class: 'row', style: { minHeight: '44px' } },
      h('input', { type: 'checkbox', checked: st.travel !== false, onchange: (e) => { st.travel = e.target.checked; save(); } }),
      h('span', {}, 'Chuyên đề Tiếng Anh du lịch (mở từ A2)')),
    h('label', { class: 'row', style: { minHeight: '44px' } },
      h('input', { type: 'checkbox', checked: st.ielts !== false, onchange: (e) => { st.ielts = e.target.checked; save(); } }),
      h('span', {}, 'Nhánh luyện thi IELTS')),
    seg([['undecided', 'Chưa chọn'], ['academic', 'Academic'], ['general', 'General Training']], st.ieltsType || 'undecided', (v) => { st.ieltsType = v; save(); }, 'Loại IELTS'),
    h('p', { class: 'small muted' }, 'Cầu nối Anh–Đức không có công tắc: nó tự mở khi đủ điều kiện và không chiếm thời gian học hằng ngày.')));

  // Giọng đọc
  const voiceBox = h('div');
  const drawVoices = async () => {
    await loadVoices();
    clear(voiceBox);
    if (!ttsSupported()) return add(voiceBox, h('p', {}, 'Trình duyệt này không có giọng đọc.'));
    for (const [k, l] of Object.entries(LANGS)) {
      const code = l.tts(st);
      const vs = voicesFor(code);
      add(voiceBox, h('div', { class: 'row between', style: { margin: '8px 0' } },
        h('span', {}, h('b', {}, `${l.name} (${code})`), h('br'), h('span', { class: 'small muted' }, vs.length ? `${vs.length} giọng · ${vs[0].name}` : 'Chưa có giọng phù hợp')),
        h('button', { class: 'btn secondary', onclick: () => say(k === 'de' ? 'Guten Tag! Das ist ein Tisch.' : 'Hello! This is an umbrella.', k) }, icon('volume'), 'Thử')));
    }
    if (Object.values(LANGS).some((l) => !voicesFor(l.tts(st)).length)) {
      add(voiceBox, h('div', { class: 'feedback info' }, icon('info'), h('div', { class: 'small' },
        h('p', {}, 'Cách cài thêm giọng:'), h('p', {}, INSTALL_HELP_VI.ios), h('p', {}, INSTALL_HELP_VI.android), h('p', { style: { margin: 0 } }, INSTALL_HELP_VI.desktop))));
    }
  };
  add(view, h('div', { class: 'card' },
    h('h2', {}, 'Giọng đọc và phát âm'),
    h('div', { class: 'field' }, h('span', { class: 'lbl' }, 'Giọng tiếng Anh'),
      seg([['us', 'Mỹ (US)'], ['uk', 'Anh (UK)']], st.accent, (v) => { st.accent = v; save(); drawVoices(); }, 'Giọng tiếng Anh')),
    h('label', { class: 'row', style: { minHeight: '44px' } },
      h('input', { type: 'checkbox', checked: st.showIpa, onchange: (e) => { st.showIpa = e.target.checked; save(); } }),
      h('span', {}, 'Hiện phiên âm IPA (tiếng Anh)')),
    h('div', { class: 'field' }, h('span', { class: 'lbl' }, 'Tốc độ đọc'),
      seg([[0.8, 'Chậm'], [1, 'Vừa'], [1.15, 'Nhanh']], st.ttsRate, (v) => { st.ttsRate = v; save(); }, 'Tốc độ đọc')),
    voiceBox));
  drawVoices();

  // Âm thanh
  add(view, h('div', { class: 'card' },
    h('h2', {}, icon('music'), ' Âm thanh hiệu ứng'),
    h('label', { class: 'row', style: { minHeight: '44px' } },
      h('input', { type: 'checkbox', checked: st.sound !== false, onchange: (e) => { st.sound = e.target.checked; save(); if (st.sound) sfx('sparkle'); } }),
      h('span', {}, 'Bật tiếng khi bấm, trả lời đúng/sai, combo, nhận quà')),
    h('label', { class: 'field' }, h('span', { class: 'lbl' }, 'Âm lượng'),
      h('input', { type: 'range', min: 0, max: 1, step: 0.1, value: st.soundVolume ?? 0.5, 'aria-label': 'Âm lượng hiệu ứng', class: 'range',
        onchange: (e) => { st.soundVolume = Number(e.target.value); save(); sfx('correct'); } })),
    h('div', { class: 'row', style: { flexWrap: 'wrap', gap: '6px' } },
      [['correct', 'Đúng'], ['wrong', 'Sai'], ['combo', 'Combo'], ['win', 'Thắng'], ['gift', 'Quà']].map(([k, t]) =>
        h('button', { class: 'btn secondary small-btn no-tap', onclick: () => sfx(k, 6) }, icon('play'), t))),
    h('p', { class: 'small muted', style: { marginTop: '8px' } }, 'Âm thanh do app tự tạo, không tải gì từ mạng. Giọng đọc từ vựng không bị ảnh hưởng.')));

  // Giao diện
  add(view, h('div', { class: 'card' },
    h('h2', {}, 'Giao diện'),
    seg([['system', 'Theo máy'], ['light', 'Sáng'], ['dark', 'Lavender đêm']], st.theme, (v) => { st.theme = v; save(); }, 'Giao diện'),
    h('label', { class: 'row', style: { minHeight: '44px' } },
      h('input', { type: 'checkbox', checked: st.sparkle !== false, onchange: (e) => { st.sparkle = e.target.checked; save(); applyLook(); } }),
      h('span', {}, 'Lấp lánh và đồ trang trí trên nền')),
    h('a', { class: 'btn secondary', href: '#/shop' }, icon('bag'), 'Đổi nền, đồ cho Bông ở Tiệm của Bông'),
    h('p', { class: 'small muted', style: { marginTop: '8px' } }, 'Cỡ chữ theo cài đặt của điện thoại. Bật "Giảm chuyển động" trong máy để tắt hiệu ứng.')));

  // Sao lưu
  const file = h('input', { type: 'file', accept: 'application/json,.json', hidden: true, onchange: async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    try {
      const next = importBackup(await f.text());
      modal('Khôi phục tiến độ?', h('div', {},
        h('p', {}, 'Tiến độ hiện tại trên máy này sẽ bị THAY bằng nội dung file sao lưu. Không hoàn tác được.'),
        h('button', { class: 'btn primary block', onclick: async () => { store.state = next; await persist(); location.hash = '#/home'; location.reload(); } }, 'Khôi phục')));
    } catch (err) {
      toast(err.message, 4000);
    }
    e.target.value = '';
  } });
  add(view, h('div', { class: 'card' },
    h('h2', {}, 'Sao lưu tiến độ'),
    h('p', { class: 'small muted' }, 'Tiến độ chỉ nằm trong trình duyệt của máy này. Xóa dữ liệu trình duyệt là mất. Thỉnh thoảng hãy xuất file sao lưu (gộp cả hai khóa) và cất vào Drive hoặc gửi cho chính mày.'),
    h('div', { class: 'stack' },
      h('button', { class: 'btn primary block', onclick: () => {
        const blob = new Blob([exportBackup(s)], { type: 'application/json' });
        const a = h('a', { href: URL.createObjectURL(blob), download: `bong-hoc-sao-luu-${new Date().toISOString().slice(0, 10)}.json` });
        document.body.append(a); a.click(); a.remove();
        toast('Đã tạo file sao lưu.');
      } }, icon('download'), 'Xuất file sao lưu'),
      h('button', { class: 'btn secondary block', onclick: () => file.click() }, icon('upload'), 'Nhập file sao lưu'), file,
      h('button', { class: 'btn ghost block', onclick: () => modal('Xóa toàn bộ tiến độ?', h('div', {},
        h('p', {}, 'Mọi tiến độ của CẢ HAI khóa sẽ bị xóa. Nên xuất file sao lưu trước. Không hoàn tác được.'),
        h('button', { class: 'btn primary block', onclick: async () => { store.state = defaultState(); await persist(); location.hash = '#/home'; location.reload(); } }, 'Xóa hết'))) }, 'Xóa toàn bộ tiến độ'))));

  add(view, h('p', { class: 'small muted', style: { textAlign: 'center' } }, 'Bông học · bản giai đoạn 1 · không tài khoản, không quảng cáo, không theo dõi.'));
}
