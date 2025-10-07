import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { useEmploye } from '../../contextes/EmployeContext';
import { useUtilisateur } from '../../contextes/UtilisateurContext';
import EmployeForm from './EmployeForm';
import EmployeDetails from './EmployeDetails';
import Pagination from '../Pagination';

const EmployeList = ({ entrepriseId }) => {
  const { employes, pagination, loading, error, fetchEmployes, deleteEmploye, updatePagination } = useEmploye();
  const { user } = useUtilisateur();
  const [showForm, setShowForm] = useState(false);
  const [editingEmploye, setEditingEmploye] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [selectedEmploye, setSelectedEmploye] = useState(null);
  const [initialLoad, setInitialLoad] = useState(true);
  const [filters, setFilters] = useState({
    nomComplet: '',
    poste: '',
    typeContrat: '',
    actif: ''
  });

  useEffect(() => {
    if (entrepriseId) {
      setInitialLoad(true);
      fetchEmployes(entrepriseId, filters, pagination.currentPage, pagination.itemsPerPage).finally(() => {
        setInitialLoad(false);
      });
    }
  }, [entrepriseId, filters, pagination.currentPage]); // Removed fetchEmployes from dependencies to prevent infinite loop

  const handleDelete = async (id) => {
    try {
      await deleteEmploye(id);
      toast.success('Employé supprimé avec succès');
    } catch (error) {
      toast.error('Erreur lors de la suppression de l\'employé');
    }
  };

  const handleEdit = (employe) => {
    setEditingEmploye(employe);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingEmploye(null);
  };

  const handleDetails = (employe) => {
    setSelectedEmploye(employe);
    setShowDetails(true);
  };

  const handleCloseDetails = () => {
    setShowDetails(false);
    setSelectedEmploye(null);
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
    // Reset to first page when filters change
    updatePagination({ currentPage: 1 });
  };

  const handlePageChange = (page) => {
    updatePagination({ currentPage: page });
  };

  if (loading || initialLoad) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
        <p className="mt-4 text-gray-600">Chargement des employés...</p>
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
        <h2 className="text-3xl font-bold text-gray-900">Gestion des Employés</h2>
        {user && user.role !== 'CAISSIER' && (
          <button
            onClick={() => setShowForm(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium"
          >
            Ajouter un employé
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Filtres</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nom complet</label>
            <input
              type="text"
              name="nomComplet"
              value={filters.nomComplet}
              onChange={handleFilterChange}
              placeholder="Rechercher par nom..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Poste</label>
            <input
              type="text"
              name="poste"
              value={filters.poste}
              onChange={handleFilterChange}
              placeholder="Rechercher par poste..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Type de contrat</label>
            <select
              name="typeContrat"
              value={filters.typeContrat}
              onChange={handleFilterChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="">Tous</option>
              <option value="JOURNALIER">Journalier</option>
              <option value="FIXE">Fixe</option>
              <option value="HONORAIRE">Honoraire</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Statut</label>
            <select
              name="actif"
              value={filters.actif}
              onChange={handleFilterChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="">Tous</option>
              <option value="true">Actif</option>
              <option value="false">Inactif</option>
            </select>
          </div>
        </div>
      </div>

      {employes.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500">Aucun employé trouvé</p>
        </div>
      ) : (
        <>
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <ul className="divide-y divide-gray-200">
              {employes.map((employe) => (
                <li key={employe.id} className="px-6 py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <div className="h-10 w-10 rounded-full bg-indigo-500 flex items-center justify-center">
                            <span className="text-white font-medium text-sm">
                              {employe.nomComplet.charAt(0).toUpperCase()}
                            </span>
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {employe.nomComplet}
                          </div>
                          <div className="text-sm text-gray-500">
                            {employe.poste}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <div className="text-sm font-medium text-gray-900">
                          {new Intl.NumberFormat('fr-FR', {
                            style: 'currency',
                            currency: 'XOF',
                          }).format(employe.montantBase)}
                        </div>
                        <div className="text-sm text-gray-500">
                          {employe.typeContrat}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={`inline-block px-2 py-1 text-xs rounded-full ${
                          employe.actif
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {employe.actif ? 'Actif' : 'Inactif'}
                        </span>
                        <button
                          onClick={() => handleDetails(employe)}
                          className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded text-sm"
                        >
                          Détails
                        </button>
                        {user && user.role !== 'CAISSIER' && (
                          <>
                            <button
                              onClick={() => handleEdit(employe)}
                              className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded text-sm"
                            >
                              Modifier
                            </button>
                            <button
                              onClick={() => handleDelete(employe.id)}
                              className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-sm"
                            >
                              Supprimer
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <Pagination
              currentPage={pagination.currentPage}
              totalPages={pagination.totalPages}
              onPageChange={handlePageChange}
              totalItems={pagination.totalItems}
              itemsPerPage={pagination.itemsPerPage}
            />
          )}
        </>
      )}

      {showForm && (
        <EmployeForm
          entrepriseId={entrepriseId}
          employe={editingEmploye}
          onClose={handleCloseForm}
        />
      )}

      {showDetails && (
        <EmployeDetails
          employe={selectedEmploye}
          onClose={handleCloseDetails}
        />
      )}
    </div>
  );
};

export default EmployeList;