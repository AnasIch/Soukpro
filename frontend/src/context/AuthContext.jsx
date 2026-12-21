import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import * as authService from 'services/authService';
import { clearSession, getSession, saveSession, updateSessionUser } from 'services/session';

const AuthContext = createContext(null);

/**
 * Signed-in user (mock). "Se souvenir de moi" keeps the session in
 * localStorage; otherwise it lasts for the browser tab (sessionStorage).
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
    clearSession();
    setSession(null);
  }, []);

  /** After a profile change: the new user everywhere (topbar, menus). */
  const updateUser = useCallback((user) => {
    const saved = updateSessionUser(user);
    setSession((current) => saved ?? (current && { ...current, user }));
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
