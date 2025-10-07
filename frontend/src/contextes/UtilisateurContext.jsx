import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';
import { API_URL } from '../data/ApiData';

const UtilisateurContext = createContext();

export const useUtilisateur = () => {
  const context = useContext(UtilisateurContext);
  if (!context) {
    throw new Error('useUtilisateur must be used within a UtilisateurProvider');
  }
  return context;
};

export const UtilisateurProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(true);

  
  const getInitialUser = () => {
    const storedToken = localStorage.getItem('token');
    if (storedToken) {
      try {
        const decoded = jwtDecode(storedToken);
        // Check if token is expired (with 5 minute buffer)
        if (decoded.exp * 1000 < Date.now() + 5 * 60 * 1000) {
          // Token is expired or will expire soon, will refresh in useEffect
          return null;
        }
        return decoded;
      } catch (error) {
        console.error('Invalid stored token:', error);
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        return null;
      }
    }
    return null;
  };

  const [user, setUser] = useState(getInitialUser());

  // Handle token refresh on initialization
  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken = localStorage.getItem('token');
      if (storedToken) {
        try {
          const decoded = jwtDecode(storedToken);
          // Check if token is expired (with 5 minute buffer)
          if (decoded.exp * 1000 < Date.now() + 5 * 60 * 1000) {
            // Token is expired or will expire soon, try to refresh
            const refreshToken = localStorage.getItem('refreshToken');
            if (refreshToken) {
              try {
                const response = await fetch('http://localhost:3000/api/utilisateurs/refresh', {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                  },
                  body: JSON.stringify({ refreshToken }),
                });
                if (response.ok) {
                  const data = await response.json();
                  localStorage.setItem('token', data.accessToken);
                  localStorage.setItem('refreshToken', data.refreshToken);
                  setToken(data.accessToken);
                  const newDecoded = jwtDecode(data.accessToken);
                  setUser(newDecoded);
                } else {
                  // Refresh failed, clear tokens
                  localStorage.removeItem('token');
                  localStorage.removeItem('refreshToken');
                }
              } catch (error) {
                console.error('Error refreshing token on init:', error);
                localStorage.removeItem('token');
                localStorage.removeItem('refreshToken');
              }
            }
          }
        } catch (error) {
          console.error('Error checking token:', error);
          localStorage.removeItem('token');
          localStorage.removeItem('refreshToken');
        }
      }
      setInitializing(false);
    };

    initializeAuth();
  }, []);

  useEffect(() => {
    if (token && !user) {
      try {
        const decoded = jwtDecode(token);
        setUser(decoded);
      } catch (error) {
        console.error('Invalid token:', error);
        logout();
      }
    }
  }, [token, user]);

  const login = async (email, password) => {
    setLoading(true);
    try {
      console.log('Attempting login for:', email);
      const response = await axios.post(`${API_URL}/api/utilisateurs/login`, { email, password });
      const { accessToken, refreshToken } = response.data;
      console.log('Login successful, token received');
      setToken(accessToken);
      localStorage.setItem('token', accessToken);
      localStorage.setItem('refreshToken', refreshToken);
      const decoded = jwtDecode(accessToken);
      console.log('Decoded user:', decoded);
      setUser(decoded);
      return { success: true };
    } catch (error) {
      console.error('Login error:', error);
      console.error('Error details:', error.response?.data);
      return { success: false, message: error.response?.data?.message || 'Erreur de connexion' };
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/api/utilisateurs/register`, userData);
      return { success: true, message: 'Inscription réussie' };
    } catch (error) {
      console.error('Register error:', error);
      return { success: false, message: error.response?.data?.message || 'Erreur d\'inscription' };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('currentView');
  };

  const isAuthenticated = () => !!user;

  const isSuperAdmin = () => user?.role === 'SUPER_ADMIN';

  const value = {
    user,
    token,
    loading,
    initializing,
    login,
    register,
    logout,
    isAuthenticated,
    isSuperAdmin,
  };

  return (
    <UtilisateurContext.Provider value={value}>
      {children}
    </UtilisateurContext.Provider>
  );
};