import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api, { storage } from '../lib/api';

const AuthContext = createContext(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const applySession = useCallback((data) => {
    if (data?.token) storage.setUserToken(data.token);
    if (data?.user) setUser(data.user);
  }, []);

  const logout = useCallback(async () => {
    try {
      if (storage.getUserToken()) await api.post('/auth/logout');
    } catch {
      /* token may already be invalid */
    }
    storage.setUserToken(null);
    setUser(null);
  }, []);

  const refresh = useCallback(async () => {
    if (!storage.getUserToken()) {
      setUser(null);
      return null;
    }
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.data.user);
      return data.data.user;
    } catch {
      storage.setUserToken(null);
      setUser(null);
      return null;
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      if (storage.getUserToken()) {
        try {
          const { data } = await api.get('/auth/me');
          if (active) setUser(data.data.user);
        } catch {
          storage.setUserToken(null);
        }
      }
      if (active) setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onExpired = () => setUser(null);
    window.addEventListener('auth:expired', onExpired);
    return () => window.removeEventListener('auth:expired', onExpired);
  }, []);

  const login = useCallback(
    async (credentials) => {
      const { data } = await api.post('/auth/login', credentials);
      applySession(data.data);
      return data.data.user;
    },
    [applySession]
  );

  const register = useCallback(
    async (payload) => {
      const { data } = await api.post('/auth/register', payload);
      if (data.data.token) applySession(data.data);
      return data.data;
    },
    [applySession]
  );

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      login,
      register,
      logout,
      refresh,
      setUser,
      updateUser: (patch) => setUser((current) => (current ? { ...current, ...patch } : current)),
    }),
    [user, loading, login, register, logout, refresh]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
