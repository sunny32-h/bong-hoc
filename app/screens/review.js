// Ôn thẻ (flashcard lật 3D). Mỗi khóa một hàng đợi riêng. Có chế độ "Hôm nay bận".
import { h, clear, fill, add } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { store, today, courseData, commit, studied, skill, startTimer } from '../store.js';
import { LANGS, getLang } from '../lang/index.js';
import { dueCards, pickNewCards, introduceCard, guardBoundary, itemOfCard } from '../core/session.js';
import { review, GRADE, gradeFromGame, gameDistractors, GAME_SLOW_MS } from '../core/srs.js';
import { learnedItems, allItems } from '../core/content.js';
import { grade, scoreToGrade } from '../core/grading.js';
import { speakButtons, textInput, wordLabel, ipaText, mascotSays, say } from '../ui/widgets.js';
import { confetti } from '../ui/fx.js';
import { sfx } from '../ui/sound.js';
import { gainHoney, rewardModal, comboMeter, burst } from '../ui/reward.js';
import { comboNext, rewardsOf } from '../core/rewards.js';
import { shuffle } from '../ui/dom.js';

const GRADES = [
  [GRADE.AGAIN, 'Quên', 'lại ngay'], [GRADE.HARD, 'Khó', ''], [GRADE.GOOD, 'Nhớ', ''], [GRADE.EASY, 'Dễ', ''],
];

