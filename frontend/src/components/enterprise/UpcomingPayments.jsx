import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from '../../data/ApiData';
import { useEmploye } from '../../contextes/EmployeContext';

const UpcomingPayments = ({ entrepriseId }) => {
  const { employes } = useEmploye();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUpcomingPayments();
  }, [entrepriseId, employes.length]);

  const fetchUpcomingPayments = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/entreprises/${entrepriseId}/dashboard/upcoming-payments`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      setPayments(response.data);
    } catch (error) {
      console.error('Error fetching upcoming payments:', error);
      // Fallback to empty array if API fails
      setPayments([]);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF',
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Prochains paiements</h3>
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Prochains paiements</h3>

      {payments.length === 0 ? (
        <p className="text-gray-500 text-center py-4">Aucun paiement prévu</p>
      ) : (
        <div className="space-y-3">
          {payments.slice(0, 5).map((payment) => (
            <div key={payment.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex-1">
                <p className="font-medium text-gray-900">{payment.employeeName}</p>
                <p className="text-sm text-gray-600">Échéance: {formatDate(payment.dueDate)}</p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-gray-900">{formatCurrency(payment.amount)}</p>
                <span className="inline-block px-2 py-1 text-xs rounded-full bg-yellow-100 text-yellow-800">
                  En attente
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {payments.length > 5 && (
        <div className="mt-4 text-center">
          <button className="text-indigo-600 hover:text-indigo-800 text-sm font-medium">
            Voir tous les paiements ({payments.length})
          </button>
        </div>
      )}
    </div>
  );
};

export default UpcomingPayments;