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

  // Initialiser l'utilisateur immédiatement si un token existe
  const getInitialUser = () => {
    const storedToken = localStorage.getItem('token');
    if (storedToken) {
      try {
        return jwtDecode(storedToken);
      } catch (error) {
        console.error('Invalid stored token:', error);
        localStorage.removeItem('token');
        return null;
      }
    }
    return null;
  };

  const [user, setUser] = useState(getInitialUser());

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
      const { accessToken } = response.data;
      console.log('Login successful, token received');
      setToken(accessToken);
      localStorage.setItem('token', accessToken);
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
  };

  const isAuthenticated = () => !!user;

  const isSuperAdmin = () => user?.role === 'SUPER_ADMIN';

  const value = {
    user,
    token,
    loading,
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