export async function reviewScreen(view, { query, onCleanup }) {
  const s = store.state;
  const busy = query.get('busy') === '1';
  const gameMode = query.get('mode') === 'game';
  const course = query.get('c') || s.activeCourse;
  if (s.activeCourse !== course) { s.activeCourse = course; document.documentElement.dataset.course = course; }
  const L = LANGS[course];
  const t = today();
  const data = await courseData(course);
  const items = allItems(data.units);
  const groupOf = (cid) => items.get(itemOfCard(cid))?.cognate_group || null;
  startTimer(course);

  // Hàng đợi
  let queue = dueCards(s, course, t, { busy }).map((cid) => ({ cid, isNew: false }));
  if (!busy) {
    const fresh = pickNewCards(s, course, learnedItems(data.units, s.courses[course]), t).fresh;
    queue = queue.concat(fresh.map((f) => ({ cid: f.cid, isNew: true })));
  }
  // Cognate guard ở chỗ nối với khối của khóa kia vừa học hôm nay
  if (s.lastTail?.day === t && s.lastTail.course !== course) {
    const order = guardBoundary(queue.map((q) => q.cid), s.lastTail.groups, groupOf);
    queue = order.map((cid) => queue.find((q) => q.cid === cid));
  }

  const totalStart = queue.length;
  let doneCount = 0, rightCount = 0;
  const shown = [];
  const requeues = {};
  const deadline = busy ? Date.now() + 5 * 60000 : Infinity;

  add(view, h('div', { class: 'row between' },
    h('h1', { style: { margin: 0 } }, busy ? `Hôm nay bận · ${L.label}` : `Ôn thẻ · ${L.name}`),
    h('span', { class: `pill ${course}` }, L.label)));
  // Chọn kiểu ôn: lật thẻ (tự nhớ) hoặc game (chọn nhanh 1 trong 4)
  const qs = (m) => `#/review?c=${course}${busy ? '&busy=1' : ''}${m ? '&mode=game' : ''}`;
  add(view, h('div', { class: 'seg-ctrl review-mode', role: 'group', 'aria-label': 'Kiểu ôn' },
    h('a', { class: 'seg-link', href: qs(false), 'aria-pressed': String(!gameMode) }, icon('cards'), ' Lật thẻ'),
    h('a', { class: 'seg-link', href: qs(true), 'aria-pressed': String(gameMode) }, icon('gamepad'), ' Kiểu game')));
  const meter = gameMode ? comboMeter() : null;
  let combo = 0;
  if (meter) add(view, meter.el);
  const bar = h('span', { style: { width: '0%' } });
  const counter = h('p', { class: 'muted small' });
  const area = h('div');
  add(view, h('div', { class: 'progress', style: { margin: '10px 0 4px' } }, bar), counter, area);

  if (!queue.length) return finish(true);

  function next() {
    bar.style.width = `${totalStart ? (doneCount / (totalStart + Object.values(requeues).reduce((a, b) => a + b, 0))) * 100 : 100}%`;
    if (!queue.length || Date.now() > deadline) return finish(false);
    const q = queue.shift();
    const [itemId, dir] = q.cid.split(':');
    const item = items.get(itemId);
    if (!item) return next();
    if (!s.cards[q.cid]) introduceCard(s, course, q.cid, item, t);
    counter.textContent = `Còn ${queue.length + 1} thẻ${q.isNew ? ' · thẻ mới' : ''}${s.cards[q.cid].hard ? ' · thẻ khó' : ''}`;
    if (gameMode) renderGameCard(q, item, dir); else renderCard(q, item, dir);
  }

  // Ôn kiểu game: hiện từ (hoặc nghĩa), chọn 1 trong 4, có đồng hồ và combo
  // Phương án nhiễu: ưu tiên từ đã học (đỡ gặp từ lạ), thiếu thì lấy cả khóa
  const learnedPool = [...learnedItems(data.units, s.courses[course]).values()].filter((x) => x.meaning_vi && x.lemma);
  const pool = learnedPool.length >= 12 ? learnedPool : [...items.values()].filter((x) => x.meaning_vi && x.lemma);
  function renderGameCard(q, item, dir) {
    const L2 = getLang(course);
    const options = shuffle([item, ...gameDistractors(item, pool)]);
    const askWord = dir === 'recog';
    const started = performance.now();
    let answered = false;
    const timeBar = h('span', {});
    const fb = h('div', { style: { minHeight: '56px' } });
    const choices = h('div', { class: 'choices game-choices' });
    for (const o of options) {
      const b = h('button', { class: 'choice', lang: askWord ? null : course, onclick: () => pick(o, b) }, askWord ? o.meaning_vi : wordLabel(o, course));
      add(choices, b);
    }
    const pick = (o, b) => {
      if (answered) return;
      answered = true;
      const ms = performance.now() - started;
      const ok = o.id === item.id;
      const g = gradeFromGame(ok, ms);
      timeBar.style.animationPlayState = 'paused';
      for (const x of choices.children) x.disabled = true;
      b.classList.add(ok ? 'right' : 'retry');
      if (!ok) [...choices.children][options.indexOf(item)].classList.add('right');
      combo = comboNext(combo, ok);
      const r = rewardsOf(s); if (combo > r.bestCombo) r.bestCombo = combo;
      sfx(ok ? 'correct' : 'wrong');
      if (ok) burst(b);
      meter.update(combo, ok, b);
      say(L2.speakText(item), course);
      fill(fb, h('p', { class: 'small', style: { margin: '8px 0' } },
        ok ? (g === GRADE.GOOD ? 'Đúng và nhanh! Thẻ được chấm "Nhớ".' : 'Đúng, nhưng hơi lâu: chấm "Khó" để ôn sớm hơn.') : `Là: ${L2.display(item)} = ${item.meaning_vi}. Thẻ sẽ quay lại sớm.`),
        h('button', { class: 'btn primary block', onclick: () => rate(q, g, true) }, 'Tiếp', icon('arrowRight')));
      fb.querySelector('button').focus();
    };
    fill(area,
      h('div', { class: 'game-card review-game' },
        h('div', { class: 'rush-timer review-timer', 'aria-hidden': 'true' }, Object.assign(timeBar, { style: `animation-duration:${GAME_SLOW_MS}ms` })),
        h('p', { class: 'small muted', style: { margin: 0 } }, askWord ? 'Nghĩa của từ này là gì?' : `Từ ${LANGS[course].name.toLowerCase()} nào có nghĩa này?`),
        askWord
          ? h('div', { class: 'word review-word', lang: course }, wordLabel(item, course), ' ', speakButtons(L2.speakText(item), course, { compact: true }))
          : h('div', { class: 'word review-word' }, item.meaning_vi),
        choices, fb));
    if (askWord) say(L2.speakText(item), course);
  }

  function back(item) {
    return h('div', { class: 'face back', 'aria-hidden': 'true' },
      h('div', { class: 'word', lang: course }, wordLabel(item, course)),
      ipaText(item),
      h('p', { style: { fontSize: '1.15rem', margin: '8px 0' } }, item.meaning_vi),
      item.pos === 'noun' && item.plural ? h('p', { class: 'small muted', lang: course }, `số nhiều: ${item.plural}`) : null,
      h('p', { class: 'small', lang: course }, item.examples[0][course]),
      h('p', { class: 'small muted' }, item.examples[0].vi));
  }

  function renderCard(q, item, dir) {
    const flip = h('div', { class: 'flip' });
    const inner = h('div', { class: 'flip-inner' });
    const gradesEl = h('div', { class: 'grades', hidden: true, role: 'group', 'aria-label': 'Mức độ nhớ' });
    let suggested = null;
    const reveal = () => {
      flip.classList.add('flipped');
      sfx('flip');
      inner.querySelector('.back')?.setAttribute('aria-hidden', 'false');
      inner.querySelector('.front')?.setAttribute('aria-hidden', 'true');
      gradesEl.hidden = false;
      area.querySelector('.flip-btn')?.remove();
      say(getLang(course).speakText(item), course);
      for (const b of gradesEl.children) if (Number(b.dataset.g) === suggested) b.classList.add('suggest');
      (gradesEl.querySelector('.suggest') || gradesEl.children[2]).focus();
    };
    let front;
    let extra = null;
    if (dir === 'recog') {
      front = h('div', { class: 'face front', role: 'button', tabindex: '0', 'aria-label': 'Thẻ. Chạm để lật', onclick: reveal, onkeydown: (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), reveal()) },
        h('div', { class: 'word', lang: course }, wordLabel(item, course)),
        ipaText(item),
        h('div', { style: { marginTop: '12px' } }, speakButtons(getLang(course).speakText(item), course)),
        h('p', { class: 'small muted', style: { marginTop: '12px' } }, 'Nghĩa là gì? Nghĩ trong đầu rồi chạm để lật.'));
    } else {
      front = h('div', { class: 'face front' },
        h('p', { class: 'small muted' }, 'Gõ bằng ' + LANGS[course].name.toLowerCase() + (course === 'de' && item.pos === 'noun' ? ' (kèm der/die/das)' : '')),
        h('div', { class: 'word', style: { fontSize: '1.6rem' } }, item.meaning_vi));
      const fbBox = h('div');
      const check = () => {
        const r = grade(getLang(course), ti.input.value, getLang(course).recallAnswer(item));
        suggested = scoreToGrade(r.score);
        ti.input.disabled = true; cb.disabled = true;
        fill(fbBox, h('p', { class: 'small', style: { marginTop: '8px' } }, r.score >= 1 ? 'Đúng! ' : r.score > 0 ? 'Gần đúng. ' : 'Chưa đúng. ', r.note || ''));
        reveal();
      };
      const ti = textInput(course, { onEnter: check });
      const cb = h('button', { class: 'btn primary block', style: { marginTop: '8px' }, onclick: check }, 'Kiểm tra');
      extra = h('div', {}, ti.el, cb, fbBox);
      setTimeout(() => ti.input.focus(), 80);
    }
    inner.append(front, back(item));
    flip.append(inner);
    for (const [g, label] of GRADES) {
      add(gradesEl, h('button', { class: `btn ${g === GRADE.AGAIN ? 'secondary' : g === GRADE.GOOD ? 'primary' : 'secondary'}`, 'data-g': g, onclick: () => rate(q, g) }, label));
    }
    const flipBtn = dir === 'recog' ? h('button', { class: 'btn ghost block flip-btn', onclick: reveal }, 'Lật thẻ') : null;
    fill(area, flip, extra, gradesEl, flipBtn);
    if (dir === 'recog') setTimeout(() => front.focus(), 50);
  }

  const gradesElOf = () => area.querySelector('.grades') || area;
  function rate(q, g, fromGame = false) {
    const res = review(s.cards[q.cid], g, t);
    s.cards[q.cid] = res.card;
    s.reviewLog.push([q.cid, new Date().toISOString(), g]);
    if (s.reviewLog.length > 20000) s.reviewLog.splice(0, s.reviewLog.length - 20000);
    skill(course, 'vocab', g >= GRADE.GOOD ? 1 : 0, 1);
    doneCount++;
    if (g >= GRADE.GOOD) { rightCount++; if (!fromGame) { sfx('correct'); gainHoney(1, gradesElOf()); } } else if (!fromGame) sfx('pop');
    shown.push(q.cid);
    if (res.requeue && (requeues[q.cid] || 0) < 3) {
      requeues[q.cid] = (requeues[q.cid] || 0) + 1;
      queue.splice(Math.min(queue.length, 3), 0, { cid: q.cid, isNew: false });
    }
    commit();
    next();
  }

  function finish(empty) {
    if (shown.length) {
      s.lastTail = { day: t, course, groups: shown.slice(-5).map(groupOf) };
      studied(course);
      if (doneCount >= 5) rewardModal({ title: 'Ôn xong rồi!', course, honey: meter ? meter.earned : rightCount, mood: doneCount >= 10 ? 'celebrate' : 'cheer', lines: [`${doneCount} lượt ôn · nhớ ngay ${rightCount}`, meter ? `Combo dài nhất từ trước tới giờ: ${rewardsOf(s).bestCombo}` : 'Mỗi thẻ nhớ được = 1 hũ mật.'] });
    } else if (busy) {
      studied(course);
    }
    commit();
    const other = Object.keys(LANGS).find((c) => c !== course);
    fill(area, 
      mascotSays(course, empty ? 'happy' : 'celebrate'),
      h('h2', { style: { marginTop: '16px' } }, empty ? 'Hôm nay hết thẻ để ôn rồi!' : `Xong ${doneCount} lượt ôn`),
      empty ? h('p', { class: 'muted' }, 'Thẻ mới chỉ xuất hiện sau khi mày học phần Từ vựng của một unit. Vào Lộ trình nhé.')
            : h('p', { class: 'muted' }, `Nhớ ngay: ${rightCount}/${doneCount}.`),
      h('div', { class: 'stack' },
        busy ? h('a', { class: 'btn primary block', href: `#/review?busy=1&c=${other}` }, `Sang ${LANGS[other].name.toLowerCase()} (5 phút)`) : null,
        h('a', { class: busy ? 'btn secondary block' : 'btn primary block', href: '#/home' }, 'Về trang chủ'),
        empty ? h('a', { class: 'btn secondary block', href: '#/path' }, 'Mở Lộ trình') : null));
    bar.style.width = '100%';
    counter.textContent = '';
  }

  onCleanup(() => {});
  next();
}
