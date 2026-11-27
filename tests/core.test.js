import { group, test, assert, eq } from './harness.js';
import { newCard, review, GRADE, fastTrackCard, isDue, isMastered, gradeFromGame, gameDistractors, GAME_SLOW_MS } from '../app/core/srs.js';
import { balloonRounds, spellTiles, spellable, memoryDeck } from '../app/games/arcade.js';
import { addDays, diffDays, weekdayMon0, startOfWeek } from '../app/core/dates.js';
import { grade, scoreToGrade } from '../app/core/grading.js';
import { de } from '../app/lang/de.js';
import { en } from '../app/lang/en.js';
import { unitStatuses, recordTest } from '../app/core/unlock.js';
import { defaultState, exportBackup, importBackup, migrate } from '../app/core/state.js';
import { pickNewCards, introduceCard, dueCards, guardBoundary, boundaryViolations, cardId } from '../app/core/session.js';
import { markStudied, currentStreak, markCourseStudied, currentCourseStreak } from '../app/core/streak.js';
import { buildIcs } from '../app/core/ics.js';
import { todayBlocks, neglected } from '../app/core/plan.js';
import { checkItem } from '../app/screens/test.js';
import { SHOP, defaultRewards, rewardsOf, comboNext, comboMult, comboMilestone, answerHoney, finishHoney, earn, giftStatus, claimGift, buy, toggleWear } from '../app/core/rewards.js';

const D = '2026-11-27';

group('Ngày tháng', () => {
  test('cộng ngày qua tháng', () => eq(addDays('2026-11-30', 1), '2026-12-01'));
  test('hiệu số ngày', () => eq(diffDays('2026-11-27', '2026-12-04'), 7));
  test('thứ trong tuần (27/11/2026 là thứ Sáu)', () => eq(weekdayMon0(D), 4));
  test('đầu tuần là thứ Hai', () => eq(startOfWeek(D), '2026-11-23'));
});

group('Ôn lặp lại (SM-2)', () => {
  test('thẻ mới: "Nhớ" lần đầu → hỏi lại trong phiên', () => {
    const r = review(newCard('de-x:recog', { today: D }), GRADE.GOOD, D);
    assert(r.requeue, 'phải hỏi lại'); eq(r.card.due, D);
  });
  test('thẻ mới: "Nhớ" hai lần → hẹn ngày mai', () => {
    let c = review(newCard('x', { today: D }), GRADE.GOOD, D).card;
    const r = review(c, GRADE.GOOD, D);
    assert(!r.requeue); eq(r.card.interval, 1); eq(r.card.due, addDays(D, 1));
  });
  test('thẻ mới: "Dễ" → tốt nghiệp ngay, 4 ngày', () => {
    const r = review(newCard('x'), GRADE.EASY, D);
    eq(r.card.interval, 4); assert(!r.card.learning);
  });
  test('khoảng cách tăng dần khi nhớ liên tục: 1 → 6 → ~15', () => {
    let c = review(newCard('x'), GRADE.GOOD, D).card;
    c = review(c, GRADE.GOOD, D).card; eq(c.interval, 1);
    c = review(c, GRADE.GOOD, addDays(D, 1)).card; eq(c.interval, 6);
    c = review(c, GRADE.GOOD, addDays(D, 7)).card; eq(c.interval, 15);
  });
  test('"Quên" thẻ đã thuộc → về bước học, giảm độ dễ, tăng số lần quên', () => {
    let c = { ...newCard('x'), learning: false, reps: 3, interval: 15, ease: 2.5 };
    const r = review(c, GRADE.AGAIN, D);
    assert(r.requeue); eq(r.card.lapses, 1); eq(r.card.interval, 0); assert(r.card.ease < 2.5); assert(r.card.learning);
  });
  test('độ dễ không xuống dưới 1.3', () => {
    let c = { ...newCard('x'), learning: false, reps: 3, interval: 10, ease: 1.35 };
    for (let i = 0; i < 5; i++) c = review({ ...c, learning: false, reps: 2, interval: 5 }, GRADE.AGAIN, D).card;
    assert(c.ease >= 1.3);
  });
  test('sai 4 lần → đánh dấu "khó"', () => {
    let c = newCard('x');
    for (let i = 0; i < 4; i++) c = review(c, GRADE.AGAIN, D).card;
    assert(c.hard);
  });
  test('"Khó" vẫn tăng nhẹ khoảng cách, không về 0', () => {
    const c = { ...newCard('x'), learning: false, reps: 3, interval: 10, ease: 2.5 };
    const r = review(c, GRADE.HARD, D);
    eq(r.card.interval, 12); assert(r.card.ease < 2.5);
  });
  test('khoảng cách tối đa 365 ngày', () => {
    const c = { ...newCard('x'), learning: false, reps: 9, interval: 300, ease: 3 };
    eq(review(c, GRADE.EASY, D).card.interval, 365);
  });
  test('thẻ "Đi nhanh" hẹn sau 4 ngày, chưa đến hạn hôm nay', () => {
    const c = fastTrackCard('en-x:recog', D);
    eq(c.due, addDays(D, 4)); assert(!isDue(c, D)); assert(isDue(c, addDays(D, 4)));
  });
  test('nhớ vững khi khoảng cách ≥ 21 ngày', () => {
    assert(isMastered({ learning: false, interval: 21 })); assert(!isMastered({ learning: false, interval: 20 }));
  });
});

