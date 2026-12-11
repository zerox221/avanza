/**
 * Proofly Pro - Auth Context
 * Hydrates synchronously from lightweight image-free localStorage for 0ms startup,
 * while refreshing full user data (including avatar) from the server in parallel.
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { api } from '../services/api';
import { readLightUser, writeLightUser, clearAllLightCaches } from '../lib/lightCache';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, timezone?: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (updates: Partial<User>) => Promise<void>;
  deleteAccount: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function decodeTokenUserFallback(token: string | null): User | null {
  if (!token) return null;
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = JSON.parse(atob(base64));
    if (json?.exp && typeof json.exp === 'number' && json.exp * 1000 < Date.now()) {
      return null;
    }
    const uid = json?.id || json?._id || json?.userId;
    if (!uid) return null;
    return {
      _id: String(uid),
      name: 'Friend',
      email: '',
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
    };
  } catch {
    return null;
  }
}

function getInitialCachedUser(): User | null {
  try {
    const token =
      localStorage.getItem('proofly_token') || localStorage.getItem('avanza_token');
    if (token) {
      const cached = readLightUser();
      if (cached) return cached;
      // Instant 0ms fallback for returning users whose lightCache hasn't populated yet
      const decoded = decodeTokenUserFallback(token);
      if (decoded) return decoded;
    }
    if (localStorage.getItem('proofly_demo_session') === 'true') {
      return {
        _id: 'proofly_demo_user',
        name: 'Balam Chauhan',
        email: 'demo@proofly.app',
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata',
        createdAt: new Date().toISOString(),
      };
    }
  } catch {
    // Ignore storage read errors
  }
  return null;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [initialUser] = useState<User | null>(() => getInitialCachedUser());
  const [user, setUser] = useState<User | null>(initialUser);
  // 0ms boot: never block app behind a loading wall when token/cache is already present
  const [loading, setLoading] = useState<boolean>(false);

  // Validate & refresh full user profile (avatar, settings) from server in background
  useEffect(() => {
    let active = true;
    async function loadUser() {
      try {
        const res = await api.getMe();
        if (!active) return;
        if (res.success && res.user) {
          setUser(res.user);
          writeLightUser(res.user);
        }
      } catch (err: any) {
        if (!active) return;
        if (err?.status === 401 || err?.status === 403) {
          localStorage.removeItem('proofly_token');
          localStorage.removeItem('avanza_token');
          localStorage.removeItem('proofly_demo_session');
          clearAllLightCaches();
          setUser(null);
        } else if (localStorage.getItem('proofly_demo_session') === 'true') {
          setUser((prev) =>
            prev || {
              _id: 'proofly_demo_user',
              name: 'Balam Chauhan',
              email: 'demo@proofly.app',
              timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata',
              createdAt: new Date().toISOString(),
            }
          );
        }
        // On offline/network error with cached light user, keep cached session usable
      } finally {
        if (active) setLoading(false);
      }
    }
    loadUser();
    return () => {
      active = false;
    };
  }, []);

  const login = async (email: string, password: string) => {
    const cleanEmail = email.trim();
    try {
      const res = await api.login({ email: cleanEmail, password });
      if (res.success) {
        if (res.token) {
          localStorage.setItem('proofly_token', res.token);
          localStorage.setItem('avanza_token', res.token);
        }
        localStorage.removeItem('proofly_demo_session');
        writeLightUser(res.user);
        setUser(res.user);
        return;
      }
    } catch (err: any) {
      if (cleanEmail.toLowerCase() === 'demo@proofly.app' && password === 'proofly123') {
        try {
          const regRes = await api.register({
            name: 'Balam Chauhan',
            email: 'demo@proofly.app',
            password: 'proofly123',
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata',
          });
          if (regRes.success) {
            if (regRes.token) {
              localStorage.setItem('proofly_token', regRes.token);
              localStorage.setItem('avanza_token', regRes.token);
            }
            localStorage.removeItem('proofly_demo_session');
            writeLightUser(regRes.user);
            setUser(regRes.user);
            return;
          }
        } catch {
          const mockUser: User = {
            _id: 'proofly_demo_user',
            name: 'Balam Chauhan',
            email: 'demo@proofly.app',
            timezone: 'Asia/Kolkata',
            createdAt: new Date().toISOString(),
          };
          localStorage.setItem('proofly_demo_session', 'true');
          writeLightUser(mockUser);
          setUser(mockUser);
          return;
        }
      }
      throw err;
    }
  };

  const register = async (name: string, email: string, password: string, timezone?: string) => {
    const res = await api.register({
      name: name.trim(),
      email: email.trim(),
      password,
      timezone: timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
    });
    if (res.success) {
      if (res.token) {
        localStorage.setItem('proofly_token', res.token);
        localStorage.setItem('avanza_token', res.token);
      }
      localStorage.removeItem('proofly_demo_session');
      writeLightUser(res.user);
      setUser(res.user);
    }
  };

  const logout = async () => {
    try {
      await api.logout();
    } catch {
      // Ignore
    } finally {
      localStorage.removeItem('proofly_token');
      localStorage.removeItem('avanza_token');
      localStorage.removeItem('proofly_demo_session');
      clearAllLightCaches();
      setUser(null);
    }
  };

  const updateUser = async (updates: Partial<User>) => {
    const res = await api.updateProfile(updates);
    if (res.success && res.user) {
      writeLightUser(res.user);
      setUser(res.user);
    } else if (user) {
      const merged = { ...user, ...updates };
      writeLightUser(merged);
      setUser(merged);
    }
  };

  const deleteAccount = async () => {
    try {
      await api.deleteAccount();
    } catch (e) {
      console.warn('Backend deleteAccount error:', e);
    } finally {
      localStorage.removeItem('proofly_token');
      localStorage.removeItem('avanza_token');
      localStorage.removeItem('proofly_demo_session');
      clearAllLightCaches();
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        updateUser,
        deleteAccount,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
