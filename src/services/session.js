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
