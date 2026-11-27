// Nhánh IELTS — phần "Làm quen đề": cấu trúc đề, tiêu chí chấm, Speaking Part 1–2, Reading T/F/NG, dàn ý Writing Task 2.
import { h, fill, add, shuffle } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { gainHoney } from '../ui/reward.js';
import { sfx } from '../ui/sound.js';
import { store, courseData, commit, addXp, skill } from '../store.js';
import { backHeader, feedback, say, speakButtons } from '../ui/widgets.js';
import { flatUnits } from '../core/content.js';
import { ieltsUnlocked, ieltsB2Unlocked, levelCleared } from '../core/extras.js';
import { record, recorderSupported, MAX_SECONDS } from '../core/recorder.js';
import { grade } from '../core/grading.js';
import { en as EN } from '../lang/en.js';

let cached;
export async function loadIelts() {
  cached ||= fetch('courses/en/ielts.json').then((r) => r.json());
  return cached;
}

function recorderUI() {
  const audio = h('audio', { controls: true, hidden: true, style: { width: '100%', marginTop: '6px' } });
  const status = h('span', { class: 'small muted' }, recorderSupported() ? '' : 'Trình duyệt này không thu âm được.');
  let rec = null;
  const btn = h('button', { class: 'btn secondary pill-shape', disabled: !recorderSupported(), onclick: async () => {
    if (rec) return rec.stop();
    try {
      rec = await record({ onTick: (n) => (status.textContent = `Đang thu… ${n}/${MAX_SECONDS}s`) });
      btn.replaceChildren(icon('stop'), 'Dừng');
      audio.src = await rec.done; audio.hidden = false;
      rec = null; btn.replaceChildren(icon('mic'), 'Thu lại'); status.textContent = 'Nghe lại:';
    } catch { rec = null; status.textContent = 'Không mở được micro.'; }
  } }, icon('mic'), 'Thu âm');
  return h('div', {}, h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap' } }, btn, status), audio);
}

// Đồng hồ đếm ngược đơn giản (Part 2: 1 phút chuẩn bị, 2 phút nói)
function countdown(label, seconds, onEnd) {
  const fmt = (n) => (seconds >= 120 ? `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}` : `${n}s`);
  const out = h('span', { class: 'pill', role: 'timer', 'aria-live': 'polite' }, `${label}: ${fmt(seconds)}`);
  let left = seconds, id = null;
  const btn = h('button', { class: 'btn secondary pill-shape', onclick: () => {
    if (id) return;
    id = setInterval(() => {
      left--;
      out.textContent = `${label}: ${fmt(Math.max(0, left))}`;
      if (left <= 0) { clearInterval(id); id = null; out.textContent = `${label}: hết giờ`; onEnd?.(); }
    }, 1000);
  } }, icon('play'), `Bắt đầu ${label.toLowerCase()}`);
  return { el: h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap' } }, btn, out), stop: () => clearInterval(id) };
}

const saveExtra = (patch) => {
  const s = store.state;
  s.extras ||= {};
  s.extras.ielts = { ...(s.extras.ielts || {}), ...patch };
  commit();
};

export async function ieltsScreen(view, { args, onCleanup }) {
  const [section = 'home'] = args;
  const data = await loadIelts();
  const en = await courseData('en');
  const enUnits = flatUnits(en.course);
  const s = store.state;
  add(view, backHeader(data.title_vi, section === 'home' ? '#/home' : '#/ielts'));
  const area = h('div', { class: 'stack' });
  add(view, area);

  if (!ieltsUnlocked(s, enUnits)) {
    fill(area, h('div', { class: 'card' }, h('div', { class: 'row' }, icon('lock'), h('h2', { style: { margin: 0 } }, 'Chưa mở')),
      h('p', {}, data.intro_vi),
      s.settings.ielts === false
        ? h('p', {}, 'Mày đang tắt nhánh IELTS. Bật lại trong ', h('a', { href: '#/settings' }, 'Cài đặt'), '.')
        : h('p', {}, levelCleared(enUnits, s.courses.en, 'A2') ? '' : 'Mở khi đã qua Unit 5 của cấp B1 tiếng Anh ("Made in…"), đúng theo kế hoạch đã duyệt. Có thể làm kiểm tra đầu vào để đi nhanh nếu đã nắm.')));
    return;
  }

  const b2 = ieltsB2Unlocked(s, enUnits);
  const menuItem = ([id, ic, t, d]) => h('a', { class: 'card soft row', href: `#/ielts/${id}`, style: { textDecoration: 'none', color: 'inherit', gap: '12px' } },
    icon(ic), h('div', {}, h('b', {}, t), h('div', { class: 'small muted' }, d)));
  if (section === 'home') {
    const ex = s.extras?.ielts || {};
    fill(area, h('div', { class: 'card' }, h('p', {}, data.intro_vi), h('p', { class: 'small muted' }, data.version_vi)),
      ...[
        ['choose', 'info', 'Academic hay General Training?', typeLabel(s.settings.ieltsType)],
        ['format', 'list', 'Cấu trúc đề', '4 kỹ năng, thời gian, số câu'],
        ['criteria', 'target', 'Tiêu chí chấm', 'Writing và Speaking, mỗi phần 4 tiêu chí'],
        ['speaking1', 'mic', 'Speaking Part 1', 'Câu hỏi đời thường'],
        ['speaking2', 'mic', 'Speaking Part 2', 'Thẻ đề, 1 phút chuẩn bị, nói 2 phút'],
        ['reading', 'book', 'Reading: True / False / Not Given', ex.tfng != null ? `Lần gần nhất: ${Math.round(ex.tfng * 100)}%` : 'Dạng câu hỏi dễ nhầm nhất'],
        ['writing', 'pen', 'Writing Task 2: dàn ý', 'Bố cục 4 đoạn'],
      ].map(menuItem),
      h('h2', { style: { marginTop: '8px' } }, 'Nâng cao (sau B1)'),
      ...(b2 ? [
        ['writing1', 'pen', 'Writing Task 1', s.settings.ieltsType === 'general' ? 'Viết thư' : s.settings.ieltsType === 'academic' ? 'Tả biểu đồ' : 'Tả biểu đồ (Academic) và viết thư (General)'],
        ['speaking3', 'mic', 'Speaking Part 3', 'Thảo luận mở rộng'],
        ['mock', 'calendar', 'Đề thi thử rút gọn', ex.mock ? `Lần gần nhất: Nghe ${ex.mock.listening}/10 · Đọc ${ex.mock.reading}/10` : 'Đủ 4 kỹ năng, có bấm giờ'],
      ].map(menuItem) : [h('div', { class: 'card soft row', style: { gap: '12px' } }, icon('lock'), h('div', { class: 'small' }, data.b2_intro_vi))]),
      h('p', { class: 'small muted' }, data.sources_vi));
    return;
  }

  if (['writing1', 'speaking3', 'mock'].includes(section) && !b2) {
    fill(area, h('div', { class: 'card' }, h('div', { class: 'row' }, icon('lock'), h('h2', { style: { margin: 0 } }, 'Chưa mở')), h('p', {}, data.b2_intro_vi)));
    return;
  }
  if (section === 'writing1') return writing1(area, data, s.settings.ieltsType || 'undecided');
  if (section === 'speaking3') return speaking3(area, data);
  if (section === 'mock') return mock(area, data, s.settings.ieltsType || 'undecided', onCleanup);

  if (section === 'choose') {
    const c = data.choose;
    fill(area, h('div', { class: 'card' }, h('h2', {}, c.title_vi),
      h('p', {}, h('b', {}, 'Đang chọn: '), typeLabel(s.settings.ieltsType), ' · ', h('a', { href: '#/settings' }, 'đổi trong Cài đặt')),
      h('p', {}, c.academic_vi), h('p', {}, c.general_vi), h('p', {}, c.shared_vi),
      h('div', { class: 'banner' }, icon('info'), h('div', { class: 'small' }, c.aptis_vi)),
      h('p', { class: 'small muted' }, c.sources_vi)));
    return;
  }

  if (section === 'format') {
    const type = s.settings.ieltsType || 'undecided';
    const gt = type === 'academic' ? [] : data.format_gt;
    // Chưa chọn: hiện cả hai; General: thay Reading/Writing Academic bằng bản General
    const fmt = type === 'general' ? data.format.map((f) => (/Academic/.test(f.skill) ? { ...f, replaced: true } : f)) : data.format;
    fill(area, h('div', { class: 'card' }, h('h2', {}, 'Cấu trúc đề IELTS'), h('p', { class: 'small' }, data.version_vi), h('p', { class: 'small' }, h('b', {}, 'Đang chọn: '), typeLabel(type))),
      ...fmt.flatMap((f) => [...(f.replaced ? [] : [f]), ...gt.filter((g) => g.skill.split(' ')[0] === f.skill.split(' ')[0])]).map((f) => h('section', { class: 'card' }, h('h3', { lang: 'en' }, f.skill, h('span', { class: 'muted small' }, ` · ${f.skill_vi}`)),
        h('p', {}, h('b', {}, 'Thời gian: '), f.time_vi), h('p', {}, h('b', {}, 'Gồm: '), f.parts_vi), h('p', { class: 'small muted' }, f.note_vi))),
      h('div', { class: 'banner' }, icon('info'), h('div', { class: 'small' }, data.delivery_vi)),
      h('p', { class: 'small muted' }, data.sources_vi));
    return;
  }

  if (section === 'criteria') {
    const block = (title, list) => h('section', { class: 'card' }, h('h3', {}, title),
      list.map((c) => h('div', { style: { padding: '8px 0', borderBottom: '1px solid var(--lav-1)' } }, h('b', { lang: 'en' }, c.name), h('p', { class: 'small', style: { margin: '4px 0 0' } }, c.vi))));
    fill(area, h('div', { class: 'card' }, h('p', {}, 'Giám khảo chấm Writing và Speaking theo 4 tiêu chí dưới đây (tên tiêu chí lấy từ ielts.org và cambridgeenglish.org). Phần giải thích tiếng Việt là app tóm tắt bằng lời của mình; bảng mô tả band đầy đủ có trên ielts.org.')),
      block('Writing', data.criteria.writing), block('Speaking', data.criteria.speaking));
    return;
  }

  if (section === 'speaking1') {
    fill(area, h('div', { class: 'card' }, h('p', {}, 'Part 1: giám khảo hỏi về bản thân và chủ đề quen thuộc. Trả lời tự nhiên, 2–4 câu mỗi câu hỏi: trả lời thẳng, rồi thêm lý do hoặc ví dụ.')),
      ...data.speaking1.map((t) => h('section', { class: 'card' }, h('h3', {}, t.topic_vi, h('span', { class: 'muted small', lang: 'en' }, ` · ${t.topic}`)),
        t.questions.map((q) => h('div', { style: { padding: '8px 0', borderBottom: '1px solid var(--lav-1)' } },
          h('div', { class: 'row between' }, h('span', { lang: 'en' }, q), speakButtons(q, 'en', { compact: true })), recorderUI())),
        h('details', {}, h('summary', { class: 'small' }, 'Xem câu trả lời mẫu'), h('p', { lang: 'en', class: 'small' }, t.sample),
          h('button', { class: 'btn ghost', onclick: () => say(t.sample, 'en') }, icon('volume'), 'Nghe mẫu')))),
      checklistCard(data.speaking_checklist, 'speaking1'));
    return;
  }

  if (section === 'speaking2') {
    const cards = data.speaking2.map((c) => {
      const talk = countdown('Nói', 120);
      const prep = countdown('Chuẩn bị', 60);
      onCleanup?.(() => { talk.stop(); prep.stop(); });
      return h('section', { class: 'card' },
        h('div', { class: 'card soft' }, h('b', { lang: 'en' }, c.card), h('p', { class: 'small', lang: 'en', style: { margin: '6px 0 0' } }, 'You should say:'),
          h('ul', { lang: 'en', class: 'small' }, c.points.map((p) => h('li', {}, p)))),
        h('p', { class: 'small muted' }, '1. Bấm chuẩn bị: 1 phút ghi chú từ khóa. 2. Bấm nói: nói to khoảng 2 phút theo các gạch đầu dòng.'),
        prep.el, talk.el,
        h('p', { class: 'small muted' }, `Muốn nghe lại: thu từng đoạn (mỗi đoạn tối đa ${MAX_SECONDS} giây, giới hạn để tránh lỗi thu âm trên iPhone).`), recorderUI(),
        h('details', {}, h('summary', { class: 'small' }, 'Xem bài nói mẫu'), h('p', { lang: 'en', class: 'small' }, c.sample),
          h('button', { class: 'btn ghost', onclick: () => say(c.sample, 'en') }, icon('volume'), 'Nghe mẫu')));
    });
    fill(area, h('div', { class: 'card' }, h('p', {}, 'Part 2: giám khảo đưa thẻ đề. Mày có 1 phút chuẩn bị (được ghi chú) rồi nói khoảng 2 phút. Cố nói đủ cả 4 ý trên thẻ, kể bằng quá khứ khi nói về trải nghiệm.')),
      ...cards, checklistCard(data.speaking_checklist, 'speaking2'));
    return;
  }

  if (section === 'reading') {
    const r = data.reading_tfng;
    const items = shuffle(r.items);
    let i = 0, right = 0;
    const qbox = h('div', { class: 'card' });
    const show = () => {
      if (i >= items.length) {
        const score = right / items.length;
        saveExtra({ tfng: score });
        skill('en', 'reading', right, items.length);
        addXp('en', 5 + right * 2);
        commit();
        fill(qbox, h('h3', {}, `${right}/${items.length} câu đúng`),
          h('p', {}, score >= 0.8 ? 'Tốt lắm! Mày phân biệt FALSE và NOT GIVEN khá chắc.' : 'Chỗ khó nhất là FALSE (bài nói ngược lại) và NOT GIVEN (bài không nói). Đọc lại giải thích rồi làm lại nhé.'),
          h('button', { class: 'btn primary block', onclick: () => location.reload() }, icon('retry'), 'Làm lại'));
        return;
      }
      const it = items[i];
      const fb = h('div');
      const opts = h('div', { class: 'choices' });
      for (const o of ['TRUE', 'FALSE', 'NOT GIVEN']) add(opts, h('button', { class: 'choice', onclick: (e) => {
        const ok = o === it.answer;
        if (ok) right++;
        for (const b of opts.children) { b.disabled = true; if (b.textContent === it.answer) b.classList.add('right'); }
        if (!ok) e.currentTarget.classList.add('retry');
        add(fb, feedback(ok ? 'right' : 'retry', `${ok ? 'Đúng! ' : `Đáp án: ${it.answer}. `}${it.why_vi}`),
          h('button', { class: 'btn primary block', onclick: () => { i++; show(); } }, 'Tiếp', icon('arrowRight')));
      } }, o));
      fill(qbox, h('p', { class: 'muted small' }, `Câu ${i + 1}/${items.length}`), h('p', { lang: 'en', style: { fontWeight: 800 } }, it.statement), opts, fb);
    };
    fill(area, h('div', { class: 'card' }, h('h3', {}, r.title_vi), h('p', { class: 'small' }, r.explain_vi), r.note_vi ? h('p', { class: 'small muted' }, r.note_vi) : null),
      h('div', { class: 'card soft' }, h('p', { lang: 'en' }, r.passage)), qbox);
    show();
    return;
  }

  if (section === 'writing') {
    const w = data.writing2;
    const ta = h('textarea', { class: 'input', rows: 8, lang: 'en', 'aria-label': 'Dàn ý của mày', placeholder: 'Viết dàn ý 4 đoạn bằng tiếng Anh: ý chính + ví dụ…', style: { minHeight: '180px' } });
    const words = h('span', { class: 'small muted' }, '0 từ');
    ta.addEventListener('input', () => { words.textContent = `${ta.value.trim().split(/\s+/).filter(Boolean).length} từ`; });
    fill(area, h('div', { class: 'card' }, h('h3', {}, w.title_vi), h('p', { class: 'small' }, w.explain_vi), w.note_vi ? h('p', { class: 'small muted' }, w.note_vi) : null),
      h('div', { class: 'card soft' }, h('b', {}, 'Đề: '), h('span', { lang: 'en' }, w.prompt)),
      h('div', { class: 'card' }, h('p', {}, 'Lập dàn ý của mày trước (khoảng 5 phút), rồi mới xem dàn ý mẫu.'), ta, words,
        h('details', {}, h('summary', { class: 'small' }, 'Xem dàn ý mẫu'),
          w.outline.map((o) => h('div', { style: { padding: '6px 0' } }, h('b', {}, o.part_vi), h('p', { lang: 'en', class: 'small', style: { margin: '2px 0 0' } }, o.text))))),
      checklistCard(w.checklist_vi, 'writing2'));
    return;
  }
  throw new Error('Không tìm thấy mục này.');
}

export const typeLabel = (t) => ({ academic: 'Academic', general: 'General Training' })[t] || 'Chưa chọn (hiện cả hai loại)';

function checklistCard(list, key) {
  const boxes = list.map(() => h('input', { type: 'checkbox' }));
  const fb = h('div');
  return h('section', { class: 'card' }, h('p', { style: { fontWeight: 800 } }, 'Tự chấm: tick những điều mày làm được'),
    list.map((c, k) => h('label', { class: 'row', style: { minHeight: '44px' } }, boxes[k], h('span', { class: 'small' }, c))),
    h('button', { class: 'btn primary block', onclick: (e) => {
      const score = boxes.filter((b) => b.checked).length / boxes.length;
      saveExtra({ [key]: score });
      addXp('en', 5);
      e.currentTarget.remove();
      add(fb, feedback(score >= 0.8 ? 'right' : 'info', score >= 0.8 ? 'Tốt lắm!' : 'Đã lưu. Luyện thêm rồi tự chấm lại nhé.'));
    } }, 'Lưu tự chấm'), fb);
}

// ---------------------------------------------------------------- Phần nâng cao (sau B1)
const wordCount = (t) => t.trim().split(/\s+/).filter(Boolean).length;
function writingBox(placeholder, min) {
  const ta = h('textarea', { class: 'input', rows: 10, lang: 'en', 'aria-label': placeholder, placeholder, style: { minHeight: '220px' } });
  const words = h('span', { class: 'small muted' }, `0 từ (cần ≥ ${min})`);
  ta.addEventListener('input', () => { const n = wordCount(ta.value); words.textContent = `${n} từ (cần ≥ ${min})${n >= min ? ' ✓' : ''}`; });
  return { ta, el: h('div', {}, ta, words) };
}
const langList = (list) => h('details', {}, h('summary', { class: 'small' }, 'Mẫu câu hữu ích'),
  list.map((l) => h('div', { style: { padding: '4px 0' } }, h('b', { lang: 'en', class: 'small' }, l.en), h('div', { class: 'small muted' }, l.vi))));
const sampleBox = (text, label = 'Xem bài mẫu') => h('details', {}, h('summary', { class: 'small' }, label),
  ...text.split('\n\n').map((p) => h('p', { lang: 'en', class: 'small', style: { whiteSpace: 'pre-line' } }, p)),
  h('button', { class: 'btn ghost', onclick: () => say(text, 'en') }, icon('volume'), 'Nghe mẫu'));

// Biểu đồ cột ngang theo năm (dữ liệu tự đặt), có bảng số kèm theo cho người dùng trình đọc màn hình
export function barChart(chart) {
  const max = Math.max(...chart.series.flatMap((x) => x.values));
  const colors = ['var(--lav-3, #9b8ce0)', 'var(--peach-3, #f0a98a)', 'var(--mint-3, #7cc8a8)'];
  const legend = h('div', { class: 'row', style: { gap: '12px', flexWrap: 'wrap' } },
    chart.series.map((x, k) => h('span', { class: 'small row', style: { gap: '4px' } }, h('span', { style: { width: '12px', height: '12px', borderRadius: '3px', background: colors[k], display: 'inline-block' } }), x.name)));
  const groups = chart.years.map((y, yi) => h('div', { style: { margin: '8px 0' } }, h('div', { class: 'small', style: { fontWeight: 800 } }, y),
    chart.series.map((x, k) => h('div', { class: 'row', style: { gap: '6px', alignItems: 'center', margin: '2px 0' } },
      h('span', { style: { height: '14px', width: `${(x.values[yi] / max) * 75}%`, minWidth: '4px', background: colors[k], borderRadius: '4px' } }),
      h('span', { class: 'small' }, String(x.values[yi]))))));
  const table = h('details', {}, h('summary', { class: 'small' }, 'Xem dạng bảng'),
    h('table', { class: 'small', style: { width: '100%', borderCollapse: 'collapse' } },
      h('tr', {}, h('th', {}, ''), chart.years.map((y) => h('th', {}, y))),
      chart.series.map((x) => h('tr', {}, h('td', {}, x.name), x.values.map((v) => h('td', { style: { textAlign: 'center' } }, String(v)))))));
  return h('div', { class: 'card soft', role: 'img', 'aria-label': `Biểu đồ: ${chart.unit}` }, h('div', { class: 'small muted' }, chart.unit), legend, ...groups, table);
}

function task1Card(t, kind, data) {
  const box = writingBox('Viết bài Task 1 ở đây…', 150);
  const timer = countdown('Thời gian', 20 * 60);
  return { stop: timer.stop, el: h('section', { class: 'stack' },
    h('div', { class: 'card' }, h('h3', {}, t.title_vi), h('p', { class: 'small' }, t.explain_vi), t.note_vi ? h('p', { class: 'small muted' }, t.note_vi) : null),
    h('div', { class: 'card soft' }, h('b', {}, 'Đề: '), h('span', { lang: 'en' }, t.prompt), t.data_note_vi ? h('p', { class: 'small muted' }, t.data_note_vi) : null),
    kind === 'ac' ? barChart(t.chart) : null,
    h('div', { class: 'card' }, langList(t.language), timer.el, box.el, sampleBox(t.sample)),
    checklistCard(t.checklist_vi, kind === 'ac' ? 'writing1_ac' : 'writing1_gt')) };
}

function writing1(area, data, type) {
  const parts = [];
  if (type !== 'general') parts.push(task1Card(data.writing1_ac, 'ac', data));
  if (type !== 'academic') parts.push(task1Card(data.writing1_gt, 'gt', data));
  fill(area, type === 'undecided' ? h('div', { class: 'banner' }, icon('info'), h('div', { class: 'small' }, 'Mày chưa chọn loại đề nên app hiện cả hai: tả biểu đồ (Academic) và viết thư (General Training).')) : null,
    ...parts.map((p) => p.el));
}

function speaking3(area, data) {
  const d = data.speaking3;
  fill(area, h('div', { class: 'card' }, h('h3', {}, d.title_vi), h('p', { class: 'small' }, d.explain_vi), langList(d.language)),
    ...d.topics.map((t) => h('section', { class: 'card' }, h('h3', {}, t.topic_vi, h('span', { class: 'muted small', lang: 'en' }, ` · ${t.topic}`)), h('p', { class: 'small muted' }, t.linked_vi),
      t.questions.map((q) => h('div', { style: { padding: '8px 0', borderBottom: '1px solid var(--lav-1)' } },
        h('div', { class: 'row between' }, h('span', { lang: 'en' }, q), speakButtons(q, 'en', { compact: true })), recorderUI())),
      sampleBox(t.sample, 'Xem câu trả lời mẫu (câu hỏi số 2)'))),
    checklistCard(d.checklist_vi, 'speaking3'));
}

// Chấm câu tự gõ của đề thi thử: IELTS trừ điểm sai chính tả, nên chỉ tính đúng hoàn toàn
export const mockTypedOk = (input, answers) => grade(EN, input, answers, { ignorePunctuation: true }).score === 1;

function mock(area, data, type, onCleanup) {
  const m = data.mock;
  const result = { listening: 0, reading: 0 };
  const steps = ['listening', 'reading', 'writing', 'speaking'];
  const timers = [];
  onCleanup?.(() => timers.forEach((t) => t.stop()));
  const box = h('div', { class: 'stack' });
  fill(area, h('div', { class: 'card' }, h('h2', {}, m.title_vi), h('p', { class: 'small' }, m.intro_vi)), box);

  // Một nhóm câu hỏi: trả về hàm chấm (đếm câu đúng) và phần tử hiển thị
  const questions = (items, qkey) => {
    const rows = items.map((it, k) => {
      const qText = it.statement || it[qkey] || it.q || it.q_vi;
      let get;
      let ctl;
      if (it.type === 'type') { const inp = h('input', { class: 'input', lang: 'en', autocomplete: 'off', 'aria-label': qText }); ctl = inp; get = () => mockTypedOk(inp.value, it.answer); }
      else {
        const opts = it.type === 'tfng' ? ['TRUE', 'FALSE', 'NOT GIVEN'] : it.options;
        const name = `q${Math.random().toString(36).slice(2)}`;
        const radios = opts.map((o) => h('input', { type: 'radio', name, value: o }));
        ctl = h('div', {}, opts.map((o, j) => h('label', { class: 'row', style: { minHeight: '40px', gap: '8px' } }, radios[j], h('span', { lang: 'en', class: 'small' }, o))));
        const right = it.type === 'tfng' ? it.answer : it.options[it.answer];
        get = () => radios.find((r) => r.checked)?.value === right;
      }
      const fb = h('div', { class: 'small' });
      const el = h('div', { style: { padding: '8px 0', borderBottom: '1px solid var(--lav-1)' } }, h('p', { lang: 'en', style: { margin: '0 0 4px', fontWeight: 700 } }, `${k + 1}. ${qText}`), ctl, fb);
      const show = (ok) => fill(fb, feedback(ok ? 'right' : 'retry', ok ? 'Đúng' : `Đáp án: ${it.type === 'type' ? it.answer[0] : it.type === 'tfng' ? it.answer : it.options[it.answer]}${it.why_vi ? '. ' + it.why_vi : ''}`));
      return { el, get, show };
    });
    return { el: h('div', {}, rows.map((r) => r.el)), check: () => rows.reduce((n, r) => { const ok = r.get(); r.show(ok); return n + (ok ? 1 : 0); }, 0) };
  };
  const next = (label, fn) => h('button', { class: 'btn primary block', onclick: fn }, label, icon('arrowRight'));

  function step(i) {
    const id = steps[i];
    const head = h('p', { class: 'muted small' }, `Phần ${i + 1}/4`);
    if (id === 'listening') {
      const all = [];
      const parts = m.listening.parts.map((p) => {
        const q = questions(p.items, 'q_vi'); all.push(q);
        const play = h('button', { class: 'btn primary pill-shape', onclick: (e) => { e.currentTarget.disabled = true; e.currentTarget.replaceChildren(icon('volume'), 'Đã nghe (chỉ 1 lần)'); say(p.audio, 'en'); } }, icon('play'), 'Nghe (chỉ được 1 lần)');
        return h('section', { class: 'card' }, h('h3', {}, p.title_vi), play, h('p', { class: 'small muted' }, 'Đọc câu hỏi trước khi bấm nghe, như thi thật.'), q.el);
      });
      const done = h('div');
      fill(box, head, h('div', { class: 'card soft' }, h('b', {}, 'Listening'), ' · ', m.listening.time_vi), ...parts, done,
        h('button', { class: 'btn primary block', onclick: (e) => {
          result.listening = all.reduce((n, q) => n + q.check(), 0);
          e.currentTarget.remove();
          add(done, feedback('info', `Nghe: ${result.listening}/10 câu đúng.`), next('Sang phần Đọc', () => step(1)));
        } }, 'Nộp phần Nghe'));
      return;
    }
    if (id === 'reading') {
      const r = m.reading;
      const q = questions(r.items, 'q');
      const timer = countdown('Thời gian', r.minutes * 60); timers.push(timer);
      const done = h('div');
      fill(box, head, h('div', { class: 'card soft' }, h('b', {}, 'Reading'), ` · ${r.minutes} phút (rút gọn) · `, h('span', { class: 'small muted' }, r.note_vi)), timer.el,
        h('div', { class: 'card' }, h('h3', { lang: 'en' }, r.title), ...r.passage.split('\n\n').map((p) => h('p', { lang: 'en', class: 'small' }, p))),
        h('div', { class: 'card' }, q.el), done,
        h('button', { class: 'btn primary block', onclick: (e) => {
          timer.stop(); result.reading = q.check(); e.currentTarget.remove();
          add(done, feedback('info', `Đọc: ${result.reading}/10 câu đúng.`), next('Sang phần Viết', () => step(2)));
        } }, 'Nộp phần Đọc'));
      return;
    }
    if (id === 'writing') {
      const w = m.writing;
      const t1 = type === 'general' ? data.writing1_gt : data.writing1_ac;
      const timer = countdown('Thời gian', w.minutes * 60); timers.push(timer);
      const b1 = writingBox('Task 1…', 150), b2 = writingBox('Task 2…', 250);
      fill(box, head, h('div', { class: 'card soft' }, h('b', {}, 'Writing'), ` · ${w.minutes} phút · `, h('span', { class: 'small' }, w.note_vi)), timer.el,
        type === 'undecided' ? h('p', { class: 'small muted' }, 'Chưa chọn loại đề: Task 1 dùng dạng Academic (tả biểu đồ). Muốn luyện viết thư, chọn General Training trong Cài đặt.') : null,
        h('section', { class: 'card' }, h('h3', {}, 'Task 1'), h('p', { lang: 'en', class: 'small' }, t1.prompt), t1.chart ? barChart(t1.chart) : null, b1.el, sampleBox(t1.sample)),
        h('section', { class: 'card' }, h('h3', {}, 'Task 2'), h('p', { lang: 'en', class: 'small' }, w.task2_prompt), b2.el),
        checklistCard(w.task2_checklist_vi, 'mock_task2'),
        next('Sang phần Nói', () => { timer.stop(); step(3); }));
      return;
    }
    const sp = m.speaking;
    const prep = countdown('Chuẩn bị', 60), talk = countdown('Nói', 120); timers.push(prep, talk);
    const qList = (list) => list.map((q) => h('div', { style: { padding: '6px 0', borderBottom: '1px solid var(--lav-1)' } },
      h('div', { class: 'row between' }, h('span', { lang: 'en' }, q), speakButtons(q, 'en', { compact: true })), recorderUI()));
    fill(box, head, h('div', { class: 'card soft' }, h('b', {}, 'Speaking'), ' · 11–14 phút với giám khảo'),
      h('section', { class: 'card' }, h('h3', {}, 'Part 1'), qList(sp.part1)),
      h('section', { class: 'card' }, h('h3', {}, 'Part 2'), h('div', { class: 'card soft' }, h('b', { lang: 'en' }, sp.part2.card), h('ul', { lang: 'en', class: 'small' }, sp.part2.points.map((x) => h('li', {}, x)))), prep.el, talk.el, recorderUI()),
      h('section', { class: 'card' }, h('h3', {}, 'Part 3'), qList(sp.part3)),
      checklistCard(data.speaking3.checklist_vi, 'mock_speaking'),
      h('button', { class: 'btn primary block', onclick: () => {
        saveExtra({ mock: { listening: result.listening, reading: result.reading, at: Date.now() } });
        skill('en', 'listening', result.listening, 10); skill('en', 'reading', result.reading, 10);
        addXp('en', 20 + result.listening + result.reading); gainHoney(30, box); sfx('win'); commit();
        fill(box, h('div', { class: 'card' }, h('h2', {}, 'Xong đề thi thử!'),
          h('p', {}, `Nghe: ${result.listening}/10 · Đọc: ${result.reading}/10.`),
          h('p', { class: 'small' }, 'App không đổi ra band (bảng quy đổi chính thức dành cho đề 40 câu). Phần Viết và Nói mày đã tự chấm theo checklist; muốn biết band thật nên nhờ giáo viên chấm.'),
          h('a', { class: 'btn primary block', href: '#/ielts' }, 'Về trang IELTS')));
      } }, 'Hoàn thành đề'));
  }
  step(0);
}
