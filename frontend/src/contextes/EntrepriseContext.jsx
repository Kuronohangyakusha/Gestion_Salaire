import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { useUtilisateur } from './UtilisateurContext';
import { API_URL } from '../data/ApiData';

const EntrepriseContext = createContext();

export const useEntreprise = () => {
  const context = useContext(EntrepriseContext);
  if (!context) {
    throw new Error('useEntreprise must be used within a EntrepriseProvider');
  }
  return context;
};

export const EntrepriseProvider = ({ children }) => {
  const [entreprises, setEntreprises] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { token, user, isSuperAdmin } = useUtilisateur();
  const shouldFetchEntreprises = token && user && isSuperAdmin();

  const axiosInstance = axios.create({
    baseURL: API_URL,
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const fetchEntreprises = async () => {
    if (!isSuperAdmin()) return;

    setLoading(true);
    setError(null);
    try {
      const response = await axiosInstance.get('/api/entreprises');
      setEntreprises(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors du chargement des entreprises');
    } finally {
      setLoading(false);
    }
  };

  const createEntreprise = async (entrepriseData) => {
    if (!isSuperAdmin()) return { success: false, message: 'Accès non autorisé' };

    setLoading(true);
    try {
      const response = await axiosInstance.post('/api/entreprises', entrepriseData);
      setEntreprises([...entreprises, response.data]);
      return { success: true };
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Erreur lors de la création' };
    } finally {
      setLoading(false);
    }
  };

  const updateEntreprise = async (id, entrepriseData) => {
    if (!isSuperAdmin()) return { success: false, message: 'Accès non autorisé' };

    setLoading(true);
    try {
      const response = await axiosInstance.put(`/api/entreprises/${id}`, entrepriseData);
      setEntreprises(entreprises.map(ent => ent.id === id ? response.data : ent));
      return { success: true };
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Erreur lors de la mise à jour' };
    } finally {
      setLoading(false);
    }
  };

  const deleteEntreprise = async (id) => {
    if (!isSuperAdmin()) return { success: false, message: 'Accès non autorisé' };

    setLoading(true);
    try {
      await axiosInstance.delete(`/api/entreprises/${id}`);
      setEntreprises(entreprises.filter(ent => ent.id !== id));
      return { success: true };
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Erreur lors de la suppression' };
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (shouldFetchEntreprises) {
      fetchEntreprises();
    }
  }, [shouldFetchEntreprises]);

  const value = {
    entreprises,
    loading,
    error,
    fetchEntreprises,
    createEntreprise,
    updateEntreprise,
    deleteEntreprise,
  };

  return (
    <EntrepriseContext.Provider value={value}>
      {children}
    </EntrepriseContext.Provider>
  );
};