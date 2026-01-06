"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import Cookies from 'js-cookie';
import api from '@/lib/api';
import { jwtDecode } from 'jwt-decode';
import { useRouter } from 'next/navigation';

export interface AdminUser {
  id: string;
  email: string;
  role: 'ADMIN';
  name?: string;
}

interface AdminAuthContextType {
  user: AdminUser | null;
  loading: boolean;
  login: (token: string) => Promise<boolean>;
  logout: () => void;
  checkAuth: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined);

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const decodeUser = (token: string): AdminUser | null => {
    try {
      const decoded: any = jwtDecode(token);
      // Backend JWT payload: { userId, email, role, iat, exp }
      
      // CRITICAL: Enforce ADMIN role
      if (decoded.role !== 'ADMIN') {
        console.error('Non-admin user attempted to access admin panel');
        return null;
      }
      
      return {
        id: decoded.userId,
        email: decoded.email,
        role: 'ADMIN',
        name: decoded.name
      };
    } catch (error) {
      console.error("Invalid token", error);
      return null;
    }
  };

  const login = async (token: string): Promise<boolean> => {
    const userData = decodeUser(token);
    
    if (!userData) {
      // Not an admin - reject
      return false;
    }
    
    Cookies.set('admin_token', token, { expires: 7 });
    setUser(userData);
    router.push('/admin/dashboard');
    return true;
  };

  const logout = () => {
    Cookies.remove('admin_token');
    setUser(null);
    router.push('/login');
  };

  const checkAuth = async () => {
    setLoading(true);
    const token = Cookies.get('admin_token');
    if (token) {
      try {
        const userData = decodeUser(token);
        if (userData) {
           setUser(userData);
        } else {
           Cookies.remove('admin_token');
        }
      } catch (error) {
        Cookies.remove('admin_token');
      }
    }
    setLoading(false);
  };

  useEffect(() => {
    checkAuth();
  }, []);

  return (
    <AdminAuthContext.Provider value={{ user, loading, login, logout, checkAuth }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export const useAdminAuth = () => {
  const context = useContext(AdminAuthContext);
  if (context === undefined) {
    throw new Error('useAdminAuth must be used within an AdminAuthProvider');
  }
  return context;
};
