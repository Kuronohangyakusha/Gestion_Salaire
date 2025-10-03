import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from '../../data/ApiData';

const PaymentForm = ({ entrepriseId, onClose, onPaymentCreated }) => {
  const [formData, setFormData] = useState({
    bulletinId: '',
    montant: '',
    mode: 'ESPECES',
    date: new Date().toISOString().split('T')[0]
  });
  const [bulletins, setBulletins] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchUnpaidBulletins();
  }, [entrepriseId]);

  const fetchUnpaidBulletins = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/bulletins/entreprise/${entrepriseId}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      // Filter bulletins that are not fully paid
      const unpaidBulletins = response.data.filter(bulletin =>
        bulletin.statut !== 'PAYE'
      );

      setBulletins(unpaidBulletins);
    } catch (error) {
      console.error('Error fetching bulletins:', error);
      setError('Erreur lors du chargement des bulletins');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem('token');
      const paymentData = {
        ...formData,
        montant: parseFloat(formData.montant),
        bulletinId: parseInt(formData.bulletinId)
      };

      const response = await axios.post(`${API_URL}/api/paiements`, paymentData, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const paymentId = response.data.id;

      // Télécharger automatiquement le reçu PDF
      const pdfResponse = await axios.get(`${API_URL}/api/paiements/${paymentId}/pdf`, {
        headers: {
          Authorization: `Bearer ${token}`
        },
        responseType: 'blob'
      });

      const url = window.URL.createObjectURL(new Blob([pdfResponse.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `recu-paiement-${paymentId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();

      onPaymentCreated && onPaymentCreated();
      onClose();
    } catch (error) {
      console.error('Error creating payment:', error);
      setError(error.response?.data?.error || 'Erreur lors de la création du paiement');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const selectedBulletin = bulletins.find(b => b.id === parseInt(formData.bulletinId));
  const totalPaid = selectedBulletin?.paiements?.reduce((sum, p) => sum + p.montant, 0) || 0;
  const remainingAmount = selectedBulletin ? selectedBulletin.netAPayer - totalPaid : 0;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Nouveau paiement
          </h3>

          {error && (
            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Bulletin de paie
              </label>
              <select
                name="bulletinId"
                value={formData.bulletinId}
                onChange={handleChange}
                required
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="">Sélectionner un bulletin</option>
                {bulletins.map((bulletin) => {
                  const paid = bulletin.paiements?.reduce((sum, p) => sum + p.montant, 0) || 0;
                  const remaining = bulletin.netAPayer - paid;
                  return (
                    <option key={bulletin.id} value={bulletin.id}>
                      {bulletin.employe.nomComplet} - Restant: {remaining.toLocaleString('fr-FR')} XOF
                    </option>
                  );
                })}
              </select>
            </div>

            {selectedBulletin && (
              <div className="p-3 bg-gray-50 rounded-md">
                <p className="text-sm text-gray-600">
                  <strong>Employé:</strong> {selectedBulletin.employe.nomComplet}
                </p>
                <p className="text-sm text-gray-600">
                  <strong>Montant total:</strong> {selectedBulletin.netAPayer.toLocaleString('fr-FR')} XOF
                </p>
                <p className="text-sm text-gray-600">
                  <strong>Déjà payé:</strong> {totalPaid.toLocaleString('fr-FR')} XOF
                </p>
                <p className="text-sm font-medium text-indigo-600">
                  <strong>Restant à payer:</strong> {remainingAmount.toLocaleString('fr-FR')} XOF
                </p>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Montant (XOF)
              </label>
              <input
                type="number"
                name="montant"
                value={formData.montant}
                onChange={handleChange}
                required
                min="0.01"
                step="0.01"
                max={remainingAmount}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Mode de paiement
              </label>
              <select
                name="mode"
                value={formData.mode}
                onChange={handleChange}
                required
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="ESPECES">Espèces</option>
                <option value="VIREMENT">Virement</option>
                <option value="ORANGE_MONEY">Orange Money</option>
                <option value="WAVE">Wave</option>
                <option value="AUTRE">Autre</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Date
              </label>
              <input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                required
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            <div className="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md hover:bg-indigo-700 disabled:opacity-50"
              >
                {loading ? 'Enregistrement...' : 'Enregistrer'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PaymentForm;