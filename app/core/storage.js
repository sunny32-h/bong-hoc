// Lưu state vào IndexedDB (kho dữ liệu có sẵn trong trình duyệt).
// Máy không có IndexedDB thì dùng localStorage.

const DB = 'song-ngu';
const STORE = 'kv';
const KEY = 'state';

function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbGet() {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly').objectStore(STORE).get(KEY);
    tx.onsuccess = () => resolve(tx.result ?? null);
    tx.onerror = () => reject(tx.error);
  });
}

async function idbSet(value) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(value, KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

const hasIdb = typeof indexedDB !== 'undefined';

export async function loadRaw() {
  try {
    if (hasIdb) return await idbGet();
  } catch (e) {
    console.warn('IndexedDB lỗi, dùng localStorage', e);
  }
  const s = localStorage.getItem(DB);
  return s ? JSON.parse(s) : null;
}

let pending = null;
export function saveRaw(state) {
  // Gộp nhiều lần lưu liên tiếp thành một
  clearTimeout(pending);
  return new Promise((resolve) => {
    pending = setTimeout(async () => {
      const plain = JSON.parse(JSON.stringify(state));
      try {
        if (hasIdb) await idbSet(plain);
        else localStorage.setItem(DB, JSON.stringify(plain));
      } catch (e) {
        localStorage.setItem(DB, JSON.stringify(plain));
      }
      resolve();
    }, 150);
  });
}

// Xin trình duyệt đừng tự xóa dữ liệu khi máy đầy bộ nhớ.
export async function requestPersist() {
  try {
    if (navigator.storage?.persist) return await navigator.storage.persist();
  } catch {}
  return false;
}
