// The one switch between the mock services and the future Spring Boot API.
// Set REACT_APP_API_URL (e.g. http://localhost:8080/api) to call the real
// API; without it every service runs on the in-browser demo data.
import { ServiceError } from './errors';
import { getDb, resetDb, subscribeDb } from './mock/db';

export const API_URL = process.env.REACT_APP_API_URL ?? '';
export const USE_MOCK = !API_URL;

const isTest = process.env.NODE_ENV === 'test';
const apiListeners = new Set();
const unauthorizedListeners = new Set();
const notifyApiListeners = () => apiListeners.forEach((listener) => listener());
const notifyUnauthorized = () => unauthorizedListeners.forEach((listener) => listener());

// Simulated network: 200 to 500 ms, and an occasional failure on reads so
// every screen's error state gets exercised. Off in tests.
// REACT_APP_MOCK_FAILURE_RATE=0 turns failures off (default 0.03).
const LATENCY = isTest ? [0, 0] : [200, 500];
let failureRate = isTest ? 0 : Number(process.env.REACT_APP_MOCK_FAILURE_RATE ?? 0.03);

/** Tests and the settings page can force (1) or stop (0) simulated failures. */
export function setMockFailureRate(rate) {
  failureRate = rate;
}

/** Share of mock reads that fail on purpose (0 to 1). */
export const getMockFailureRate = () => failureRate;

const wait = (ms) => (ms ? new Promise((resolve) => setTimeout(resolve, ms)) : Promise.resolve());

async function httpRequest(method, path, body) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      credentials: 'include',
    });
  } catch {
    throw new ServiceError('network', 'Le serveur est injoignable. Vérifiez votre connexion puis réessayez.');
  }
  const payload = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    if (response.status === 401 && path !== '/auth/login') {
      notifyUnauthorized();
    }
    throw new ServiceError(payload?.code ?? `http_${response.status}`, payload?.message ?? 'Une erreur est survenue.');
  }
  return payload;
}

/**
 * One API call. `method` and `path` document the REST endpoint the real API
 * will expose; `mock(db)` computes the same answer from the demo data
 * (it may throw a ServiceError). Results are deep-copied so callers can
 * never mutate the store; `copy: false` for views that are already fresh
 * objects holding components (category icons).
 */
export async function request({ method = 'GET', path, body, mock, copy = true }) {
  if (!USE_MOCK) {
    const result = await httpRequest(method, path, body);
    if (method !== 'GET') notifyApiListeners();
    return result;
  }
  const [min, max] = LATENCY;
  await wait(min + Math.round(Math.random() * (max - min)));
  if (method === 'GET' && failureRate > 0 && Math.random() < failureRate) {
    throw new ServiceError('network', 'Le serveur de démonstration ne répond pas. Réessayez.');
  }
  const result = mock(getDb());
  return result === undefined || !copy ? result : JSON.parse(JSON.stringify(result));
}

/** Runs `listener` whenever the data changes (mock store), so screens refresh. */
export function subscribeToChanges(listener) {
  if (USE_MOCK) return subscribeDb(listener);
  apiListeners.add(listener);
  return () => apiListeners.delete(listener);
}

/** Runs `listener` when the real API returns 401 (expired/lost session). */
export function subscribeUnauthorized(listener) {
  unauthorizedListeners.add(listener);
  return () => unauthorizedListeners.delete(listener);
}

/** POST /admin/demo/reset: fresh demo data (mock only). */
export function resetDemoData() {
  return request({ method: 'POST', path: '/admin/demo/reset', mock: () => void resetDb() });
}
