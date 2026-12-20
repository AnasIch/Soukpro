import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import * as authService from 'services/authService';

const SESSION_KEY = 'soukpro.session';
const AuthContext = createContext(null);

const readSession = () => {
  try {
    const raw = localStorage.getItem(SESSION_KEY) ?? sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

/**
 * Signed-in user (mock). "Se souvenir de moi" keeps the session in
 * localStorage; otherwise it lasts for the browser tab (sessionStorage).
 */
export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession);

  const login = useCallback(async ({ identifier, password, remember }) => {
    const result = await authService.login({ identifier, password });
    const store = remember ? localStorage : sessionStorage;
    store.setItem(SESSION_KEY, JSON.stringify(result));
    setSession(result);
    return result.user;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SESSION_KEY);
    setSession(null);
  }, []);

  const value = useMemo(
    () => ({
      user: session?.user ?? null,
      login,
      logout,
      register: authService.register,
      requestPasswordReset: authService.requestPasswordReset,
    }),
    [session, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>.');
  return context;
}
