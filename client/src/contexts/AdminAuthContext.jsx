import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import api, { storage } from '../lib/api';

const AdminAuthContext = createContext(null);

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error('useAdminAuth must be used inside AdminAuthProvider');
  return ctx;
}

export function AdminAuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [permissions, setPermissions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      if (storage.getAdminToken()) {
        try {
          const { data } = await api.get('/admin/auth/me');
          if (active) {
            setAdmin(data.data.admin);
            setPermissions(data.data.permissions || []);
          }
        } catch {
          storage.setAdminToken(null);
        }
      }
      if (active) setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onExpired = () => {
      setAdmin(null);
      setPermissions([]);
    };
    window.addEventListener('admin:expired', onExpired);
    return () => window.removeEventListener('admin:expired', onExpired);
  }, []);

  const login = useCallback(async (credentials) => {
    const { data } = await api.post('/admin/auth/login', credentials);
    storage.setAdminToken(data.data.token);
    setAdmin(data.data.admin);
    setPermissions(data.data.permissions || []);
    return data.data.admin;
  }, []);

  const logout = useCallback(async () => {
    try {
      if (storage.getAdminToken()) await api.post('/admin/auth/logout');
    } catch {
      /* ignore */
    }
    storage.setAdminToken(null);
    setAdmin(null);
    setPermissions([]);
  }, []);

  const can = useCallback(
    (permission) => permissions.includes('*') || permissions.includes(permission),
    [permissions]
  );

  const value = useMemo(
    () => ({
      admin,
      permissions,
      loading,
      isAuthenticated: Boolean(admin),
      login,
      logout,
      can,
    }),
    [admin, permissions, loading, login, logout, can]
  );

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}