group('Chấm điểm tiếng Đức', () => {
  test('đúng hoàn toàn', () => eq(grade(de, 'der Tisch', 'der Tisch').score, 1));
  test('chữ đầu câu viết hoa vẫn đúng', () => eq(grade(de, 'Der Tisch', 'der Tisch').score, 1));
  test('ae/oe/ue/ss được chấp nhận nhưng có nhắc', () => {
    const r = grade(de, 'die Buecher', 'die Bücher');
    eq(r.score, 1); assert(r.note && r.note.includes('die Bücher'));
  });
  test('gross thay cho groß', () => eq(grade(de, 'gross', 'groß').score, 1));
  test('danh từ viết thường → gần đúng (0.5) và nhắc viết hoa', () => {
    const r = grade(de, 'der tisch', 'der Tisch');
    eq(r.score, 0.5); assert(r.note.includes('viết hoa'));
  });
  test('sai mạo từ → sai', () => eq(grade(de, 'die Tisch', 'der Tisch').score, 0));
  test('thiếu umlaut hoàn toàn → sai', () => eq(grade(de, 'die Bucher', 'die Bücher').score, 0));
  test('khoảng trắng thừa và dấu chấm cuối không tính', () => eq(grade(de, '  Das ist  ein Stuhl. ', 'Das ist ein Stuhl').score, 1));
  test('nhiều đáp án', () => eq(grade(de, 'schön', ['schoen', 'schön']).score, 1));
  test('chép chính tả bỏ qua dấu câu', () => eq(grade(de, 'Das Zimmer ist groß', 'Das Zimmer ist groß.', { ignorePunctuation: true }).score, 1));
});

group('Chấm điểm tiếng Anh', () => {
  test('không phân biệt hoa thường', () => eq(grade(en, 'Boxes', 'boxes').score, 1));
  test('thiếu -s → sai và nhắc âm cuối', () => {
    const r = grade(en, 'I have two book', 'I have two books');
    eq(r.score, 0); assert(r.note.includes('-s'));
  });
  test('city → citys là sai', () => eq(grade(en, 'citys', 'cities').score, 0));
  test('a/an nhầm → nhắc quy tắc', () => assert(grade(en, 'a umbrella', 'an umbrella').note.includes('an')));
  test('chấp nhận cách viết Anh-Anh', () => eq(grade(en, 'colour', 'color').score, 1));
  test('điểm → mức nhớ', () => { eq(scoreToGrade(1), 2); eq(scoreToGrade(0.5), 1); eq(scoreToGrade(0), 0); });
  test('câu kiểm tra trắc nghiệm', () => { assert(checkItem(en, { type: 'mc', answer: 2 }, 2)); assert(!checkItem(en, { type: 'mc', answer: 2 }, 1)); });
  test('câu kiểm tra tự gõ', () => assert(checkItem(en, { type: 'type', answer: ['knife', 'a knife'] }, 'a knife')));
});

group('Mở khóa unit', () => {
  const units = [{ id: 'u0', available: false }, { id: 'u1', available: true }, { id: 'u2', available: false }, { id: 'u3', available: true }, { id: 'u4', available: true }];
  test('unit có nội dung đầu tiên mở, sau đó khóa', () => {
    const st = unitStatuses(units, { units: {} });
    eq([...st.values()], ['soon', 'open', 'soon', 'locked', 'locked']);
  });
  test('qua 80% → mở unit kế tiếp', () => {
    const cs = { units: {} };
    const r = recordTest(cs, 'u1', 0.8);
    assert(r.passedNow);
    eq([...unitStatuses(units, cs).values()], ['soon', 'done', 'soon', 'open', 'locked']);
  });
  test('79% chưa qua', () => {
    const cs = { units: {} };
    assert(!recordTest(cs, 'u1', 0.79).passed);
    eq(unitStatuses(units, cs).get('u3'), 'locked');
  });
  test('làm lại điểm thấp hơn không mất trạng thái đã qua, giữ điểm cao nhất', () => {
    const cs = { units: {} };
    recordTest(cs, 'u1', 0.9); const r = recordTest(cs, 'u1', 0.5);
    assert(r.passed && !r.passedNow); eq(cs.units.u1.best, 0.9); eq(cs.units.u1.attempts, 2);
  });
});

function stateWith(items) {
  const s = defaultState();
  return { s, items: new Map(items.map((x) => [x.id, x])) };
}

