// Kalıcı depolama: oyunlar IndexedDB'de, ayarlar localStorage'da.
// Eski adı korunur: değiştirmek, kullanıcıların kayıtlı oyunlarını görünmez yapar.
const DB_NAME = 'satranc-analiz';
const STORE = 'games';
let dbPromise = null;
const cache = new Map();

function openDb() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: 'id' });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

function tx(mode, fn) {
  return openDb().then(db => new Promise((resolve, reject) => {
    const t = db.transaction(STORE, mode);
    const store = t.objectStore(STORE);
    const result = fn(store);
    t.oncomplete = () => resolve(result && 'result' in result ? result.result : undefined);
    t.onerror = () => reject(t.error);
  }));
}

export async function loadAll() {
  const all = await tx('readonly', s => s.getAll());
  cache.clear();
  for (const g of all || []) cache.set(g.id, g);
  return getAll();
}

export function getAll() {
  return [...cache.values()].sort((a, b) => sortKey(b) - sortKey(a));
}

export function get(id) { return cache.get(id) || null; }

export async function save(game) {
  cache.set(game.id, game);
  await tx('readwrite', s => s.put(structuredClone(game)));
  return game;
}

export async function remove(id) {
  cache.delete(id);
  await tx('readwrite', s => s.delete(id));
}

function sortKey(g) {
  const d = parseDate(g.headers?.Date);
  return (d || g.importedAt || 0);
}

export function parseDate(s) {
  if (!s) return null;
  const m = /^(\d{4})\.(\d{2}|\?\?)\.(\d{2}|\?\?)/.exec(s);
  if (!m) return null;
  const mo = m[2] === '??' ? 1 : +m[2];
  const d = m[3] === '??' ? 1 : +m[3];
  return new Date(+m[1], mo - 1, d).getTime();
}

export function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

const SETTINGS_KEY = 'sa.settings';
const DEFAULTS = { username: '', depth: 14, showBestArrow: true, liveEngine: true, orientationAuto: true };

export function getSettings() {
  try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}') }; }
  catch { return { ...DEFAULTS }; }
}

export function setSettings(patch) {
  const s = { ...getSettings(), ...patch };
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
  return s;
}
