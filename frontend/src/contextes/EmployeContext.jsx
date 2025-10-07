import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { useUtilisateur } from './UtilisateurContext';
import { API_URL } from '../data/ApiData';

const EmployeContext = createContext();

export const useEmploye = () => {
  const context = useContext(EmployeContext);
  if (!context) {
    throw new Error('useEmploye must be used within a EmployeProvider');
  }
  return context;
};

export const EmployeProvider = ({ children }) => {
  const [employes, setEmployes] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 5
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { token } = useUtilisateur();

  const axiosInstance = axios.create({
    baseURL: API_URL,
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const fetchEmployes = async (entrepriseId, filters = {}, page = 1, limit = 5) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        entrepriseId: entrepriseId.toString(),
        page: page.toString(),
        limit: limit.toString()
      });
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          params.append(key, value.toString());
        }
      });
      const response = await axiosInstance.get(`/api/employes?${params.toString()}`);
      setEmployes(response.data.employes || response.data);
      setPagination({
        currentPage: page,
        totalPages: Math.ceil((response.data.total || response.data.length) / limit),
        totalItems: response.data.total || response.data.length,
        itemsPerPage: limit
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors du chargement des employés');
    } finally {
      setLoading(false);
    }
  };

  const createEmploye = async (employeData) => {
    setLoading(true);
    try {
      const response = await axiosInstance.post('/api/employes', employeData);
      setEmployes([...employes, response.data]);
      return { success: true };
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Erreur lors de la création' };
    } finally {
      setLoading(false);
    }
  };

  const updateEmploye = async (id, employeData) => {
    setLoading(true);
    try {
      const response = await axiosInstance.put(`/api/employes/${id}`, employeData);
      setEmployes(employes.map(emp => emp.id === id ? response.data : emp));
      return { success: true };
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Erreur lors de la mise à jour' };
    } finally {
      setLoading(false);
    }
  };

  const deleteEmploye = async (id) => {
    setLoading(true);
    try {
      await axiosInstance.delete(`/api/employes/${id}`);
      setEmployes(employes.filter(emp => emp.id !== id));
      return { success: true };
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Erreur lors de la suppression' };
    } finally {
      setLoading(false);
    }
  };

  const updatePagination = (newPagination) => {
    setPagination(prev => ({ ...prev, ...newPagination }));
  };

  const value = {
    employes,
    pagination,
    loading,
    error,
    fetchEmployes,
    createEmploye,
    updateEmploye,
    deleteEmploye,
    updatePagination,
  };

  return (
    <EmployeContext.Provider value={value}>
      {children}
    </EmployeContext.Provider>
  );
};