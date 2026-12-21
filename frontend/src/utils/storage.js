// Safe localStorage access: private browsing, a full quota or corrupted
// JSON never break the app. Values are JSON.

/** Parsed value stored under `key`, or `fallback` when missing or unreadable. */
export function readStorage(key, fallback = null) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

/** Stores `value` as JSON; returns false when the browser refuses. */
export function writeStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeStorage(key) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Nothing to clean up.
  }
}

/** True when localStorage accepts writes at all (false in some private modes). */
export function storageAvailable() {
  try {
    window.localStorage.setItem('soukpro.probe', '1');
    window.localStorage.removeItem('soukpro.probe');
    return true;
  } catch {
    return false;
  }
}
