import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [loading, setLoading] = useState(true);

  const setAuth = (token, userData) => {
    setAccessToken(token);
    setUser(userData);
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  };

  const clearAuth = () => {
    setAccessToken(null);
    setUser(null);
    delete api.defaults.headers.common['Authorization'];
  };

  // Try to refresh token on mount
  useEffect(() => {
    const tryRefresh = async () => {
      try {
        const res = await api.post('/auth/refresh');
        const { accessToken: token } = res.data;
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        setAccessToken(token);
        // Fetch user profile
        const profileRes = await api.get('/users/profile');
        setUser(profileRes.data);
      } catch {
        clearAuth();
      } finally {
        setLoading(false);
      }
    };
    tryRefresh();
  }, []);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    setAuth(res.data.accessToken, res.data.user);
    return res.data;
  };

  const logout = async () => {
    try { await api.post('/auth/logout'); } catch (_) {}
    clearAuth();
  };

  const updateUser = (updates) => setUser(prev => ({ ...prev, ...updates }));

  return (
    <AuthContext.Provider value={{ user, accessToken, loading, login, logout, setAuth, clearAuth, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
