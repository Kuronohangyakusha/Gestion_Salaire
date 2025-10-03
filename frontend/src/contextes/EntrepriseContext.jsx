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
  const shouldFetchEntreprises = token && user;

  const axiosInstance = axios.create({
    baseURL: API_URL,
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const fetchEntreprises = async () => {
    setLoading(true);
    setError(null);
    try {
      if (isSuperAdmin()) {
        // SUPER_ADMIN voit toutes les entreprises
        const response = await axiosInstance.get('/api/entreprises');
        setEntreprises(response.data);
      } else if (user?.entrepriseId) {
        // Autres rôles voient seulement leur entreprise
        const response = await axiosInstance.get(`/api/entreprises/${user.entrepriseId}`);
        setEntreprises([response.data]);
      } else {
        // Utilisateur sans entreprise assignée
        setEntreprises([]);
      }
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
    } else {
      // Si l'utilisateur change de rôle ou se déconnecte, vider la liste
      setEntreprises([]);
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