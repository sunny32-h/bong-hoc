// Nhánh IELTS — phần "Làm quen đề": cấu trúc đề, tiêu chí chấm, Speaking Part 1–2, Reading T/F/NG, dàn ý Writing Task 2.
import { h, fill, add, shuffle } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { store, courseData, commit, addXp, skill } from '../store.js';
import { backHeader, feedback, say, speakButtons } from '../ui/widgets.js';
import { flatUnits } from '../core/content.js';
import { ieltsUnlocked, levelCleared } from '../core/extras.js';
import { record, recorderSupported, MAX_SECONDS } from '../core/recorder.js';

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
  const out = h('span', { class: 'pill', role: 'timer', 'aria-live': 'polite' }, `${label}: ${seconds}s`);
  let left = seconds, id = null;
  const btn = h('button', { class: 'btn secondary pill-shape', onclick: () => {
    if (id) return;
    id = setInterval(() => {
      left--;
      out.textContent = `${label}: ${Math.max(0, left)}s`;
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
        : h('p', {}, levelCleared(enUnits, s.courses.en, 'A2') ? '' : 'Mở khi đã qua hết cấp A2 tiếng Anh (học xong hoặc kiểm tra đầu vào đã nắm). Theo kế hoạch gốc nhánh này mở ở B1; vì khóa Anh chưa có B1 và mày đã có Aptis B1, app tạm mở sớm hơn.')));
    return;
  }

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
      ].map(([id, ic, t, d]) => h('a', { class: 'card soft row', href: `#/ielts/${id}`, style: { textDecoration: 'none', color: 'inherit', gap: '12px' } },
        icon(ic), h('div', {}, h('b', {}, t), h('div', { class: 'small muted' }, d)))),
      h('p', { class: 'small muted' }, data.sources_vi));
    return;
  }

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
