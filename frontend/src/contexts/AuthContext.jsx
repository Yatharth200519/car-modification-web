import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isGuest, setIsGuest] = useState(false);
  const [loading, setLoading] = useState(true);

  // 3D Car Gatekeeper Interactive Feedback States
  // 'none' | 'email' (amber DRLs) | 'password' (window tint shutter)
  const [focusTarget, setFocusTarget] = useState('none');
  const [isIgniting, setIsIgniting] = useState(false);

  useEffect(() => {
    // Check if session cookie exists
    async function initAuth() {
      try {
        const res = await authApi.getMe();
        if (res.success && res.user) {
          setUser(res.user);
          setIsGuest(false);
        }
      } catch {
        // Not authenticated
        setUser(null);
      } finally {
        setLoading(false);
      }
    }
    initAuth();
  }, []);

  const login = async (credentials) => {
    const res = await authApi.login(credentials);
    if (res.success && res.user) {
      setUser(res.user);
      setIsGuest(false);
      return res.user;
    }
    throw new Error(res.message || 'Login failed');
  };

  const register = async (userData) => {
    const res = await authApi.register(userData);
    if (res.success && res.user) {
      setUser(res.user);
      setIsGuest(false);
      return res.user;
    }
    throw new Error(res.message || 'Registration failed');
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      // Ignore
    } finally {
      setUser(null);
      setIsGuest(false);
    }
  };

  const continueAsGuest = () => {
    setIsGuest(true);
    setUser({
      id: 'guest-tuner',
      name: 'Guest Tuner (Demo)',
      email: 'guest@garage3d.in',
      isGuest: true
    });
  };

  const value = {
    user,
    isGuest,
    loading,
    focusTarget,
    setFocusTarget,
    isIgniting,
    setIsIgniting,
    login,
    register,
    logout,
    continueAsGuest
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
