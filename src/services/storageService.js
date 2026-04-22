import { openDB } from 'idb';

const DB_NAME = 'camera-studio';
const DB_VERSION = 1;
const CAPTURES_STORE = 'captures';
const SETTINGS_KEY = 'camera-studio-settings';

let dbInstance = null;

async function getDB() {
  if (!dbInstance) {
    dbInstance = await openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(CAPTURES_STORE)) {
          const store = db.createObjectStore(CAPTURES_STORE, { keyPath: 'id', autoIncrement: true });
          store.createIndex('type', 'type');
          store.createIndex('createdAt', 'createdAt');
        }
      },
    });
  }
  return dbInstance;
}

/** Save a captured photo/video blob */
export async function saveCapture({ blob, type, mimeType, thumbnail, width, height, adjustments }) {
  const db = await getDB();
  const id = Date.now();
  const item = {
    id,
    blob,
    type, // 'photo' | 'video'
    mimeType,
    thumbnail,
    width,
    height,
    adjustments: adjustments ?? null,
    createdAt: new Date().toISOString(),
  };
  await db.put(CAPTURES_STORE, item);
  return item;
}

/** Get all captures, newest first */
export async function getCaptures() {
  const db = await getDB();
  const all = await db.getAll(CAPTURES_STORE);
  return all.sort((a, b) => b.id - a.id);
}

/** Delete a capture by id */
export async function deleteCapture(id) {
  const db = await getDB();
  await db.delete(CAPTURES_STORE, id);
}

/** Clear all captures */
export async function clearCaptures() {
  const db = await getDB();
  await db.clear(CAPTURES_STORE);
}

/** Save settings to localStorage */
export function saveSettings(settings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Storage may be unavailable
  }
}

/** Load settings from localStorage */
export function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/** Create a thumbnail from a canvas/video element */
export function createThumbnail(canvas, maxSize = 200) {
  const thumbCanvas = document.createElement('canvas');
  const ratio = Math.min(maxSize / canvas.width, maxSize / canvas.height);
  thumbCanvas.width = canvas.width * ratio;
  thumbCanvas.height = canvas.height * ratio;
  const ctx = thumbCanvas.getContext('2d');
  ctx.drawImage(canvas, 0, 0, thumbCanvas.width, thumbCanvas.height);
  return thumbCanvas.toDataURL('image/jpeg', 0.7);
}

/** Convert blob to object URL (remember to revoke) */
export function createObjectURL(blob) {
  return URL.createObjectURL(blob);
}

/** Trigger browser download */
export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Generate a filename with timestamp */
export function generateFilename(prefix, ext) {
  const now = new Date();
  const pad = n => String(n).padStart(2, '0');
  const ts = `${now.getFullYear()}${pad(now.getMonth()+1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  return `${prefix}_${ts}.${ext}`;
}
