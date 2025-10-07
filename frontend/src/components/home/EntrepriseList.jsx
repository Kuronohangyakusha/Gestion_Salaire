import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useEntreprise } from '../../contextes/EntrepriseContext';
import { useUtilisateur } from '../../contextes/UtilisateurContext';
import { API_URL } from '../../data/ApiData';
import EntrepriseForm from './EntrepriseForm';
import Pagination from '../Pagination';

const EntrepriseList = () => {
  const { entreprises, loading, error, deleteEntreprise } = useEntreprise();
  const { user, isSuperAdmin } = useUtilisateur();
  const [showForm, setShowForm] = useState(false);
  const [editingEntreprise, setEditingEntreprise] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  const handleDelete = async (id) => {
    try {
      await deleteEntreprise(id);
      toast.success('Entreprise supprimée avec succès');
    } catch (error) {
      toast.error('Erreur lors de la suppression de l\'entreprise');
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

  // Filtrer les entreprises selon le rôle de l'utilisateur
  const filteredEntreprises = isSuperAdmin()
    ? entreprises // SUPER_ADMIN voit toutes les entreprises
    : entreprises.filter(ent => ent.id === user?.entrepriseId); // Autres rôles voient seulement leur entreprise

  // Pagination
  const totalPages = Math.ceil(filteredEntreprises.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedEntreprises = filteredEntreprises.slice(startIndex, startIndex + itemsPerPage);

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  // Reset to page 1 if current page exceeds total pages
  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(1);
    }
  }, [currentPage, totalPages]);

  if (!isSuperAdmin() && !user?.entrepriseId) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Aucune entreprise assignée. Contactez un administrateur.</p>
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
        <h2 className="text-3xl font-bold text-gray-900">
          {isSuperAdmin() ? 'Gestion des Entreprises' : 'Mon Entreprise'}
        </h2>
        {isSuperAdmin() && (
          <button
            onClick={() => setShowForm(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium"
          >
            Ajouter une entreprise
          </button>
        )}
      </div>

      {filteredEntreprises.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500">Aucune entreprise trouvée</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {paginatedEntreprises.map((entreprise) => (
            <div
              key={entreprise.id}
              className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
            >
              <h3 className="text-xl font-semibold text-gray-900 mb-2">{entreprise.nom}</h3>
              {entreprise.logo && (
                <img src={`${API_URL}/uploads/logos/${entreprise.logo}`} alt={`${entreprise.nom} logo`} className="w-16 h-16 mb-2 object-contain" />
              )}
              <div className="flex items-center space-x-2 mb-2">
                <div className="flex space-x-1">
                  <div
                    className="w-4 h-4 rounded-full border border-gray-300"
                    style={{ backgroundColor: entreprise.couleurPrimaire || '#4F46E5' }}
                    title="Couleur primaire"
                  ></div>
                  <div
                    className="w-4 h-4 rounded-full border border-gray-300"
                    style={{ backgroundColor: entreprise.couleurSecondaire || '#7C3AED' }}
                    title="Couleur secondaire"
                  ></div>
                </div>
                <span className="text-xs text-gray-500">Couleurs personnalisées</span>
              </div>
              <p className="text-sm text-gray-500 mb-2">Devise: {entreprise.devise}</p>
              <p className="text-sm text-gray-500 mb-2">Période: {entreprise.typePeriode}</p>
              <p className="text-sm text-gray-500 mb-4">Adresse: {entreprise.adresse}</p>
              <div className="flex space-x-2">
                <Link
                  to={`/enterprise/${entreprise.id}`}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm font-medium flex-1 text-center"
                >
                  Afficher détails
                </Link>
                {isSuperAdmin() && (
                  <>
                    <button
                      onClick={() => handleEdit(entreprise)}
                      className="bg-yellow-600 hover:bg-yellow-700 text-white px-3 py-1 rounded text-sm font-medium"
                    >
                      Modifier
                    </button>
                    <button
                      onClick={() => handleDelete(entreprise.id)}
                      className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm font-medium"
                    >
                      Supprimer
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
          totalItems={filteredEntreprises.length}
          itemsPerPage={itemsPerPage}
        />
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