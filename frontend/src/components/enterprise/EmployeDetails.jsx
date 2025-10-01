import React from 'react';

const EmployeDetails = ({ employe, onClose }) => {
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