group('Hai hàng đợi tách biệt', () => {
  test('thẻ khóa Đức không bao giờ lọt vào hàng đợi Anh', () => {
    const s = defaultState();
    s.cards['de-a:recog'] = { ...newCard('de-a:recog', { today: '2026-11-20' }), learning: false, due: D };
    s.cards['en-b:recog'] = { ...newCard('en-b:recog', { today: '2026-11-20' }), learning: false, due: D };
    eq(dueCards(s, 'en', D), ['en-b:recog']);
    eq(dueCards(s, 'de', D), ['de-a:recog']);
  });
  test('thẻ khó lên trước, rồi theo ngày đến hạn', () => {
    const s = defaultState();
    const mk = (id, due, hard) => (s.cards[id] = { ...newCard(id, { today: '2026-11-01' }), learning: false, due, hard });
    mk('de-1:recog', '2026-11-20', false); mk('de-2:recog', '2026-11-25', true); mk('de-3:recog', '2026-11-10', false);
    eq(dueCards(s, 'de', D), ['de-2:recog', 'de-3:recog', 'de-1:recog']);
  });
  test('giới hạn số thẻ ôn', () => {
    const s = defaultState();
    for (let i = 0; i < 30; i++) s.cards[`en-${i}:recog`] = { ...newCard(`en-${i}:recog`, { today: '2026-11-01' }), learning: false, due: D };
    eq(dueCards(s, 'en', D, { cap: 10 }).length, 10);
  });
  test('giới hạn thẻ mới mỗi ngày theo từng khóa', () => {
    const { s, items } = stateWith(Array.from({ length: 20 }, (_, i) => ({ id: `de-v${i}`, cognate_group: null })));
    s.settings.newPerDay.de = 5;
    const r = pickNewCards(s, 'de', items, D);
    eq(r.fresh.length, 5);
    for (const f of r.fresh) introduceCard(s, 'de', f.cid, items.get(f.itemId), D);
    eq(pickNewCards(s, 'de', items, D).fresh.length, 0, 'hết suất thẻ mới hôm nay');
  });
  test('chiều "tự nhớ lại" chỉ mở sau khi chiều "nhận ra" đã học từ hôm trước', () => {
    const { s, items } = stateWith([{ id: 'en-v1', cognate_group: null }]);
    introduceCard(s, 'en', cardId('en-v1', 'recog'), items.get('en-v1'), '2026-11-26');
    const r = pickNewCards(s, 'en', items, D);
    eq(r.fresh.map((x) => x.dir), ['recall']);
  });
});

group('Cognate guard (từ đồng gốc Đức–Anh)', () => {
  test('Buch đã giới thiệu hôm nay → book bị lùi sang mai', () => {
    const s = defaultState();
    const deItems = new Map([['de-buch', { id: 'de-buch', cognate_group: 'buch-book' }]]);
    const enItems = new Map([['en-book', { id: 'en-book', cognate_group: 'buch-book' }], ['en-bag', { id: 'en-bag', cognate_group: null }]]);
    for (const f of pickNewCards(s, 'de', deItems, D).fresh) introduceCard(s, 'de', f.cid, deItems.get(f.itemId), D);
    const r = pickNewCards(s, 'en', enItems, D);
    eq(r.fresh.map((x) => x.itemId), ['en-bag']);
    eq(r.deferred, ['en-book']);
    eq(pickNewCards(s, 'en', enItems, addDays(D, 1)).fresh.map((x) => x.itemId).includes('en-book'), true, 'hôm sau được học');
  });
  test('chỗ nối hai khối: 5 thẻ đầu khối sau không trùng nhóm với 5 thẻ cuối khối trước', () => {
    const groups = { 'en-book:recog': 'buch-book', 'en-house:recog': 'haus-house' };
    const groupOf = (c) => groups[c] || null;
    const queue = ['en-book:recog', 'en-a:recog', 'en-house:recog', 'en-b:recog', 'en-c:recog', 'en-d:recog', 'en-e:recog'];
    const out = guardBoundary(queue, ['buch-book', null, 'haus-house'], groupOf);
    eq(boundaryViolations(['x', 'y', 'z'].map(() => null).concat([]), out, () => null).length, 0);
    eq(boundaryViolations(['de-buch', 'de-haus'], out, (c) => ({ 'de-buch': 'buch-book', 'de-haus': 'haus-house' }[c] || groupOf(c))).length, 0);
    eq(out.length, queue.length, 'không mất thẻ nào');
    eq(out.slice(-2), ['en-book:recog', 'en-house:recog']);
  });
  test('không có nhóm trùng thì giữ nguyên thứ tự', () => {
    const q = ['a', 'b', 'c'];
    eq(guardBoundary(q, ['x'], () => null), q);
  });
});

