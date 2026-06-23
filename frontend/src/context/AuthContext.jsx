import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import API from '../services/api.js';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Clear session helper
  const logout = useCallback(() => {
    localStorage.removeItem('ecobin-token');
    localStorage.removeItem('ecobin-user');
    setUser(null);
  }, []);

  // Fetch student profile details from backend
  const fetchProfile = useCallback(async () => {
    try {
      const { data } = await API.get('/auth/profile');
      setUser(data);
      localStorage.setItem('ecobin-user', JSON.stringify(data));
      return data;
    } catch (error) {
      console.error('Failed to retrieve user profile:', error.message);
      if (error.response && error.response.status === 401) {
        logout();
      }
    }
  }, [logout]);

  // Handle active session loading on start
  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem('ecobin-token');
      const savedUser = localStorage.getItem('ecobin-user');

      if (token) {
        if (savedUser) {
          setUser(JSON.parse(savedUser));
        }
        // Always fetch the freshest data from the server
        await fetchProfile();
      }
      setLoading(false);
    };

    initializeAuth();
  }, [fetchProfile]);

  // Login handler
  const login = async (email, password, loginToken = null) => {
    setLoading(true);
    try {
      const payload = loginToken ? { loginToken } : { email, password };
      const { data } = await API.post('/auth/login', payload);
      localStorage.setItem('ecobin-token', data.token);
      
      const userPayload = {
        _id: data._id,
        name: data.name,
        email: data.email,
        role: data.role,
        greenCredits: data.greenCredits,
        totalWaste: data.totalWaste,
        badges: data.badges,
        loginToken: data.loginToken,
      };

      setUser(userPayload);
      localStorage.setItem('ecobin-user', JSON.stringify(userPayload));
      setLoading(false);
      return { success: true, user: userPayload };
    } catch (error) {
      setLoading(false);
      const message = error.response?.data?.message || 'Login failed. Please check credentials.';
      return { success: false, message };
    }
  };

  // Sign up handler
  const signup = async (name, email, password) => {
    setLoading(true);
    try {
      const { data } = await API.post('/auth/signup', { name, email, password });
      localStorage.setItem('ecobin-token', data.token);

      const userPayload = {
        _id: data._id,
        name: data.name,
        email: data.email,
        role: data.role,
        greenCredits: data.greenCredits,
        totalWaste: data.totalWaste,
        badges: data.badges,
      };

      setUser(userPayload);
      localStorage.setItem('ecobin-user', JSON.stringify(userPayload));
      setLoading(false);
      return { success: true, user: userPayload };
    } catch (error) {
      setLoading(false);
      const message = error.response?.data?.message || 'Registration failed.';
      return { success: false, message };
    }
  };

  // Update profile handler
  const updateProfileDetails = async (name, password) => {
    try {
      const { data } = await API.put('/users/profile', { name, password });
      setUser(data);
      localStorage.setItem('ecobin-user', JSON.stringify(data));
      return { success: true, user: data };
    } catch (error) {
      const message = error.response?.data?.message || 'Profile update failed.';
      return { success: false, message };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        signup,
        logout,
        fetchProfile,
        updateProfile: updateProfileDetails,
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
