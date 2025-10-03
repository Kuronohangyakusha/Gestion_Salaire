import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from '../../data/ApiData';
import { useEmploye } from '../../contextes/EmployeContext';

const DashboardKPI = ({ entrepriseId }) => {
  const { employes } = useEmploye();
  const [kpis, setKpis] = useState({
    masseSalariale: 0,
    montantPaye: 0,
    montantRestant: 0,
    employesActifs: 0,
    presentToday: 0,
    lateToday: 0,
    absentToday: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchKPIs();
  }, [entrepriseId, employes.length]);

  const fetchKPIs = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/entreprises/${entrepriseId}/dashboard/kpis`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      // Map backend response to frontend state
      setKpis({
        masseSalariale: response.data.totalPayroll,
        montantPaye: response.data.paidAmount,
        montantRestant: response.data.remainingAmount,
        employesActifs: response.data.activeEmployees,
        presentToday: response.data.presentToday || 0,
        lateToday: response.data.lateToday || 0,
        absentToday: response.data.absentToday || 0,
      });
    } catch (error) {
      console.error('Error fetching KPIs:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-white rounded-lg shadow p-6 animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
            <div className="h-8 bg-gray-200 rounded w-1/2"></div>
          </div>
        ))}
      </div>
    );
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF',
    }).format(amount);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center">
          <div className="p-2 bg-blue-100 rounded-lg">
            <span className="text-2xl">💰</span>
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-600">Masse salariale</p>
            <p className="text-2xl font-bold text-gray-900">{formatCurrency(kpis.masseSalariale)}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center">
          <div className="p-2 bg-green-100 rounded-lg">
            <span className="text-2xl">✅</span>
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-600">Montant payé</p>
            <p className="text-2xl font-bold text-gray-900">{formatCurrency(kpis.montantPaye)}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center">
          <div className="p-2 bg-yellow-100 rounded-lg">
            <span className="text-2xl">⏳</span>
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-600">Montant restant</p>
            <p className="text-2xl font-bold text-gray-900">{formatCurrency(kpis.montantRestant)}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center">
          <div className="p-2 bg-purple-100 rounded-lg">
            <span className="text-2xl">👥</span>
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-600">Employés actifs</p>
            <p className="text-2xl font-bold text-gray-900">{kpis.employesActifs}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center">
          <div className="p-2 bg-green-100 rounded-lg">
            <span className="text-2xl">✅</span>
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-600">Présents aujourd'hui</p>
            <p className="text-2xl font-bold text-gray-900">{kpis.presentToday}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center">
          <div className="p-2 bg-yellow-100 rounded-lg">
            <span className="text-2xl">⏰</span>
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-600">Retards aujourd'hui</p>
            <p className="text-2xl font-bold text-gray-900">{kpis.lateToday}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center">
          <div className="p-2 bg-red-100 rounded-lg">
            <span className="text-2xl">❌</span>
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-600">Absents aujourd'hui</p>
            <p className="text-2xl font-bold text-gray-900">{kpis.absentToday}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardKPI;