import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { fetchCurrentUser, login as loginRequest, register as registerRequest } from '../api/budgetApi';
import { clearToken, getToken, setToken } from '../api/client';
import type { ApiUser } from '../api/types';

interface AuthContextValue {
  user: ApiUser | null;
  isReady: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setTokenState] = useState<string | null>(() => getToken());
  const [user, setUser] = useState<ApiUser | null>(null);
  const [isReady, setIsReady] = useState(() => getToken() == null);

  useEffect(() => {
    const existing = getToken();
    if (!existing) return;

    let cancelled = false;
    fetchCurrentUser()
      .then((nextUser) => {
        if (!cancelled) setUser(nextUser);
      })
      .catch(() => {
        if (!cancelled) {
          clearToken();
          setTokenState(null);
        }
      })
      .finally(() => {
        if (!cancelled) setIsReady(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo<AuthContextValue>(() => {
    const applySession = async (email: string, password: string) => {
      const nextToken = await loginRequest({ email, password });
      setToken(nextToken);
      setTokenState(nextToken);
      try {
        setUser(await fetchCurrentUser());
      } catch (error) {
        clearToken();
        setTokenState(null);
        setUser(null);
        throw error;
      }
    };

    return {
      user,
      isReady,
      isAuthenticated: token != null,
      login: applySession,
      register: async (username: string, email: string, password: string) => {
        await registerRequest({ username, email, password });
        await applySession(email, password);
      },
      logout: () => {
        clearToken();
        setTokenState(null);
        setUser(null);
      },
    };
  }, [isReady, token, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used within AuthProvider');
  return value;
}
