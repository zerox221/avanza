/**
 * Proofly Pro - Auth Context
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { api } from '../services/api';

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

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Initialize auth state
  useEffect(() => {
    async function loadUser() {
      try {
        const res = await api.getMe();
        if (res.success && res.user) {
          setUser(res.user);
        } else if (localStorage.getItem('proofly_demo_session') === 'true') {
          setUser({
            _id: 'proofly_demo_user',
            name: 'Balam Chauhan',
            email: 'demo@proofly.app',
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata',
            createdAt: new Date().toISOString(),
          });
        }
      } catch (err) {
        if (localStorage.getItem('proofly_demo_session') === 'true') {
          setUser({
            _id: 'proofly_demo_user',
            name: 'Balam Chauhan',
            email: 'demo@proofly.app',
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata',
            createdAt: new Date().toISOString(),
          });
        } else {
          setUser(null);
        }
      } finally {
        setLoading(false);
      }
    }
    loadUser();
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
            setUser(regRes.user);
            return;
          }
        } catch {
          // Fallback to local demo session
          const mockUser: User = {
            _id: 'proofly_demo_user',
            name: 'Balam Chauhan',
            email: 'demo@proofly.app',
            timezone: 'Asia/Kolkata',
            createdAt: new Date().toISOString(),
          };
          localStorage.setItem('proofly_demo_session', 'true');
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
      setUser(res.user);
    }
  };

  const logout = async () => {
    try {
      await api.logout();
    } catch (e) {
      // Ignore
    } finally {
      localStorage.removeItem('proofly_token');
      localStorage.removeItem('avanza_token');
      localStorage.removeItem('proofly_demo_session');
      setUser(null);
    }
  };

  const updateUser = async (updates: Partial<User>) => {
    const res = await api.updateProfile(updates);
    if (res.success && res.user) {
      setUser(res.user);
    } else if (user) {
      setUser({ ...user, ...updates });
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
