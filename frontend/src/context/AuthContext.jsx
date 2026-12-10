import React, { createContext, useContext, useState, useEffect } from 'react';
import { api, setToken } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [tokenState, setTokenState] = useState(localStorage.getItem('hs_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadUser() {
      const storedToken = localStorage.getItem('hs_token');
      if (storedToken) {
        try {
          const profile = await api.getCurrentUser();
          setUser(profile);
        } catch (err) {
          console.warn('Failed to restore session:', err);
          logout();
        }
      }
      setLoading(false);
    }
    loadUser();
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      setToken(null);
      setTokenState(null);
      setUser(null);
    };
    window.addEventListener('hs:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('hs:unauthorized', handleUnauthorized);
  }, []);

  const login = async (email, password) => {
    const authData = await api.login({ email, password });
    setToken(authData.token);
    setTokenState(authData.token);
    const fallbackUser = {
      uid: authData.uid,
      email: authData.email,
      role: authData.role,
      name: authData.name,
      profileId: authData.profileId,
    };
    try {
      const fullProfile = await api.getCurrentUser();
      setUser(fullProfile || fallbackUser);
    } catch {
      setUser(fallbackUser);
    }
    return authData;
  };

  const register = async (userData) => {
    const authData = await api.register(userData);
    setToken(authData.token);
    setTokenState(authData.token);
    const fallbackUser = {
      uid: authData.uid,
      email: authData.email,
      role: authData.role,
      name: authData.name,
      profileId: authData.profileId,
    };
    try {
      const fullProfile = await api.getCurrentUser();
      setUser(fullProfile || fallbackUser);
    } catch {
      setUser(fallbackUser);
    }
    return authData;
  };

  const logout = () => {
    setToken(null);
    setTokenState(null);
    setUser(null);
  };

  const refreshUser = async () => {
    try {
      const profile = await api.getCurrentUser();
      setUser(profile);
    } catch (err) {
      console.warn('Failed to refresh user:', err);
    }
  };

  const isPatient = user?.role === 'PATIENT';
  const isDoctor = user?.role === 'DOCTOR';
  const isHospital = user?.role === 'HOSPITAL';
  const isAdmin = user?.role === 'ADMIN';

  return (
    <AuthContext.Provider
      value={{
        user,
        token: tokenState,
        loading,
        login,
        register,
        logout,
        refreshUser,
        isPatient,
        isDoctor,
        isHospital,
        isAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
