// Bộ chạy test siêu nhỏ, chạy trong trình duyệt.
export const results = [];
const queue = [];
let currentGroup = '';

export function group(name, fn) {
  currentGroup = name;
  fn();
  currentGroup = '';
}

export function test(name, fn) {
  queue.push({ name: currentGroup ? `${currentGroup} › ${name}` : name, fn });
}

export function assert(cond, msg = 'điều kiện sai') {
  if (!cond) throw new Error(msg);
}

export function eq(a, b, msg) {
  const sa = JSON.stringify(a), sb = JSON.stringify(b);
  if (sa !== sb) throw new Error(`${msg ? msg + ': ' : ''}mong đợi ${sb}, nhận ${sa}`);
}

export async function run() {
  for (const t of queue) {
    try {
      await t.fn();
      results.push({ name: t.name, ok: true });
    } catch (e) {
      results.push({ name: t.name, ok: false, error: e.message });
    }
  }
  return results;
}
