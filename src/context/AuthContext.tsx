import React, { createContext, useContext, useState, useCallback } from 'react';

type AuthState = {
  isAuthenticated: boolean;
  user: string | null;
  login: (userId: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
};

const AuthContext = createContext<AuthState | undefined>(undefined);

const STORAGE_KEY = 'loggedIn';
const USER_KEY = 'userId';

// Swap this with a real API call later.
async function verifyCredentials(userId: string, password: string): Promise<boolean> {
  return userId === 'admin' && password === 'admin123';
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(STORAGE_KEY) === 'true' ? localStorage.getItem(USER_KEY) : null;
  });

  const login = useCallback(async (userId: string, password: string) => {
    const ok = await verifyCredentials(userId, password);
    if (!ok) return { ok: false, error: 'Invalid User ID or Password' };
    localStorage.setItem(STORAGE_KEY, 'true');
    localStorage.setItem(USER_KEY, userId);
    setUser(userId);
    return { ok: true };
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(USER_KEY);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ isAuthenticated: !!user, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
