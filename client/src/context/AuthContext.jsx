import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import api, { setLogoutFlag } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const isLoggingOut = useRef(false);

  const clearAuth = () => {
    setAccessToken(null);
    setUser(null);
    delete api.defaults.headers.common['Authorization'];
  };

  const setAuth = (token, userData) => {
    setAccessToken(token);
    setUser(userData);
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  };

  // Try to restore session on mount
  useEffect(() => {
    const tryRefresh = async () => {
      try {
        const res = await api.post('/auth/refresh');
        const { accessToken: token } = res.data;
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        setAccessToken(token);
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
    isLoggingOut.current = false;
    setAuth(res.data.accessToken, res.data.user);
    return res.data;
  };

  const logout = async () => {
    // Block the interceptor from refreshing during logout
    setLogoutFlag(true);
    try {
      await api.post('/auth/logout');
    } catch (_) {
      // ignore
    }
    clearAuth();
    // Reset flag after a short delay so future logins work
    setTimeout(() => setLogoutFlag(false), 500);
  };

  const updateUser = (updates) => setUser(prev => ({ ...prev, ...updates }));

  return (
    <AuthContext.Provider value={{
      user, accessToken, loading,
      login, logout, setAuth, clearAuth, updateUser,
      isLoggingOut,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
