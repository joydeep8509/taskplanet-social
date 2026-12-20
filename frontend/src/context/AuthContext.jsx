import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { authAPI, getStoredToken, setStoredToken } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Restore session on initial mount if a JWT exists
  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setAuthLoading(false);
      return;
    }

    authAPI
      .me()
      .then((res) => setUser(res.user))
      .catch((err) => {
        if (err.status === 401) {
          setStoredToken(null);
          setUser(null);
        }
      })
      .finally(() => setAuthLoading(false));
  }, []);

  const login = useCallback(async (credentials) => {
    const res = await authAPI.login(credentials);
    setStoredToken(res.token);
    setUser(res.user);
    return res.user;
  }, []);

  const signup = useCallback(async (payload) => {
    const res = await authAPI.signup(payload);
    setStoredToken(res.token);
    setUser(res.user);
    return res.user;
  }, []);

  const logout = useCallback(() => {
    setStoredToken(null);
    setUser(null);
  }, []);

  const syncUser = useCallback((updatedUser) => {
    if (updatedUser) setUser(updatedUser);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        authLoading,
        isAuthenticated: Boolean(user),
        login,
        signup,
        logout,
        syncUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