group('Chuỗi ngày', () => {
  test('học ngày liên tiếp → tăng chuỗi', () => {
    const st = { shared: 0, last: null, freezes: 0, best: 0 };
    markStudied(st, '2026-11-25'); markStudied(st, '2026-11-26'); markStudied(st, '2026-11-26');
    eq(st.shared, 2);
  });
  test('7 ngày liền → được 1 lần đóng băng (tối đa 2)', () => {
    const st = { shared: 0, last: null, freezes: 0, best: 0 };
    for (let i = 0; i < 21; i++) markStudied(st, addDays('2026-11-01', i));
    eq(st.freezes, 2); eq(st.shared, 21);
  });
  test('lỡ 1 ngày có đóng băng → giữ chuỗi', () => {
    const st = { shared: 5, last: '2026-11-25', freezes: 1, best: 5 };
    const r = markStudied(st, D);
    assert(r.usedFreeze); eq(st.shared, 6); eq(st.freezes, 0);
  });
  test('lỡ 1 ngày không có đóng băng → về 1', () => {
    const st = { shared: 5, last: '2026-11-25', freezes: 0, best: 5 };
    markStudied(st, D); eq(st.shared, 1); eq(st.best, 5);
  });
  test('chuỗi hiển thị về 0 khi lỡ quá lâu', () => {
    eq(currentStreak({ shared: 5, last: '2026-11-20', freezes: 2 }, D), 0);
    eq(currentStreak({ shared: 5, last: '2026-11-26', freezes: 0 }, D), 5);
  });
  test('chuỗi riêng từng khóa', () => {
    const cs = { streak: 0, lastStudied: null };
    markCourseStudied(cs, '2026-11-26'); markCourseStudied(cs, D);
    eq(currentCourseStreak(cs, D), 2);
    eq(currentCourseStreak(cs, addDays(D, 3)), 0);
  });
});

group('Sao lưu', () => {
  test('xuất rồi nhập lại không mất dữ liệu (gộp cả hai khóa)', () => {
    const s = defaultState();
    s.cards['de-a:recog'] = newCard('de-a:recog', { today: D });
    s.cards['en-b:recall'] = newCard('en-b:recall', { today: D });
    s.courses.de.units['de-a1-u04'] = { best: 0.9, passed: true, attempts: 1 };
    s.settings.accent = 'uk';
    const back = importBackup(exportBackup(s));
    eq(back.cards, s.cards); eq(back.courses.de.units, s.courses.de.units); eq(back.settings.accent, 'uk');
  });
  test('file không phải JSON → báo lỗi tiếng Việt', () => {
    let msg = '';
    try { importBackup('abc'); } catch (e) { msg = e.message; }
    assert(msg.includes('JSON'));
  });
  test('file của app khác → từ chối', () => {
    let msg = '';
    try { importBackup(JSON.stringify({ app: 'khac', state: {} })); } catch (e) { msg = e.message; }
    assert(msg.includes('không phải'));
  });
  test('state cũ thiếu trường mới vẫn mở được', () => {
    const s = migrate({ version: 1, courses: { de: { xp: 10 } }, settings: { accent: 'uk' } });
    eq(s.courses.de.xp, 10); eq(s.settings.accent, 'uk'); eq(s.settings.newPerDay.en, 12); assert(s.courses.en.units);
  });
});

group('Kế hoạch hôm nay và lịch', () => {
  test('song song: 40/30 phút', () => {
    const s = defaultState();
    eq(todayBlocks(s.settings, D).map((b) => [b.course, b.minutes, b.role]), [['de', 40, 'main'], ['en', 30, 'main']]);
  });
  test('luân phiên: một khóa chính, khóa kia 5 phút duy trì, đổi theo ngày', () => {
    const s = defaultState(); s.settings.mode = 'alternate';
    const a = todayBlocks(s.settings, D).find((b) => b.role === 'main').course;
    const b = todayBlocks(s.settings, addDays(D, 1)).find((x) => x.role === 'main').course;
    assert(a !== b);
  });
  test('tập trung: khóa kia chỉ ôn 10 phút', () => {
    const s = defaultState(); s.settings.mode = 'focus'; s.settings.focusCourse = 'en';
    eq(todayBlocks(s.settings, D).find((b) => b.course === 'de'), { course: 'de', minutes: 10, role: 'maintain' });
  });
  test('gợi ý khi bỏ bê ≥ 3 ngày', () => {
    const s = defaultState(); s.courses.de.lastStudied = '2026-11-23'; s.courses.en.lastStudied = D;
    eq(neglected(s, D), [{ course: 'de', days: 4 }]);
  });
  test('file .ics có lặp lại hằng tuần đúng ngày', () => {
    const ics = buildIcs([{ title: 'Học', weekdays: [0, 2, 4], time: '19:30', minutes: 75, startDay: D }], new Date('2026-11-27T00:00:00Z'));
    assert(ics.includes('RRULE:FREQ=WEEKLY;BYDAY=MO,WE,FR'));
    assert(ics.includes('DTSTART:20261127T193000'));
    assert(ics.includes('DTEND:20261127T204500'));
    assert(ics.startsWith('BEGIN:VCALENDAR') && ics.includes('\r\n'));
  });
});

