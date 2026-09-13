import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../services/api';
import { useToast } from './ToastContext';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const { success, error: toastError } = useToast();

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('cc_token');
      if (token) {
        try {
          const data = await authApi.getMe();
          if (data.success && data.user) {
            setUser(data.user);
          } else {
            localStorage.removeItem('cc_token');
          }
        } catch (err) {
          console.error('Session restoration failed:', err.message);
          localStorage.removeItem('cc_token');
          setUser(null);
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (credentials) => {
    try {
      const data = await authApi.login(credentials);
      if (data.success && data.token) {
        localStorage.setItem('cc_token', data.token);
        setUser(data.user);
        success(`Welcome back, ${data.user.name.split(' ')[0]}!`);
        return data;
      }
    } catch (err) {
      toastError(err.message || 'Invalid email or password.');
      throw err;
    }
  };

  const signup = async (userData) => {
    try {
      const data = await authApi.signup(userData);
      if (data.success && data.token) {
        localStorage.setItem('cc_token', data.token);
        setUser(data.user);
        success('Account created successfully! Welcome to CampusConnect.');
        return data;
      }
    } catch (err) {
      toastError(err.message || 'Failed to create account.');
      throw err;
    }
  };

  const logout = () => {
    localStorage.removeItem('cc_token');
    setUser(null);
    success('Logged out successfully.');
  };

  const updateProfile = async (profileData) => {
    try {
      const data = await authApi.updateProfile(profileData);
      if (data.success && data.user) {
        setUser(data.user);
        success('Profile updated successfully!');
        return data;
      }
    } catch (err) {
      toastError(err.message || 'Failed to update profile.');
      throw err;
    }
  };

  const isStudent = user?.role === 'student';
  const isOrganizer = user?.role === 'organizer';
  const isAdmin = user?.role === 'admin';
  const isStaff = isOrganizer || isAdmin;

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        signup,
        logout,
        updateProfile,
        isAuthenticated: Boolean(user),
        isStudent,
        isOrganizer,
        isAdmin,
        isStaff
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
