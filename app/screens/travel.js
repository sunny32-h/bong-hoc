// Chuyên đề Tiếng Anh du lịch: 8 gói tình huống (câu mẫu + nhại giọng, hội thoại, bài mẫu, tự luyện nói/viết).
import { h, fill, add } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { store, courseData, commit, addXp, studied } from '../store.js';
import { backHeader, feedback, say, speakButtons } from '../ui/widgets.js';
import { flatUnits } from '../core/content.js';
import { travelUnlocked, levelCleared } from '../core/extras.js';
import { record, recorderSupported, MAX_SECONDS } from '../core/recorder.js';
import { dialogue } from '../games/story.js';
import { confetti } from '../ui/fx.js';
import { gainHoney } from '../ui/reward.js';
import { sfx } from '../ui/sound.js';

let cached;
export async function loadTravel() {
  cached ||= fetch('courses/en/travel.json').then((r) => r.json());
  return cached;
}

const progressOf = (id) => store.state.extras?.travel?.[id] || {};
function saveProgress(id, patch) {
  const s = store.state;
  s.extras ||= {};
  s.extras.travel ||= {};
  s.extras.travel[id] = { ...(s.extras.travel[id] || {}), ...patch };
  commit();
}
// Một gói coi là xong khi đã làm hội thoại và bài tự luyện
export const packDone = (p) => p.dialogue != null && p.task != null;

// Nút thu âm: bấm thu, bấm lần nữa để dừng, rồi nghe lại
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
      rec = null; btn.replaceChildren(icon('mic'), 'Thu lại'); status.textContent = 'Nghe lại giọng mày:';
    } catch { rec = null; status.textContent = 'Không mở được micro.'; }
  } }, icon('mic'), 'Thu âm');
  return h('div', {}, h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap' } }, btn, status), audio);
}

