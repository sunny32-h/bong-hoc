// Tải nội dung khóa học (JSON), từng unit một để app nhẹ.

const cache = new Map();

async function getJson(path) {
  if (cache.has(path)) return cache.get(path);
  const p = fetch(path).then((r) => {
    if (!r.ok) throw new Error(`Không tải được ${path} (${r.status})`);
    return r.json();
  });
  cache.set(path, p);
  try {
    return await p;
  } catch (e) {
    cache.delete(path);
    throw e;
  }
}

export function loadCourse(course) {
  return getJson(`courses/${course}/course.json`);
}

export async function loadUnit(course, unitMeta) {
  return getJson(`courses/${course}/${unitMeta.file}`);
}

// Danh sách unit phẳng theo thứ tự, kèm cấp
export function flatUnits(courseJson) {
  const out = [];
  for (const lv of courseJson.levels) {
    for (const u of lv.units) out.push({ ...u, level: lv.id, available: !!u.file });
  }
  return out;
}

// Tải mọi unit đã có nội dung (giai đoạn 1 chỉ có vài unit)
export async function loadAvailableUnits(course) {
  const cj = await loadCourse(course);
  const metas = flatUnits(cj).filter((u) => u.available);
  const units = await Promise.all(metas.map((m) => loadUnit(course, m)));
  return { course: cj, metas, units };
}

// Map itemId → item của các unit người học đã mở phần từ vựng
export function learnedItems(units, courseState) {
  const map = new Map();
  for (const u of units) {
    const us = courseState.units[u.id];
    if (!us?.learned && !us?.passed) continue;
    for (const v of u.vocab) map.set(v.id, v);
  }
  return map;
}

export function allItems(units) {
  const map = new Map();
  for (const u of units) for (const v of u.vocab) map.set(v.id, v);
  return map;
}
