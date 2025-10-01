import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useEntreprise } from '../../contextes/EntrepriseContext';
import { useUtilisateur } from '../../contextes/UtilisateurContext';
import EntrepriseForm from './EntrepriseForm';

const EntrepriseList = () => {
  const { entreprises, loading, error, deleteEntreprise } = useEntreprise();
  const { isSuperAdmin } = useUtilisateur();
  const [showForm, setShowForm] = useState(false);
  const [editingEntreprise, setEditingEntreprise] = useState(null);

  const handleDelete = async (id) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer cette entreprise ?')) {
      await deleteEntreprise(id);
    }
  };

  const handleEdit = (entreprise) => {
    setEditingEntreprise(entreprise);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingEntreprise(null);
  };

  if (!isSuperAdmin()) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Accès réservé aux super administrateurs</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Chargement des entreprises...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">{error}</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-gray-900">Gestion des Entreprises</h2>
        <button
          onClick={() => setShowForm(true)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium"
        >
          Ajouter une entreprise
        </button>
      </div>

      {entreprises.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500">Aucune entreprise trouvée</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {entreprises.map((entreprise) => (
            <Link
              key={entreprise.id}
              to={`/enterprise/${entreprise.id}`}
              className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow cursor-pointer block"
            >
              <h3 className="text-xl font-semibold text-gray-900 mb-2">{entreprise.nom}</h3>
              {entreprise.logo && (
                <img src={entreprise.logo} alt={`${entreprise.nom} logo`} className="w-16 h-16 mb-2 object-contain" />
              )}
              <p className="text-sm text-gray-500 mb-2">Devise: {entreprise.devise}</p>
              <p className="text-sm text-gray-500 mb-2">Période: {entreprise.typePeriode}</p>
              <p className="text-sm text-gray-500 mb-4">Adresse: {entreprise.adresse}</p>
              <div className="text-blue-600 text-sm font-medium">
                Accéder au tableau de bord →
              </div>
            </Link>
          ))}
        </div>
      )}

      {showForm && (
        <EntrepriseForm
          entreprise={editingEntreprise}
          onClose={handleCloseForm}
        />
      )}
    </div>
  );
};

export default EntrepriseList;