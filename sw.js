// Service worker: giữ bản sao app để dùng offline sau lần mở đầu.
// Đổi VERSION mỗi khi cập nhật app để máy tải bản mới.
const VERSION = 'v13-gau-moi';
const SHELL = `shell-${VERSION}`;
const RUNTIME = `runtime-${VERSION}`;

const SHELL_FILES = [
  './', 'index.html', 'manifest.webmanifest', 'assets/css/app.css', 'assets/fonts/fonts.css',
  'assets/fonts/baloo2-latin.woff2', 'assets/fonts/baloo2-latin-ext.woff2', 'assets/fonts/baloo2-vietnamese.woff2',
  'assets/fonts/nunito-latin.woff2', 'assets/fonts/nunito-latin-ext.woff2', 'assets/fonts/nunito-vietnamese.woff2',
  'assets/icons/icon.svg', 'assets/icons/icon-192.png', 'assets/icons/icon-512.png', 'assets/icons/apple-touch-icon.png',
  'app/main.js', 'app/store.js',
  'app/core/dates.js', 'app/core/srs.js', 'app/core/grading.js', 'app/core/state.js', 'app/core/storage.js',
  'app/core/streak.js', 'app/core/unlock.js', 'app/core/session.js', 'app/core/plan.js', 'app/core/ics.js',
  'app/core/content.js', 'app/core/tts.js', 'app/core/recorder.js',
  'app/lang/index.js', 'app/lang/de.js', 'app/lang/en.js',
  'app/ui/dom.js', 'app/ui/icons.js', 'app/ui/mascot.js', 'app/ui/fx.js', 'app/ui/widgets.js', 'app/ui/sound.js', 'app/games/arcade.js', 'app/ui/reward.js', 'app/core/rewards.js', 'app/screens/shop.js',
  'app/games/index.js', 'app/games/basic.js', 'app/games/story.js', 'app/games/rush.js', 'app/games/drills.js',
  'app/core/extras.js', 'app/core/badges.js', 'app/screens/bridge.js', 'app/screens/travel.js', 'app/screens/ielts.js', 'app/core/weak.js', 'app/screens/weak.js',
  'app/screens/home.js', 'app/screens/path.js', 'app/screens/unit.js', 'app/screens/game.js', 'app/screens/test.js',
  'app/screens/review.js', 'app/screens/placement.js', 'app/screens/leveltest.js', 'app/screens/progress.js', 'app/screens/calendar.js', 'app/screens/settings.js', 'app/screens/mistakes.js',
  'courses/de/course.json', 'courses/en/course.json',
  'bridge/bridge.json', 'courses/en/travel.json', 'courses/en/ielts.json',
];

// Đọc course.json để lưu sẵn mọi unit đã có nội dung
async function unitFiles() {
  const out = [];
  for (const c of ['de', 'en']) {
    out.push(`courses/${c}/drills.json`, `courses/${c}/weak.json`);
    try {
      const cj = await (await fetch(`courses/${c}/course.json`)).json();
      for (const lv of cj.levels) {
        if (lv.levelTest) out.push(`courses/${c}/${lv.levelTest}`);
        for (const u of lv.units) if (u.file) out.push(`courses/${c}/${u.file}`);
      }
    } catch {}
  }
  return out;
}

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const shell = await caches.open(SHELL);
    await shell.addAll(SHELL_FILES);
    const rt = await caches.open(RUNTIME);
    await rt.addAll(await unitFiles());
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => ![SHELL, RUNTIME].includes(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  // Nội dung unit (courses/…): lấy bản mới nếu có mạng, không có mạng thì dùng bản đã lưu
  if (url.pathname.includes('/courses/')) {
    e.respondWith(fetch(req).then((res) => {
      const copy = res.clone();
      caches.open(RUNTIME).then((c) => c.put(req, copy));
      return res;
    }).catch(() => caches.match(req)));
    return;
  }
  // Còn lại: dùng bản đã lưu trước, rồi mới tải
  e.respondWith(caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then((res) => {
    if (res.ok || res.type === 'opaque') {
      const copy = res.clone();
      caches.open(RUNTIME).then((c) => c.put(req, copy));
    }
    return res;
  }).catch(() => (req.mode === 'navigate' ? caches.match('index.html') : undefined))));
});