export async function travelScreen(view, { args }) {
  const [packId, section = 'phrases'] = args;
  const data = await loadTravel();
  const en = await courseData('en');
  const enUnits = flatUnits(en.course);
  const s = store.state;
  add(view, backHeader(packId ? data.packs.find((p) => p.id === packId)?.title_vi || data.title_vi : data.title_vi, packId ? '#/travel' : '#/home'));
  const area = h('div', { class: 'stack' });
  add(view, area);

  if (!travelUnlocked(s, enUnits)) {
    fill(area, h('div', { class: 'card' }, h('div', { class: 'row' }, icon('lock'), h('h2', { style: { margin: 0 } }, 'Chưa mở')),
      h('p', {}, data.intro_vi),
      s.settings.travel === false
        ? h('p', {}, 'Mày đang tắt chuyên đề này. Bật lại trong ', h('a', { href: '#/settings' }, 'Cài đặt'), '.')
        : h('p', {}, levelCleared(enUnits, s.courses.en, 'A1') ? '' : 'Cần qua hết cấp A1 tiếng Anh (học xong hoặc làm kiểm tra đầu vào).')));
    return;
  }

  if (!packId) {
    const done = data.packs.filter((p) => packDone(progressOf(p.id))).length;
    fill(area, h('div', { class: 'card' }, h('p', {}, data.intro_vi),
      h('div', { class: 'progress', role: 'progressbar', 'aria-valuenow': done, 'aria-valuemax': data.packs.length }, h('span', { style: { width: `${Math.max(3, (done / data.packs.length) * 100)}%` } })),
      h('p', { class: 'small muted' }, `Đã xong ${done}/${data.packs.length} gói`)),
      ...data.packs.map((p, i) => h('a', { class: 'card soft row', href: `#/travel/${p.id}`, style: { textDecoration: 'none', color: 'inherit', gap: '12px' } },
        h('span', { class: 'pill' }, packDone(progressOf(p.id)) ? icon('check') : String(i + 1)),
        h('div', {}, h('b', { lang: 'en' }, p.title), h('div', { class: 'small muted' }, p.title_vi)))));
    return;
  }

  const pack = data.packs.find((p) => p.id === packId);
  if (!pack) throw new Error('Không tìm thấy gói này.');
  const tabs = [['phrases', 'Câu mẫu'], ['dialogue', 'Hội thoại'], ['model', pack.model.kind_vi], ['task', 'Tự luyện']];
  const pg = progressOf(pack.id);
  const doneOf = { phrases: pg.phrases, dialogue: pg.dialogue != null, model: pg.dialogue != null, task: pg.task != null };
  add(area, h('div', { class: 'steps', role: 'tablist', 'aria-label': 'Các phần của gói' }, tabs.map(([id, t]) =>
    h('button', { role: 'tab', 'aria-current': id === section ? 'step' : false, class: doneOf[id] ? 'done' : '', onclick: () => (location.hash = `#/travel/${pack.id}/${id}`) }, t))));
  const body = h('div', { class: 'stack' });
  add(area, body);

  if (section === 'phrases') {
    fill(body, h('div', { class: 'card' }, h('p', {}, pack.intro_vi),
      h('p', { class: 'small muted' }, 'Nghe câu mẫu, thu âm giọng mày rồi nghe lại để so (nhại giọng — shadowing).')),
      ...pack.phrases.map((ph) => h('div', { class: 'card soft' },
        h('div', { class: 'row between' }, h('b', { lang: 'en' }, ph.en), speakButtons(ph.en, 'en')),
        h('p', { class: 'small muted', style: { margin: '4px 0 8px' } }, ph.vi), recorderUI())),
      h('a', { class: 'btn primary block', href: `#/travel/${pack.id}/dialogue`, onclick: () => saveProgress(pack.id, { phrases: true }) }, 'Sang hội thoại', icon('arrowRight')));
    return;
  }

  if (section === 'dialogue') {
    const root = h('div', { class: 'card' });
    fill(body, root);
    let right = 0, total = 0;
    dialogue({
      root, course: 'en', unit: { practice: { dialogue: pack.dialogue } },
      report(ok) { total++; if (ok) right++; },
      finish() {
        const score = total ? right / total : 1;
        saveProgress(pack.id, { dialogue: Math.max(progressOf(pack.id).dialogue || 0, score) });
        addXp('en', 5 + right * 2);
        if (right) gainHoney(right + 5, root);
        if (score >= 0.8) { confetti(); sfx('win'); }
        fill(root, h('h2', {}, `Chọn đúng ngay ${right}/${total} lượt`),
          h('a', { class: 'btn primary block', href: `#/travel/${pack.id}/model` }, `Sang ${pack.model.kind_vi.toLowerCase()}`, icon('arrowRight')));
      },
    });
    return;
  }

  if (section === 'model') {
    fill(body, h('div', { class: 'card' }, h('h3', {}, pack.model.title_vi),
      h('div', { class: 'row', style: { gap: '8px' } },
        h('button', { class: 'btn primary pill-shape', onclick: () => say(pack.model.text.replace(/\n+/g, ' '), 'en') }, icon('volume'), 'Nghe'),
        h('button', { class: 'btn secondary pill-shape', onclick: () => say(pack.model.text.replace(/\n+/g, ' '), 'en', true) }, icon('slow'), 'Nghe chậm')),
      h('p', { lang: 'en', style: { whiteSpace: 'pre-line', fontSize: '1.05rem' } }, pack.model.text),
      h('details', {}, h('summary', { class: 'small' }, 'Xem bản dịch'), h('p', { class: 'small muted', style: { whiteSpace: 'pre-line' } }, pack.model.vi))),
      h('a', { class: 'btn primary block', href: `#/travel/${pack.id}/task` }, 'Sang tự luyện', icon('arrowRight')));
    return;
  }

  if (section === 'task') {
    const t = pack.task;
    const boxes = t.checklist_vi.map(() => h('input', { type: 'checkbox' }));
    const ta = t.kind === 'write' ? h('textarea', { class: 'input', rows: 8, lang: 'en', 'aria-label': 'Bài viết của mày', style: { minHeight: '180px' } }) : null;
    const words = ta ? h('span', { class: 'small muted' }, '0 từ') : null;
    ta?.addEventListener('input', () => { words.textContent = `${ta.value.trim().split(/\s+/).filter(Boolean).length} từ`; });
    const fb = h('div');
    fill(body, h('div', { class: 'card' }, h('h3', {}, t.kind === 'write' ? 'Viết' : 'Nói'), h('p', {}, t.prompt_vi),
      ta ? h('div', {}, ta, words) : recorderUI(),
      t.kind === 'speak' ? h('p', { class: 'small muted' }, `Mỗi lần thu tối đa ${MAX_SECONDS} giây. Bài dài thì chia làm 2–3 đoạn.`) : null,
      h('details', {}, h('summary', { class: 'small' }, 'Xem bài mẫu (sau khi làm xong)'), h('p', { lang: 'en', class: 'small', style: { whiteSpace: 'pre-line' } }, t.sample),
        h('button', { class: 'btn ghost', onclick: () => say(t.sample.replace(/\n+/g, ' '), 'en') }, icon('volume'), 'Nghe mẫu')),
      h('p', { style: { fontWeight: 800, marginTop: '12px' } }, 'Tự chấm: tick những điều mày làm được'),
      t.checklist_vi.map((c, k) => h('label', { class: 'row', style: { minHeight: '44px' } }, boxes[k], h('span', { class: 'small' }, c))),
      h('button', { class: 'btn primary block', onclick: (e) => {
        const score = boxes.filter((b) => b.checked).length / boxes.length;
        saveProgress(pack.id, { task: Math.max(progressOf(pack.id).task || 0, score) });
        addXp('en', 10);
        studied('en');
        commit();
        e.currentTarget.remove();
        add(fb, feedback(score >= 0.8 ? 'right' : 'info', score >= 0.8 ? 'Tốt lắm! Gói này xong rồi.' : 'Đã lưu. Luyện thêm vài lần cho trôi chảy nhé.'),
          h('a', { class: 'btn secondary block', href: '#/travel' }, 'Về danh sách gói'));
      } }, 'Lưu tự chấm')), fb);
    return;
  }
  throw new Error('Không tìm thấy phần này.');
}