import { pickPlacementItems, placementResult } from '../app/screens/placement.js';
import { levelScore } from '../app/screens/leveltest.js';
import { gamesFor } from '../app/games/index.js';
import { LANGS } from '../app/lang/index.js';
import { shuffleChoices } from '../app/ui/dom.js';
import { levelCleared, bridgeUnlocked, travelUnlocked, ieltsUnlocked, ieltsB2Unlocked } from '../app/core/extras.js';
import { badges } from '../app/core/badges.js';
import { TOPICS, sEnding, edEnding, stressInfo, recommend, frontierId, mergedUnit, pool } from '../app/core/weak.js';
import { unitRank, reached, casesFor, kasusPool, ARTICLES, fillSentence, TENSES } from '../app/games/drills.js';

group('Kiểm tra đầu vào và thi cuối cấp', () => {
  const mk = (id) => ({ id, title: id, test: { items: [
    { type: 'mc', skill: 'listening', q_vi: 'x', options: ['a', 'b'], answer: 0 },
    { type: 'mc', skill: 'grammar', q_vi: 'g', options: ['a', 'b'], answer: 0 },
    { type: 'mc', skill: 'vocab', q_vi: 'v', options: ['a', 'b'], answer: 1 },
  ] } });
  test('lấy 1 câu ngữ pháp + 1 câu từ vựng mỗi unit', () => {
    const items = pickPlacementItems([mk('u1'), mk('u2')]);
    eq(items.map((x) => `${x.unit}:${x.skill}`), ['u1:grammar', 'u1:vocab', 'u2:grammar', 'u2:vocab']);
  });
  test('unit đúng hết → đã nắm; unit bắt đầu = unit đầu tiên chưa nắm', () => {
    const items = pickPlacementItems([mk('u1'), mk('u2'), mk('u3')]);
    const r = placementResult(items, [true, true, true, false, true, true], ['u1', 'u2', 'u3']);
    eq(r.mastered, ['u1', 'u3']); eq(r.start, 'u2');
  });
  test('đúng hết mọi unit → không có unit bắt đầu', () => {
    const items = pickPlacementItems([mk('u1')]);
    eq(placementResult(items, [true, true], ['u1']).start, null);
  });
  test('điểm thi cuối cấp = tổng phần chấm tự động', () => {
    eq(levelScore([{ right: 5, total: 6 }, { right: 4, total: 6 }, { right: 3, total: 5 }]), 12 / 17);
    eq(levelScore([]), 0);
  });
  test('game riêng tự ẩn khi unit thiếu dữ liệu', () => {
    const unit = { vocab: [{ pos: 'noun' }, { pos: 'verb' }], practice: { build: [1], gap: [1], dictation: [1], dialogue: {}, fix: [1] } };
    assert(!gamesFor(LANGS.de, unit).includes('derdiedas'));
    assert(!gamesFor(LANGS.en, unit).includes('aanthe'));
    assert(!gamesFor(LANGS.de, unit).includes('match'), 'ít hơn 6 từ thì ẩn Ghép cặp');
  });
  test('huy hiệu tính từ tiến độ thật', () => {
    const st = defaultState();
    const got = () => badges(st).filter((b) => b.got).map((b) => b.id);
    eq(got(), []);
    st.courses.de.units['de-a1-u00'] = { passed: true };
    eq(got(), ['first-unit']);
    st.courses.en.units['en-a1-u00'] = { passed: true };
    st.streak.best = 7;
    st.courses.de.levels = { A1: { passed: true } };
    eq(got(), ['first-unit', 'both', 'streak-7', 'de-a1']);
  });
  test('mở mô-đun mở rộng theo cấp đã qua', () => {
    const units = [{ id: 'en-a1-u00', level: 'A1', available: true }, { id: 'en-a1-u01', level: 'A1', available: true },
      { id: 'en-a2-u00', level: 'A2', available: true }, { id: 'en-b1-u00', level: 'B1', available: false }];
    const st = defaultState();
    assert(!levelCleared(units, st.courses.en, 'A1'));
    st.courses.en.units['en-a1-u00'] = { passed: true };
    assert(!levelCleared(units, st.courses.en, 'A1'), 'còn 1 unit chưa qua');
    st.courses.en.placement = { mastered: ['en-a1-u01'] };
    assert(levelCleared(units, st.courses.en, 'A1'), 'kiểm tra đầu vào đã nắm thì tính là qua');
    assert(!levelCleared(units, st.courses.en, 'B1'), 'cấp chưa có nội dung không tính là qua');
    assert(!bridgeUnlocked(st, units), 'chưa qua unit tiếng Đức nào');
    st.courses.de.units['de-a1-u00'] = { passed: true };
    assert(bridgeUnlocked(st, units));
    assert(travelUnlocked(st, units));
    st.settings.travel = false;
    assert(!travelUnlocked(st, units), 'tắt trong Cài đặt');
    assert(!ieltsUnlocked(st, units));
    st.courses.en.units['en-a2-u00'] = { passed: true };
    assert(ieltsUnlocked(st, units), 'khóa chưa có B1 → mốc dự phòng: qua A2');
    const withB1 = [...units, { id: 'en-b1-u04', level: 'B1', available: true }];
    assert(!ieltsUnlocked(st, withB1), 'có B1 → phải qua B1 Unit 5');
    st.courses.en.units['en-b1-u04'] = { passed: true };
    assert(ieltsUnlocked(st, withB1));
    const fullB1 = [...withB1, { id: 'en-b1-u05', level: 'B1', available: true }];
    assert(!ieltsB2Unlocked(st, fullB1), 'phần IELTS nâng cao: phải qua hết B1');
    st.courses.en.placement.mastered.push('en-b1-u05');
    assert(ieltsB2Unlocked(st, fullB1));
    st.settings.ielts = false;
    assert(!ieltsB2Unlocked(st, fullB1), 'tắt IELTS thì tắt cả phần nâng cao');
    eq(defaultState().settings.ieltsType, 'undecided');
  });
  test('thứ tự unit dùng để mở bài luyện', () => {
    assert(unitRank('de-a2-u03') > unitRank('de-a1-u14'));
    assert(reached('de-a1-u06', 'de-a1-u06') && !reached('de-a1-u05', 'de-a1-u06'));
    eq(casesFor('de-a1-u04'), ['nom']);
    eq(casesFor('de-a1-u10'), ['nom', 'akk']);
    eq(casesFor('de-a2-u05'), ['nom', 'akk', 'dat']);
  });
  test('Kasus: đáp án khớp bảng mạo từ và nằm trong lựa chọn', () => {
    const unit = { id: 'de-a2-u05', vocab: [
      { pos: 'noun', gender: 'm', article: 'der', lemma: 'Tisch' }, { pos: 'noun', gender: 'f', article: 'die', lemma: 'Lampe' },
      { pos: 'noun', gender: 'n', article: 'das', lemma: 'Bett' }] };
    for (let k = 0; k < 20; k++) for (const q of kasusPool(unit)) {
      eq(q.answer, ARTICLES[q.kind][q.cs][q.v.gender]);
      assert(q.options.includes(q.answer) && new Set(q.options).size === q.options.length);
    }
    eq(ARTICLES.def.dat.f, 'der'); eq(ARTICLES.indef.akk.m, 'einen');
  });
  test('Dòng thời gian: ghép câu đúng chỗ trống', () => {
    eq(fillSentence('___ you ever ___ durian?', 'Have … tried'), 'Have you ever tried durian?');
    eq(fillSentence('Your bag looks heavy. I ___ it for you.', "'ll carry"), "Your bag looks heavy. I'll carry it for you.");
    assert(Object.keys(TENSES).length === 11);
  });
  test('xáo lựa chọn trắc nghiệm vẫn giữ đúng đáp án', () => {
    const q = { q_vi: '?', options: ['đúng', 'sai 1', 'sai 2', 'sai 3'], answer: 0 };
    const seen = new Set();
    for (let k = 0; k < 40; k++) {
      const r = shuffleChoices(q);
      eq(r.options[r.answer], 'đúng');
      eq([...r.options].sort().join(), [...q.options].sort().join());
      seen.add(r.answer);
    }
    assert(seen.size > 1, 'đáp án đúng phải đổi vị trí');
    eq(q.options[0], 'đúng', 'không sửa câu gốc');
    const typed = { type: 'type', answer: ['x'] };
    eq(shuffleChoices(typed), typed);
  });
});

