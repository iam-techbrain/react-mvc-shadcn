import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AUTH_UNAUTHORIZED_EVENT, TOKEN_STORAGE_KEY } from '@/lib/api';
import { DEMO_TOKEN_PREFIX, getDemoUserByToken, isDemoToken } from '@/lib/demo';
import { authService } from '@/services/auth.service';
import type { LoginInput, RegisterInput, RoleName, User } from '@/types';

interface AuthContextValue {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isDemoMode: boolean;
  login: (input: LoginInput) => Promise<User>;
  loginAsDemo: (role?: 'ADMIN' | 'MANAGER' | 'USER') => User;
  register: (input: RegisterInput) => Promise<User>;
  logout: () => void;
  refreshUser: () => Promise<User | null>;
  hasRole: (roles: RoleName | RoleName[]) => boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_STORAGE_KEY));
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(() => Boolean(localStorage.getItem(TOKEN_STORAGE_KEY)));

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async (): Promise<User | null> => {
    const storedToken = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!storedToken) {
      clearSession();
      setIsLoading(false);
      return null;
    }

    if (isDemoToken(storedToken)) {
      const demoUser = getDemoUserByToken(storedToken);
      setToken(storedToken);
      setUser(demoUser);
      setIsLoading(false);
      return demoUser;
    }

    try {
      const currentUser = await authService.getMe();
      setToken(storedToken);
      setUser(currentUser);
      return currentUser;
    } catch {
      clearSession();
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    if (token) {
      void refreshUser();
    } else {
      setIsLoading(false);
    }
  }, [token, refreshUser]);

  useEffect(() => {
    const handleUnauthorized = () => {
      clearSession();
      setIsLoading(false);
    };
    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
    return () => window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
  }, [clearSession]);

  const login = useCallback(async (input: LoginInput): Promise<User> => {
    const payload = await authService.login(input);
    localStorage.setItem(TOKEN_STORAGE_KEY, payload.token);
    setToken(payload.token);
    setUser(payload.user);
    return payload.user;
  }, []);

  const loginAsDemo = useCallback((role: 'ADMIN' | 'MANAGER' | 'USER' = 'ADMIN'): User => {
    const demoToken = `${DEMO_TOKEN_PREFIX}${role.toLowerCase()}`;
    const demoUser = getDemoUserByToken(demoToken);
    localStorage.setItem(TOKEN_STORAGE_KEY, demoToken);
    setToken(demoToken);
    setUser(demoUser);
    return demoUser;
  }, []);

  const register = useCallback(async (input: RegisterInput): Promise<User> => {
    const payload = await authService.register(input);
    localStorage.setItem(TOKEN_STORAGE_KEY, payload.token);
    setToken(payload.token);
    setUser(payload.user);
    return payload.user;
  }, []);

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  const hasRole = useCallback(
    (roles: RoleName | RoleName[]) => {
      const roleName = user?.level?.name;
      if (!roleName) return false;
      const list = Array.isArray(roles) ? roles : [roles];
      return list.includes(roleName);
    },
    [user]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isLoading,
      isAuthenticated: Boolean(user && token),
      isDemoMode: isDemoToken(token),
      login,
      loginAsDemo,
      register,
      logout,
      refreshUser,
      hasRole,
    }),
    [user, token, isLoading, login, loginAsDemo, register, logout, refreshUser, hasRole]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
