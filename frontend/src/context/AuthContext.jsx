import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { request, subscribeUnauthorized, USE_MOCK } from 'services/api';
import * as authService from 'services/authService';
import { clearSession, getSession, saveSession, updateSessionUser } from 'services/session';

const AuthContext = createContext(null);

/**
 * Signed-in user. "Se souvenir de moi" keeps the session in localStorage;
 * otherwise it lasts for the browser tab (sessionStorage).
 * In real API mode, the server validates the HttpOnly session cookie on
 * every request; any 401 clears the stale frontend session automatically.
 * `user.role`: 'admin' | 'commercant' | 'fournisseur'.
 */
export function AuthProvider({ children }) {
  const [session, setSession] = useState(getSession);

  const login = useCallback(async ({ identifier, password, remember }) => {
    const result = await authService.login({ identifier, password });
    saveSession(result, remember);
    setSession(result);
    return result.user;
  }, []);

  const logout = useCallback(() => {
    authService.logout().catch(() => {});
    clearSession();
    setSession(null);
  }, []);

  /** After a profile change: the new user everywhere (topbar, menus). */
  const updateUser = useCallback((user) => {
    const saved = updateSessionUser(user);
    setSession((current) => saved ?? (current && { ...current, user }));
  }, []);

  // Automatically clear stale local session if the backend returns 401.
  useEffect(() => {
    return subscribeUnauthorized(() => {
      clearSession();
      setSession(null);
    });
  }, []);

  // When running against the real API, verify the saved session once on
  // mount and refresh the user (picks up status changes like supplier approval).
  useEffect(() => {
    if (USE_MOCK || !getSession()) return;
    let active = true;
    request({ path: '/me' })
      .then((user) => {
        if (!active || !user) return;
        const saved = updateSessionUser(user);
        setSession((current) => saved ?? (current && { ...current, user }));
      })
      .catch(() => {
        // 401 already cleared by subscribeUnauthorized; ignore network errors.
      });
    return () => {
      active = false;
    };
  }, []);

  const value = useMemo(
    () => ({
      user: session?.user ?? null,
      login,
      logout,
      updateUser,
      register: authService.register,
      requestPasswordReset: authService.requestPasswordReset,
    }),
    [session, login, logout, updateUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>.');
  return context;
}
