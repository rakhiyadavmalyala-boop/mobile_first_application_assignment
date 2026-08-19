'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { api, getApiErrorMessage } from '../lib/api';
import { useRouter } from 'next/navigation';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name?: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const initAuth = async () => {
      try {
        const storedToken = localStorage.getItem('taskmaster_token');
        const storedUser = localStorage.getItem('taskmaster_user');

        if (storedToken && storedUser) {
          setToken(storedToken);
          setUser(JSON.parse(storedUser));
          // Verify with /auth/me in background
          try {
            const { data } = await api.get('/auth/me');
            setUser(data);
            localStorage.setItem('taskmaster_user', JSON.stringify(data));
          } catch {
            // Token might be invalid/expired
          }
        }
      } catch {
        localStorage.removeItem('taskmaster_token');
        localStorage.removeItem('taskmaster_user');
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();
  }, []);

  const login = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const response = await api.post('/auth/login', { email, password });
      const { user: loggedInUser, accessToken } = response.data;

      setToken(accessToken);
      setUser(loggedInUser);
      localStorage.setItem('taskmaster_token', accessToken);
      localStorage.setItem('taskmaster_user', JSON.stringify(loggedInUser));

      router.push('/dashboard');
    } catch (error) {
      throw new Error(getApiErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (email: string, password: string, name?: string) => {
    setIsLoading(true);
    try {
      const response = await api.post('/auth/register', { email, password, name });
      const { user: registeredUser, accessToken } = response.data;

      setToken(accessToken);
      setUser(registeredUser);
      localStorage.setItem('taskmaster_token', accessToken);
      localStorage.setItem('taskmaster_user', JSON.stringify(registeredUser));

      router.push('/dashboard');
    } catch (error) {
      throw new Error(getApiErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('taskmaster_token');
    localStorage.removeItem('taskmaster_user');
    router.push('/login');
  };

  const refreshUser = async () => {
    try {
      const { data } = await api.get('/auth/me');
      setUser(data);
      localStorage.setItem('taskmaster_user', JSON.stringify(data));
    } catch {
      // Ignore
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token && !!user,
        isLoading,
        login,
        register,
        logout,
        refreshUser,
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
