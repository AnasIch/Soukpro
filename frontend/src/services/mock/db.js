// In-browser demo database: one object holding every collection, saved in
// localStorage under a versioned key and seeded on first load. Only the
// mock services read and write it; components go through services/.
import { ServiceError } from 'services/errors';
import { readStorage, removeStorage, storageAvailable, writeStorage } from 'utils/storage';
import { createSeed } from './seed';

// Bump the version when the shape of the seed changes: older saved data is
// then replaced by a fresh seed.
export const DB_KEY = 'soukpro.mockDb';
export const DB_VERSION = 6; // 2: product moderation (status PENDING | PUBLISHED | REJECTED, history); 3: demo supplier's fresh orders; 4: conversations (messaging); 5: delivery address, payment and note on orders, merchants' delivery address; 6: general catalogue (fashion, electronics, home…)

const listeners = new Set();
let state = null;

function load() {
  const saved = readStorage(DB_KEY);
  if (saved?.version === DB_VERSION && saved.data) return saved.data;
  const seeded = createSeed();
  writeStorage(DB_KEY, { version: DB_VERSION, data: seeded });
  return seeded;
}

const notify = () => listeners.forEach((listener) => listener());

/** The current database (treat as read-only; change it with updateDb). */
export function getDb() {
  if (!state) state = load();
  return state;
}

/**
 * Applies `change(db) => nextDb` (return new arrays for the collections you
 * change), saves and notifies subscribers. Returns the new database.
 */
export function updateDb(change) {
  const next = { ...change(getDb()) };
  // Storage that works but refuses this write is full (uploaded photos):
  // the change is refused rather than lost at the next reload. Without
  // storage at all (some private modes) the demo runs in memory.
  if (!writeStorage(DB_KEY, { version: DB_VERSION, data: next }) && storageAvailable()) {
    throw new ServiceError(
      'storage_full',
      'La mémoire de démonstration de ce navigateur est pleine. Supprimez des photos envoyées ou réinitialisez les données (Paramètres).'
    );
  }
  state = next;
  notify();
  return state;
}

/** Back to a fresh seed (the "Réinitialiser les données de démonstration" action). */
export function resetDb(now) {
  removeStorage(DB_KEY);
  state = createSeed(now);
  writeStorage(DB_KEY, { version: DB_VERSION, data: state });
  notify();
  return state;
}

export function subscribeDb(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// Another tab changed the demo data: reload it here too.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key !== DB_KEY) return;
    state = null;
    notify();
  });
}
