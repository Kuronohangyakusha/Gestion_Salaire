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
  }, [entrepriseId, filters, pagination.currentPage]);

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
    updatePagination({ currentPage: 1 });
  };

  const handlePageChange = (page) => {
    updatePagination({ currentPage: page });
  };

  if (loading || initialLoad) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="w-12 h-12 border-3 border-gray-200 border-t-blue-600 rounded-full animate-spin"></div>
        <p className="mt-4 text-sm text-gray-600">Chargement des employés...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-4">
          <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <p className="text-red-600 text-sm">{error}</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Employés</h1>
          <p className="mt-1 text-sm text-gray-500">
            Gérez les employés de votre entreprise
          </p>
        </div>
        {user && user.role !== 'CAISSIER' && (
          <button
            onClick={() => setShowForm(true)}
            className="mt-4 sm:mt-0 inline-flex items-center px-5 py-2.5 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors shadow-sm text-sm font-medium"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Ajouter un employé
          </button>
        )}
      </div>

      {/* Filters Card */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-base font-semibold text-gray-900">Filtres de recherche</h3>
          <button
            onClick={() => setFilters({ nomComplet: '', poste: '', typeContrat: '', actif: '' })}
            className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
          >
            Réinitialiser
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-2">Nom complet</label>
            <input
              type="text"
              name="nomComplet"
              value={filters.nomComplet}
              onChange={handleFilterChange}
              placeholder="Rechercher..."
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-2">Poste</label>
            <input
              type="text"
              name="poste"
              value={filters.poste}
              onChange={handleFilterChange}
              placeholder="Rechercher..."
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-2">Type de contrat</label>
            <select
              name="typeContrat"
              value={filters.typeContrat}
              onChange={handleFilterChange}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-sm bg-white"
            >
              <option value="">Tous</option>
              <option value="JOURNALIER">Journalier</option>
              <option value="FIXE">Fixe</option>
              <option value="HONORAIRE">Honoraire</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-2">Statut</label>
            <select
              name="actif"
              value={filters.actif}
              onChange={handleFilterChange}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-sm bg-white"
            >
              <option value="">Tous</option>
              <option value="true">Actif</option>
              <option value="false">Inactif</option>
            </select>
          </div>
        </div>
      </div>

      {/* Employee List */}
      {employes.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-12 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-1">Aucun employé trouvé</h3>
          <p className="text-sm text-gray-500">Commencez par ajouter votre premier employé</p>
        </div>
      ) : (
        <>
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="divide-y divide-gray-100">
              {employes.map((employe) => (
                <div key={employe.id} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between">
                    {/* Employee Info */}
                    <div className="flex items-center space-x-4 flex-1">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center flex-shrink-0 shadow-sm">
                        <span className="text-white font-semibold text-lg">
                          {employe.nomComplet.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-semibold text-gray-900 truncate">
                          {employe.nomComplet}
                        </h3>
                        <p className="text-sm text-gray-500 truncate">
                          {employe.poste}
                        </p>
                      </div>
                    </div>

                    {/* Salary & Contract Info */}
                    <div className="hidden md:flex items-center space-x-8 mx-8">
                      <div className="text-right">
                        <p className="text-sm font-semibold text-gray-900">
                          {new Intl.NumberFormat('fr-FR', {
                            style: 'currency',
                            currency: 'XOF',
                          }).format(employe.montantBase)}
                        </p>
                        <p className="text-xs text-gray-500">
                          {employe.typeContrat}
                        </p>
                      </div>
                      <div>
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                          employe.actif
                            ? 'bg-green-50 text-green-700'
                            : 'bg-gray-100 text-gray-600'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                            employe.actif ? 'bg-green-500' : 'bg-gray-400'
                          }`}></span>
                          {employe.actif ? 'Actif' : 'Inactif'}
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleDetails(employe)}
                        className="inline-flex items-center px-4 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors text-sm font-medium"
                        title="Voir les détails"
                      >
                        <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                        Détails
                      </button>
                      {user && user.role !== 'CAISSIER' && (
                        <>
                          <button
                            onClick={() => handleEdit(employe)}
                            className="inline-flex items-center p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                            title="Modifier"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                          <button
                            onClick={() => handleDelete(employe.id)}
                            className="inline-flex items-center p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Supprimer"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="mt-6">
              <Pagination
                currentPage={pagination.currentPage}
                totalPages={pagination.totalPages}
                onPageChange={handlePageChange}
                totalItems={pagination.totalItems}
                itemsPerPage={pagination.itemsPerPage}
              />
            </div>
          )}
        </>
      )}

      {/* Modals */}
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