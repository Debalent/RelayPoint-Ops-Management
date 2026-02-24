/**
 * useAuth.js — RelayPoint authentication hook
 *
 * Persists a JWT/demo token in localStorage.
 * Components: LoginForm (writes), App (reads), Sidebar (reads logout).
 */
import { useState, useCallback } from 'react';

const TOKEN_KEY = 'rp_auth_token';

export default function useAuth() {
  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem(TOKEN_KEY) ?? null;
    } catch {
      return null;
    }
  });

  const login = useCallback((newToken) => {
    if (!newToken) return;
    try {
      localStorage.setItem(TOKEN_KEY, newToken);
    } catch {
      // localStorage unavailable (e.g. private browsing quota exceeded)
    }
    setToken(newToken);
  }, []);

  const logout = useCallback(() => {
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {
      // ignore
    }
    setToken(null);
  }, []);

  return {
    token,
    isAuthenticated: Boolean(token),
    login,
    logout,
  };
}