group('Luyện điểm yếu', () => {
  test('đuôi -s và -ed đọc theo âm cuối trong IPA', () => {
    eq(sEnding('/bʊk/'), 's'); eq(sEnding('/dɔɡ/'), 'z'); eq(sEnding('/bʌs/'), 'ɪz'); eq(sEnding('/ˈpeɪdʒ/'), 'ɪz'); eq(sEnding('/ɡrup/'), 's');
    eq(edEnding('/wɔnt/'), 'ɪd'); eq(edEnding('/nid/'), 'ɪd'); eq(edEnding('/wɑʃ/'), 't'); eq(edEnding('/kliːn/'), 'd'); eq(edEnding('/ˈɛvə(ɹ)/'), 'd');
  });
  test('trọng âm lấy từ vị trí dấu ˈ', () => {
    eq(stressInfo('/ˈfoʊtəˌɡɹæf/'), null, 'có trọng âm phụ → bỏ qua cho chắc');
    eq(stressInfo('/fəˈtɑɡrəfi/'), { syllables: 4, stressed: 2 });
    eq(stressInfo('/ˈhoʊtɛl/'), { syllables: 2, stressed: 1 });
    eq(stressInfo('/hoʊˈtɛl/'), { syllables: 2, stressed: 2 });
    eq(stressInfo('/kæt/'), null, 'một âm tiết → không hỏi');
  });
  test('mốc tiến độ và unit gộp chỉ lấy unit đã học', () => {
    const units = [{ id: 'de-a1-u00', vocab: [{ lemma: 'a' }] }, { id: 'de-a1-u01', vocab: [{ lemma: 'b' }] }, { id: 'de-a1-u02', vocab: [{ lemma: 'c' }] }];
    eq(frontierId(units, { units: {} }), 'de-a1-u00', 'chưa học gì → unit đầu');
    const cs = { units: { 'de-a1-u00': { passed: true } }, placement: { mastered: ['de-a1-u01'] } };
    eq(frontierId(units, cs), 'de-a1-u01');
    eq(mergedUnit('de', units, cs).vocab.map((v) => v.lemma), ['a', 'b']);
  });
  test('gợi ý chủ đề theo lỗi gần đây và điểm thấp', () => {
    const st = { mistakes: [
      { course: 'de', kind: 'kasus', date: '2026-11-20', fixed: false }, { course: 'de', kind: 'kasus', date: '2026-11-21', fixed: false },
      { course: 'de', kind: 'verbpos', date: '2026-01-01', fixed: false }, { course: 'en', kind: 'tenses', date: '2026-11-20', fixed: false },
      { course: 'de', kind: 'derdiedas', date: '2026-11-22', fixed: true }],
      extras: { weak: { de: { sz: { last: 0.5 } } } } };
    eq(recommend(st, 'de', TOPICS.de, '2026-11-27').map((r) => r.id), ['sz', 'kasus'], 'điểm thấp + lỗi gần đây; bỏ lỗi cũ và lỗi đã sửa');
  });
  test('bộ câu tự sinh từ dữ liệu đã kiểm chứng', () => {
    const unit = { id: 'en-a2-u00', vocab: [
      { lemma: 'book', pos: 'noun', plural: 'books', ipa: { us: '/bʊk/' } }, { lemma: 'child', pos: 'noun', plural: 'children', irregular: true, ipa: { us: '/tʃaɪld/' } },
      { lemma: 'want', pos: 'verb', past: 'wanted', ipa: { us: '/wɑnt/' } }, { lemma: 'go', pos: 'verb', past: 'went', irregular: true, ipa: { us: '/ɡoʊ/' } }] };
    const t = (id) => TOPICS.en.find((x) => x.id === id);
    const ps = pool(t('plural_s'), { course: 'en', unit });
    eq(ps.length, 1, 'bỏ số nhiều bất quy tắc'); eq(ps[0].answer, '/s/');
    const ed = pool(t('past_ed'), { course: 'en', unit });
    eq(ed.length, 1, 'bỏ quá khứ bất quy tắc'); eq(ed[0].answer, '/ɪd/');
    const de = { id: 'de-a1-u04', vocab: [{ lemma: 'Bahnhof', pos: 'noun', article: 'der', gender: 'm', rule: 'compound', examples: [{ de: 'Wo ist der Bahnhof?' }] }] };
    const caps = pool(TOPICS.de.find((x) => x.id === 'caps'), { course: 'de', unit: de });
    eq(caps[0].options, ['Wo ist der Bahnhof?', 'Wo ist der bahnhof?']);
    eq(pool(TOPICS.de.find((x) => x.id === 'compound'), { course: 'de', unit: de })[0].answer, 'der');
  });
});


