/**
 * Avanza Visual Progress Tracking SaaS - Auth Context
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
  loginDemo: () => Promise<void>;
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
        }
      } catch (err) {
        setUser(null);
      } finally {
        setLoading(false);
      }
    }
    loadUser();
  }, []);

  const login = async (email: string, password: string) => {
    const res = await api.login({ email, password });
    if (res.success) {
      if (res.token) localStorage.setItem('avanza_token', res.token);
      setUser(res.user);
    }
  };

  const register = async (name: string, email: string, password: string, timezone?: string) => {
    const res = await api.register({
      name,
      email,
      password,
      timezone: timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
    });
    if (res.success) {
      if (res.token) localStorage.setItem('avanza_token', res.token);
      setUser(res.user);
    }
  };

  const logout = async () => {
    try {
      await api.logout();
    } catch (e) {
      // Ignore
    } finally {
      localStorage.removeItem('avanza_token');
      setUser(null);
    }
  };

  const updateUser = async (updates: Partial<User>) => {
    const res = await api.updateProfile(updates);
    if (res.success && res.user) {
      setUser(res.user);
    }
  };

  // One-click demo login for easy testing
  const loginDemo = async () => {
    try {
      await login('alex@avanza.app', 'avanza2026');
    } catch (err) {
      // If demo user does not exist yet, register it
      await register(
        'Alex Mercer',
        'alex@avanza.app',
        'avanza2026',
        Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
      );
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
        loginDemo,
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
