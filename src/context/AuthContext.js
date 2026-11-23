'use client';

import { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/api/axios';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Helper untuk membaca nama role (antisipasi format relasi object atau string dari Laravel)
  const getUserRole = (userData) => {
    if (!userData) return null;
    if (typeof userData.role === 'string') return userData.role.toLowerCase();
    if (userData.role?.name) return userData.role.name.toLowerCase();
    if (userData.role_id === 1) return 'admin';
    if (userData.role_id === 2) return 'organizer';
    return 'participant';
  };

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      const savedUser = localStorage.getItem('user');

      if (token) {
        if (savedUser) {
          setUser(JSON.parse(savedUser));
        }
        try {
          const res = await api.get('/user');
          const userData = res.data.data || res.data;
          setUser(userData);
          localStorage.setItem('user', JSON.stringify(userData));
        } catch (error) {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setUser(null);
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  const login = async (email, password) => {
    const res = await api.post('/login', { email, password });
    const token = res.data.token || res.data.access_token || res.data.data?.token;
    const userData = res.data.user || res.data.data?.user || res.data.data;

    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);

    const role = getUserRole(userData);
    if (role === 'admin') router.push('/admin/users');
    else if (role === 'organizer') router.push('/organizer/events');
    else router.push('/');
  };

  const register = async (formData) => {
    const res = await api.post('/register', formData);
    return res.data;
  };

  const logout = async () => {
    try {
      await api.post('/logout');
    } catch (error) {
      // Tetap lanjut hapus sesi lokal meski token sudah kedaluwarsa
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setUser(null);
      router.push('/login');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: getUserRole(user),
        loading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);