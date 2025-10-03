import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from '../../data/ApiData';
import EmployeeAttendanceStats from './EmployeeAttendanceStats';
import EmployeeQRCode from './EmployeeQRCode';

const EmployeDetails = ({ employe, onClose }) => {
  const [payments, setPayments] = useState([]);
  const [attendances, setAttendances] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (employe) {
      fetchPayments();
      fetchAttendances();
    }
  }, [employe]);

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/api/employes/${employe.id}/payments`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      setPayments(response.data);
    } catch (error) {
      console.error('Error fetching payments:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAttendances = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/pointages/employe/${employe.id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      setAttendances(response.data.slice(0, 10)); // Show last 10 attendances
    } catch (error) {
      console.error('Error fetching attendances:', error);
    }
  };

  if (!employe) return null;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Détails de l'employé
          </h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Nom complet
              </label>
              <p className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50">
                {employe.nomComplet}
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Poste
              </label>
              <p className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50">
                {employe.poste}
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Type de contrat
              </label>
              <p className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50">
                {employe.typeContrat}
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Montant de base (XOF)
              </label>
              <p className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50">
                {new Intl.NumberFormat('fr-FR', {
                  style: 'currency',
                  currency: 'XOF',
                }).format(employe.montantBase)}
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Coordonnées
              </label>
              <p className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50">
                {employe.coordonnees || 'Non spécifié'}
              </p>
            </div>

            <div className="flex items-center space-x-6">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  checked={employe.actif}
                  disabled
                  className="h-4 w-4 text-indigo-600 border-gray-300 rounded"
                />
                <label className="ml-2 block text-sm text-gray-900">
                  Employé actif
                </label>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  checked={employe.statut}
                  disabled
                  className="h-4 w-4 text-indigo-600 border-gray-300 rounded"
                />
                <label className="ml-2 block text-sm text-gray-900">
                  Statut valide
                </label>
              </div>
            </div>
          </div>

          <div className="mt-6">
            <h4 className="text-lg font-medium text-gray-900 mb-4">Historique des paiements</h4>
            {loading ? (
              <div className="text-center py-4">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
                <p className="mt-2 text-gray-600">Chargement...</p>
              </div>
            ) : payments.length === 0 ? (
              <p className="text-gray-500">Aucun paiement trouvé</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Montant
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Mode
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Cycle
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {payments.map((payment) => (
                      <tr key={payment.id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {new Date(payment.date).toLocaleDateString('fr-FR')}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {new Intl.NumberFormat('fr-FR', {
                            style: 'currency',
                            currency: 'XOF',
                          }).format(payment.montant)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {payment.mode}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {payment.bulletin.cycle.annee}-{payment.bulletin.cycle.mois}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {attendances.length > 0 && (
            <div className="mt-6">
              <h4 className="text-lg font-medium text-gray-900 mb-4">Pointages récents</h4>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Arrivée</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Départ</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Statut</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {attendances.map((attendance) => (
                      <tr key={attendance.id}>
                        <td className="px-4 py-2 text-sm text-gray-900">
                          {new Date(attendance.date).toLocaleDateString('fr-FR')}
                        </td>
                        <td className="px-4 py-2 text-sm text-gray-500">
                          {attendance.heureArrivee ? new Date(attendance.heureArrivee).toLocaleTimeString('fr-FR') : '-'}
                        </td>
                        <td className="px-4 py-2 text-sm text-gray-500">
                          {attendance.heureDepart ? new Date(attendance.heureDepart).toLocaleTimeString('fr-FR') : '-'}
                        </td>
                        <td className="px-4 py-2 text-sm">
                          <span className={`inline-block px-2 py-1 text-xs rounded-full ${
                            attendance.statut === 'PRESENT' ? 'bg-green-100 text-green-800' :
                            attendance.statut === 'RETARD' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {attendance.statut === 'PRESENT' ? 'Présent' :
                             attendance.statut === 'RETARD' ? 'Retard' : 'Absent'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
            <EmployeeQRCode
              employeId={employe.id}
              employeName={employe.nomComplet}
            />
            <EmployeeAttendanceStats
              employeId={employe.id}
              year={new Date().getFullYear()}
              month={new Date().getMonth() + 1}
            />
          </div>

          <div className="flex justify-end mt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md hover:bg-indigo-700"
            >
              Fermer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeDetails;