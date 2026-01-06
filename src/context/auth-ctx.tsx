"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import Cookies from 'js-cookie';
import api from '@/lib/api';
import { jwtDecode } from 'jwt-decode';
import { useRouter } from 'next/navigation';

export interface User {
  id: string;
  email: string;
  role: 'AGENT' | 'ADMIN' | 'BUYER';
  agencyId?: string;
  isVerified?: boolean;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (token: string) => void;
  logout: () => void;
  checkAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const decodeUser = (token: string): User | null => {
    try {
      const decoded: any = jwtDecode(token);
      // Backend JWT payload: { userId, email, role, iat, exp }
      return {
        id: decoded.userId, // Backend uses 'userId' not 'id'
        email: decoded.email,
        role: decoded.role,
        agencyId: decoded.agencyId, // May not be in token, will be undefined
        isVerified: decoded.isVerified // May not be in token, will be undefined
      };
    } catch (error) {
      console.error("Invalid token", error);
      return null;
    }
  };

  const login = (token: string) => {
    Cookies.set('token', token, { expires: 7 }); // 7 days
    const userData = decodeUser(token);
    setUser(userData);
    router.push('/dashboard');
  };

  const logout = () => {
    Cookies.remove('token');
    setUser(null);
    router.push('/login');
  };

  const checkAuth = async () => {
    setLoading(true);
    const token = Cookies.get('token');
    if (token) {
      try {
        // Optional: Verify token existence with backend if needed,
        // but for speed we trust the JWT validity + interceptor 401s.
        const userData = decodeUser(token);
        if (userData) {
           setUser(userData);
        } else {
           Cookies.remove('token');
        }
      } catch (error) {
        Cookies.remove('token');
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    checkAuth();
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, checkAuth }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
