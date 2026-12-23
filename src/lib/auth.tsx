import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { api } from './api';

type State = {
  user: string | null;
  checking: boolean;
  recheck: () => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<State | null>(null);

/** Session state for the admin pages. The session itself is an HttpOnly cookie. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);

  const recheck = useCallback(async () => {
    try {
      setUser((await api<{ user: string | null }>('auth/me')).user);
    } catch {
      setUser(null);
    } finally {
      setChecking(false);
    }
  }, []);

  const logout = useCallback(async () => {
    await api('auth/logout', { method: 'POST', body: {} }).catch(() => undefined);
    setUser(null);
  }, []);

  useEffect(() => {
    void recheck();
  }, [recheck]);

  return <AuthContext.Provider value={{ user, checking, recheck, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
