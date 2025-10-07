import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../../api/api';
import SearchableSelect from '../SearchableSelect';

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
      const response = await api.get(`/api/bulletins/entreprise/${entrepriseId}`);

       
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

    // Validation JavaScript
    if (!formData.bulletinId) {
      toast.error('Veuillez sélectionner un bulletin');
      return;
    }

    if (!formData.montant || parseFloat(formData.montant) <= 0) {
      toast.error('Veuillez saisir un montant valide');
      return;
    }

    const montant = parseFloat(formData.montant);
    if (montant > remainingAmount) {
      toast.error('Le montant ne peut pas dépasser le restant à payer');
      return;
    }

    if (!formData.mode) {
      toast.error('Veuillez sélectionner un mode de paiement');
      return;
    }

    if (!formData.date) {
      toast.error('Veuillez sélectionner une date');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const paymentData = {
        ...formData,
        montant: parseFloat(formData.montant),
        bulletinId: parseInt(formData.bulletinId)
      };

      const response = await api.post(`/api/paiements`, paymentData);

      const paymentId = response.data.id;

      // Télécharger automatiquement le reçu PDF
      const pdfResponse = await api.get(`/api/paiements/${paymentId}/pdf`, {
        responseType: 'blob'
      });

      const url = window.URL.createObjectURL(new Blob([pdfResponse.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `recu-paiement-${paymentId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();

      toast.success('Paiement enregistré avec succès');
      onPaymentCreated && onPaymentCreated();
      onClose();
    } catch (error) {
      console.error('Error creating payment:', error);
      toast.error(error.response?.data?.error || 'Erreur lors de la création du paiement');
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

    // Auto-fill montant when bulletin is selected
    if (name === 'bulletinId' && value) {
      const bulletin = bulletins.find(b => b.id === parseInt(value));
      if (bulletin) {
        const totalPaid = bulletin.paiements?.reduce((sum, p) => sum + p.montant, 0) || 0;
        const remainingAmount = bulletin.netAPayer - totalPaid;
        setFormData(prev => ({
          ...prev,
          montant: remainingAmount.toString()
        }));
      }
    }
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
              <SearchableSelect
                options={[
                  { value: '', label: 'Sélectionner un bulletin' },
                  ...bulletins.map((bulletin) => {
                    const paid = bulletin.paiements?.reduce((sum, p) => sum + p.montant, 0) || 0;
                    const remaining = bulletin.netAPayer - paid;
                    return {
                      value: bulletin.id,
                      label: `${bulletin.employe.nomComplet} - Restant: ${remaining.toLocaleString('fr-FR')} XOF`
                    };
                  })
                ]}
                value={formData.bulletinId}
                onChange={(value) => {
                  setFormData(prev => ({ ...prev, bulletinId: value }));
                  // Auto-fill montant when bulletin is selected
                  if (value) {
                    const bulletin = bulletins.find(b => b.id === parseInt(value));
                    if (bulletin) {
                      const totalPaid = bulletin.paiements?.reduce((sum, p) => sum + p.montant, 0) || 0;
                      const remainingAmount = bulletin.netAPayer - totalPaid;
                      setFormData(prev => ({
                        ...prev,
                        montant: remainingAmount.toString()
                      }));
                    }
                  }
                }}
                placeholder="Rechercher un bulletin..."
              />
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
                step="0.01"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Mode de paiement
              </label>
              <SearchableSelect
                options={[
                  { value: 'ESPECES', label: 'Espèces' },
                  { value: 'VIREMENT', label: 'Virement' },
                  { value: 'ORANGE_MONEY', label: 'Orange Money' },
                  { value: 'WAVE', label: 'Wave' },
                  { value: 'AUTRE', label: 'Autre' }
                ]}
                value={formData.mode}
                onChange={(value) => setFormData(prev => ({ ...prev, mode: value }))}
                placeholder="Sélectionner un mode de paiement..."
              />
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