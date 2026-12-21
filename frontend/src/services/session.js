// The signed-in session (mock). "Se souvenir de moi" keeps it in
// localStorage; otherwise it lasts for the browser tab (sessionStorage).
// With the real API this becomes the token or cookie the server issues.
const SESSION_KEY = 'soukpro.session';

export function getSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY) ?? sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export const getSessionUser = () => getSession()?.user ?? null;

export function saveSession(session, remember) {
  try {
    (remember ? localStorage : sessionStorage).setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // Private mode: the session lives in memory only (React state).
  }
}

export function clearSession() {
  try {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // Nothing stored.
  }
}

/** Replaces the signed-in user (after a profile change), in whichever storage holds the session. */
export function updateSessionUser(user) {
  const session = getSession();
  if (!session) return null;
  const next = { ...session, user };
  try {
    const remembered = localStorage.getItem(SESSION_KEY) !== null;
    (remembered ? localStorage : sessionStorage).setItem(SESSION_KEY, JSON.stringify(next));
  } catch {
    // Private mode: React state still holds it.
  }
  return next;
}