group('Phần thưởng mật ong', () => {
  test('combo tăng khi đúng, về 0 khi sai', () => { eq(comboNext(4, true), 5); eq(comboNext(7, false), 0); });
  test('hệ số mật ong: ×1, ×2 từ combo 5, ×3 từ combo 10', () => { eq(comboMult(4), 1); eq(comboMult(5), 2); eq(comboMult(10), 3); eq(answerHoney(12), 3); });
  test('mốc combo khen to: 3, 5, 10, 15', () => { assert(comboMilestone(3) && comboMilestone(5) && comboMilestone(10) && comboMilestone(15)); assert(!comboMilestone(4) && !comboMilestone(11)); });
  test('thưởng xong lượt: 5, hoàn hảo (≥3 câu) thêm 10, lượt trống 0', () => { eq(finishHoney(3, 4), 5); eq(finishHoney(5, 5), 15); eq(finishHoney(2, 2), 5); eq(finishHoney(0, 0), 0); });
  test('state cũ không có rewards → tạo mặc định, giữ dữ liệu cũ', () => {
    const st = { extras: { rewards: { honey: 7 } } };
    const r = rewardsOf(st);
    eq(r.honey, 7); eq(r.wear.hat, null); eq(r.gift.streak, 0); assert(Array.isArray(r.owned));
    const r2 = rewardsOf({}); eq(r2.honey, 0);
  });
  test('cộng mật: làm tròn, không âm, cộng cả tổng đã kiếm', () => { const r = defaultRewards(); earn(r, 2.6); earn(r, -5); eq(r.honey, 3); eq(r.earned, 3); });
  test('quà ngày: 10 → 12 khi mở hai ngày liền, mở lại cùng ngày = 0', () => {
    const r = defaultRewards();
    eq(claimGift(r, D), 10); eq(claimGift(r, D), 0);
    eq(giftStatus(r, D).ready, false);
    eq(claimGift(r, addDays(D, 1)), 12); eq(r.gift.streak, 2);
  });
  test('quà ngày: bỏ một ngày thì về 10; tối đa 30', () => {
    const r = defaultRewards();
    r.gift = { day: D, streak: 5 };
    eq(giftStatus(r, addDays(D, 2)).amount, 10);
    r.gift = { day: D, streak: 40 };
    eq(giftStatus(r, addDays(D, 1)).amount, 30);
  });
  test('mua đồ: đủ mật thì trừ mật, có đồ, mặc luôn; không mua lại được', () => {
    const r = defaultRewards(); r.honey = 30;
    const it = SHOP.find((x) => x.id === 'bow');
    assert(buy(r, 'bow').ok); eq(r.honey, 30 - it.cost); eq(r.wear.hat, 'bow');
    assert(!buy(r, 'bow').ok, 'không mua trùng');
  });
  test('mua đồ: thiếu mật thì báo, không trừ', () => { const r = defaultRewards(); r.honey = 5; const res = buy(r, 'crown'); assert(!res.ok); eq(r.honey, 5); eq(r.owned.length, 0); });
  test('mặc / tháo đồ đã có; đồ chưa có thì không mặc được', () => {
    const r = defaultRewards(); r.owned = ['night'];
    assert(toggleWear(r, 'night')); eq(r.wear.decor, 'night');
    toggleWear(r, 'night'); eq(r.wear.decor, null);
    assert(!toggleWear(r, 'crown'));
  });
  test('mọi món trong tiệm có id riêng, giá dương, slot hợp lệ', () => {
    eq(new Set(SHOP.map((x) => x.id)).size, SHOP.length);
    assert(SHOP.every((x) => x.cost > 0 && ['hat', 'decor', 'burst'].includes(x.slot)));
  });
});

