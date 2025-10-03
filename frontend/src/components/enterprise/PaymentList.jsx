import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from '../../data/ApiData';

const PaymentList = ({ entrepriseId }) => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all'); // all, today, week, month

  useEffect(() => {
    fetchPayments();
  }, [entrepriseId, filter]);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/paiements/entreprise/${entrepriseId}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      let filteredPayments = response.data;

      // Apply date filter
      const now = new Date();
      switch (filter) {
        case 'today':
          filteredPayments = filteredPayments.filter(payment => {
            const paymentDate = new Date(payment.date);
            return paymentDate.toDateString() === now.toDateString();
          });
          break;
        case 'week':
          const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          filteredPayments = filteredPayments.filter(payment => {
            const paymentDate = new Date(payment.date);
            return paymentDate >= weekAgo;
          });
          break;
        case 'month':
          const monthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
          filteredPayments = filteredPayments.filter(payment => {
            const paymentDate = new Date(payment.date);
            return paymentDate >= monthAgo;
          });
          break;
        default:
          break;
      }

      setPayments(filteredPayments);
    } catch (error) {
      console.error('Error fetching payments:', error);
      setError('Erreur lors du chargement des paiements');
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
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getPaymentModeLabel = (mode) => {
    const labels = {
      ESPECES: 'Espèces',
      VIREMENT: 'Virement',
      ORANGE_MONEY: 'Orange Money',
      WAVE: 'Wave',
      AUTRE: 'Autre'
    };
    return labels[mode] || mode;
  };

  const handleDownloadPDF = async (paymentId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/paiements/${paymentId}/pdf`, {
        headers: {
          Authorization: `Bearer ${token}`
        },
        responseType: 'blob'
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `recu-paiement-${paymentId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Error downloading PDF:', error);
      alert('Erreur lors du téléchargement du PDF');
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Historique des paiements</h3>
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-3/4"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Historique des paiements</h3>
        <p className="text-red-600">{error}</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Historique des paiements</h3>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-md text-sm"
        >
          <option value="all">Tous</option>
          <option value="today">Aujourd'hui</option>
          <option value="week">Cette semaine</option>
          <option value="month">Ce mois</option>
        </select>
      </div>

      {payments.length === 0 ? (
        <p className="text-gray-500 text-center py-4">Aucun paiement trouvé</p>
      ) : (
        <div className="space-y-3">
          {payments.map((payment) => (
            <div key={payment.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex-1">
                <div className="flex items-center space-x-4">
                  <div>
                    <p className="font-medium text-gray-900">
                      {payment.bulletin?.employe?.nomComplet || 'Employé inconnu'}
                    </p>
                    <p className="text-sm text-gray-600">
                      {getPaymentModeLabel(payment.mode)}
                    </p>
                  </div>
                </div>
              </div>
              <div className="text-right flex items-center space-x-2">
                <div>
                  <p className="font-semibold text-gray-900">{formatCurrency(payment.montant)}</p>
                  <p className="text-sm text-gray-500">{formatDate(payment.date)}</p>
                </div>
                <button
                  onClick={() => handleDownloadPDF(payment.id)}
                  className="text-blue-600 hover:text-blue-800 text-sm underline"
                  title="Télécharger le reçu PDF"
                >
                  PDF
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {payments.length > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="flex justify-between items-center">
            <span className="font-medium text-gray-900">Total:</span>
            <span className="font-semibold text-lg text-indigo-600">
              {formatCurrency(payments.reduce((sum, payment) => sum + payment.montant, 0))}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaymentList;