// ==========================================================================
// DXP Gallery — IndexedDB Media & People Store
// Persists real uploaded photos, videos, edits, dates, years & people locally
// ==========================================================================

const DB_NAME = 'dxp_gallery_db';
const DB_VERSION = 1;
const MEDIA_STORE = 'media';
const PEOPLE_STORE = 'people';

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(MEDIA_STORE)) {
        db.createObjectStore(MEDIA_STORE, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(PEOPLE_STORE)) {
        db.createObjectStore(PEOPLE_STORE, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function makeDemoArtDataUrl(palette, title, mood = 'portrait') {
  const [c1, c2, c3, c4] = palette;
  const shapes =
    mood === 'portrait'
      ? `
        <ellipse cx="300" cy="240" rx="88" ry="112" fill="rgba(255,244,250,0.16)" />
        <path d="M120 760 C120 510, 480 510, 480 760 Z" fill="rgba(20,10,24,0.68)" />
        <circle cx="300" cy="285" r="76" fill="url(#faceGrad)" />
        <circle cx="272" cy="274" r="7" fill="rgba(30,14,34,0.65)" />
        <circle cx="328" cy="274" r="7" fill="rgba(30,14,34,0.65)" />
        <path d="M278 314 Q300 332 322 314" stroke="rgba(255,232,244,0.65)" stroke-width="5" fill="none" stroke-linecap="round"/>
      `
      : mood === 'floral'
      ? `
        <circle cx="300" cy="360" r="170" fill="rgba(255,230,242,0.16)"/>
        <path d="M300 180 C370 260 390 380 300 480 C210 380 230 260 300 180Z" fill="rgba(255,194,224,0.52)"/>
        <path d="M150 320 C240 280 320 350 300 480 C200 470 130 400 150 320Z" fill="rgba(244,158,200,0.44)"/>
        <path d="M450 320 C360 280 280 350 300 480 C400 470 470 400 450 320Z" fill="rgba(255,212,186,0.44)"/>
      `
      : `
        <circle cx="420" cy="210" r="120" fill="rgba(255,238,210,0.45)"/>
        <path d="M0 540 Q180 410 340 490 T600 430 L600 760 L0 760 Z" fill="rgba(24,10,30,0.72)"/>
        <path d="M0 600 Q220 500 420 570 T600 520 L600 760 L0 760 Z" fill="rgba(48,22,56,0.75)"/>
      `;

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="600" height="760" viewBox="0 0 600 760">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${c1}"/>
          <stop offset="50%" stop-color="${c2}"/>
          <stop offset="100%" stop-color="${c3}"/>
        </linearGradient>
        <radialGradient id="orb" cx="68%" cy="24%" r="55%">
          <stop offset="0%" stop-color="${c4}" stop-opacity="0.72"/>
          <stop offset="100%" stop-color="${c4}" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="faceGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#f7d5c6"/>
          <stop offset="100%" stop-color="#c98aa8"/>
        </linearGradient>
      </defs>
      <rect width="600" height="760" fill="url(#bg)"/>
      <rect width="600" height="760" fill="url(#orb)"/>
      <circle cx="140" cy="180" r="160" fill="rgba(255,255,255,0.08)"/>
      ${shapes}
      <text x="36" y="712" font-family="Plus Jakarta Sans, sans-serif" font-size="22" font-weight="600" fill="rgba(255,255,255,0.28)">${title}</text>
    </svg>
  `;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export async function getAllMedia() {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(MEDIA_STORE, 'readonly');
    const store = tx.objectStore(MEDIA_STORE);
    const req = store.getAll();
    req.onsuccess = () => {
      const list = req.result || [];
      list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      resolve(list);
    };
    req.onerror = () => reject(req.error);
  });
}

export async function saveMediaItem(item) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(MEDIA_STORE, 'readwrite');
    const store = tx.objectStore(MEDIA_STORE);
    const req = store.put(item);
    req.onsuccess = () => resolve(item);
    req.onerror = () => reject(req.error);
  });
}

export async function deleteMediaItem(id) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(MEDIA_STORE, 'readwrite');
    const store = tx.objectStore(MEDIA_STORE);
    const req = store.delete(id);
    req.onsuccess = () => resolve(true);
    req.onerror = () => reject(req.error);
  });
}

export async function getAllPeople() {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(PEOPLE_STORE, 'readonly');
    const store = tx.objectStore(PEOPLE_STORE);
    const req = store.getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });
}

export async function savePerson(person) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(PEOPLE_STORE, 'readwrite');
    const store = tx.objectStore(PEOPLE_STORE);
    const req = store.put(person);
    req.onsuccess = () => resolve(person);
    req.onerror = () => reject(req.error);
  });
}

export async function clearAllPeople() {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(PEOPLE_STORE, 'readwrite');
    const store = tx.objectStore(PEOPLE_STORE);
    const req = store.clear();
    req.onsuccess = () => resolve(true);
    req.onerror = () => reject(req.error);
  });
}

export async function seedInitialDemoIfEmpty() {
  const existing = await getAllMedia();
  if (existing.length > 0) return existing;

  const demoItems = [
    {
      id: 'demo-1',
      name: 'Liquid Rose Portrait',
      type: 'image',
      mimeType: 'image/svg+xml',
      src: makeDemoArtDataUrl(['#2a1230', '#8d4c7f', '#e59bc2', '#ffe0ef'], 'DXP · 2026', 'portrait'),
      createdAt: '2026-12-28T11:30:00Z',
      dateKey: '2026-12-28',
      year: '2026',
      favorite: true,
      edited: false,
      size: 1840000,
      width: 1200,
      height: 1520,
      album: 'Featured',
      personIds: ['person-ashen'],
      tags: ['portrait', 'liquid', 'pink'],
    },
    {
      id: 'demo-2',
      name: 'Pastel Blossom Dream',
      type: 'image',
      mimeType: 'image/svg+xml',
      src: makeDemoArtDataUrl(['#3b1c2d', '#b8688f', '#f4c09e', '#ffe6f0'], 'DXP · Floral', 'floral'),
      createdAt: '2026-12-26T14:30:00Z',
      dateKey: '2026-12-26',
      year: '2026',
      favorite: true,
      edited: false,
      size: 2150000,
      width: 1200,
      height: 1520,
      album: 'Nature',
      personIds: [],
      tags: ['floral', 'pastel', 'glow'],
    },
    {
      id: 'demo-3',
      name: 'Evening Dusk Horizon',
      type: 'image',
      mimeType: 'image/svg+xml',
      src: makeDemoArtDataUrl(['#1a1026', '#69346e', '#d682a6', '#ffd2b2'], 'DXP · Sunset', 'landscape'),
      createdAt: '2026-11-15T17:45:00Z',
      dateKey: '2026-11-15',
      year: '2026',
      favorite: false,
      edited: true,
      size: 3120000,
      width: 1200,
      height: 1520,
      album: 'Travel',
      personIds: [],
      tags: ['sunset', 'horizon', 'mood'],
    },
    {
      id: 'demo-4',
      name: 'Studio Glow Session',
      type: 'image',
      mimeType: 'image/svg+xml',
      src: makeDemoArtDataUrl(['#1e1326', '#72417d', '#e49dc5', '#f9d4e7'], 'DXP · Studio', 'portrait'),
      createdAt: '2025-10-08T09:15:00Z',
      dateKey: '2025-10-08',
      year: '2025',
      favorite: false,
      edited: false,
      size: 2680000,
      width: 1200,
      height: 1520,
      album: 'Studio',
      personIds: ['person-ashen'],
      tags: ['studio', 'portrait'],
    },
    {
      id: 'demo-5',
      name: 'Violet Mist Memories',
      type: 'image',
      mimeType: 'image/svg+xml',
      src: makeDemoArtDataUrl(['#170f22', '#4c2b5e', '#b978b8', '#f2cbe8'], 'DXP · 2025', 'landscape'),
      createdAt: '2025-06-21T18:20:00Z',
      dateKey: '2025-06-21',
      year: '2025',
      favorite: true,
      edited: false,
      size: 1960000,
      width: 1200,
      height: 1520,
      album: 'Travel',
      personIds: [],
      tags: ['violet', 'mist', 'night'],
    },
    {
      id: 'demo-6',
      name: 'Rose Petal Reflection',
      type: 'image',
      mimeType: 'image/svg+xml',
      src: makeDemoArtDataUrl(['#2a1024', '#8e4071', '#f1a7c8', '#ffe4f1'], 'DXP · 2024', 'floral'),
      createdAt: '2024-08-14T12:00:00Z',
      dateKey: '2024-08-14',
      year: '2024',
      favorite: false,
      edited: false,
      size: 1730000,
      width: 1200,
      height: 1520,
      album: 'Featured',
      personIds: ['person-friend'],
      tags: ['rose', 'reflection'],
    },
  ];

  const demoPeople = [
    {
      id: 'person-ashen',
      name: 'Ashen Fernando',
      avatar: makeDemoArtDataUrl(['#2a1230', '#964e88', '#f4b6d4', '#fff0f7'], 'A', 'portrait'),
      signature: [188, 128, 152],
      mediaIds: ['demo-1', 'demo-4'],
    },
    {
      id: 'person-friend',
      name: 'Studio Guest',
      avatar: makeDemoArtDataUrl(['#26142e', '#79487a', '#e6b1d4', '#fce8f4'], 'S', 'floral'),
      signature: [164, 108, 138],
      mediaIds: ['demo-6'],
    },
  ];

  for (const item of demoItems) {
    await saveMediaItem(item);
  }
  for (const p of demoPeople) {
    await savePerson(p);
  }
  return demoItems;
}

export const TRASH_RETENTION_DAYS = 60;

export function getDaysLeftInTrash(item) {
  if (!item?.deletedAt) return TRASH_RETENTION_DAYS;
  const elapsedMs = Date.now() - new Date(item.deletedAt).getTime();
  const elapsedDays = Math.floor(elapsedMs / (1000 * 60 * 60 * 24));
  return Math.max(0, TRASH_RETENTION_DAYS - elapsedDays);
}

export async function purgeExpiredTrash() {
  const all = await getAllMedia();
  const cutoff = Date.now() - TRASH_RETENTION_DAYS * 24 * 60 * 60 * 1000;
  const kept = [];
  for (const item of all) {
    if (item.deletedAt && new Date(item.deletedAt).getTime() < cutoff) {
      await deleteMediaItem(item.id);
    } else {
      kept.push(item);
    }
  }
  return kept;
}

export function formatBytes(bytes = 0) {
  if (!bytes) return '0 KB';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(i > 1 ? 1 : 0)} ${sizes[i]}`;
}

export function formatDateLabel(dateKey) {
  if (!dateKey) return 'Unknown Date';
  const d = new Date(`${dateKey}T12:00:00`);
  if (Number.isNaN(d.getTime())) return dateKey;
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