group('Game mới và ôn kiểu game', () => {
  const V = Array.from({ length: 10 }, (_, i) => ({ id: 'x' + i, lemma: 'word' + 'abcdefghij'[i], meaning_vi: 'nghĩa ' + i, pos: i % 2 ? 'noun' : 'verb' }));
  test('bóng bay: mỗi lượt 4 bóng, có đúng 1 đáp án, không trùng nghĩa', () => {
    const r = balloonRounds(V, 8);
    eq(r.length, 8);
    for (const x of r) {
      eq(x.options.length, 4);
      eq(x.options.filter((o) => o.id === x.answer.id).length, 1);
      eq(new Set(x.options.map((o) => o.meaning_vi)).size, 4);
    }
  });
  test('đánh vần: chỉ nhận từ đơn 3–12 chữ; ô chữ chứa đủ chữ của từ + 2 chữ thừa', () => {
    assert(spellable({ lemma: 'Käse' }) && spellable({ lemma: 'museum' }));
    assert(!spellable({ lemma: 'ice cream' }) && !spellable({ lemma: 'Spannungsbogen' }) && !spellable({ lemma: 'go' }));
    const t = spellTiles('Käse', 2);
    eq(t.length, 6);
    const chars = t.map((x) => x.ch);
    for (const ch of 'Käse') assert(chars.includes(ch), ch);
  });
  test('lật thẻ: 6 cặp = 12 thẻ, mỗi từ có 1 thẻ từ + 1 thẻ nghĩa', () => {
    const d = memoryDeck(V, 6);
    eq(d.length, 12);
    const keys = new Set(d.map((c) => c.key));
    eq(keys.size, 6);
    for (const k of keys) eq(d.filter((c) => c.key === k).map((c) => c.kind).sort().join(), 'meaning,word');
  });
  test('ôn kiểu game: sai = Quên, đúng nhanh = Nhớ, đúng chậm = Khó, không bao giờ Dễ', () => {
    eq(gradeFromGame(false, 500), GRADE.AGAIN);
    eq(gradeFromGame(true, 2000), GRADE.GOOD);
    eq(gradeFromGame(true, GAME_SLOW_MS + 1), GRADE.HARD);
  });
  test('ôn kiểu game: 3 phương án nhiễu khác nghĩa, ưu tiên cùng từ loại', () => {
    const d = gameDistractors(V[1], V, 3);
    eq(d.length, 3);
    assert(d.every((x) => x.id !== V[1].id && x.meaning_vi !== V[1].meaning_vi));
    assert(d.every((x) => x.pos === 'noun'));
  });
});
