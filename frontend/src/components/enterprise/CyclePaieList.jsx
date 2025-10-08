import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../../api/api';
import { useUtilisateur } from '../../contextes/UtilisateurContext';

const CyclePaieList = ({ entrepriseId }) => {
  const { user } = useUtilisateur();
  const [cycles, setCycles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    fetchCycles();
  }, [entrepriseId]);

  const fetchCycles = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/api/cycles-paie/entreprise/${entrepriseId}`);
      setCycles(response.data);
    } catch (error) {
      console.error('Error fetching cycles:', error);
      setError('Erreur lors du chargement des cycles de paie');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCycle = async () => {
    try {
      const now = new Date();
      const cycleData = {
        entrepriseId: parseInt(entrepriseId),
        annee: now.getFullYear(),
        mois: now.getMonth() + 1,
        typeCycle: 'MENSUEL',
        statut: 'BROUILLON'
      };

      await api.post(`/api/cycles-paie`, cycleData);

      fetchCycles();
      setShowForm(false);
      toast.success('Cycle de paie créé avec succès');
    } catch (error) {
      console.error('Error creating cycle:', error);
      toast.error(error.response?.data?.error || 'Erreur lors de la création du cycle');
    }
  };

  const handleGenerateBulletins = async (cycleId) => {

    try {
      await api.post(`/api/cycles-paie/${cycleId}/generate-bulletins`);

      fetchCycles();
      toast.success('Bulletins générés avec succès');
    } catch (error) {
      console.error('Error generating bulletins:', error);
      toast.error(error.response?.data?.error || 'Erreur lors de la génération des bulletins');
    }
  };

  const handleRegenerateBulletins = async (cycleId) => {

    try {
      await api.post(`/api/cycles-paie/${cycleId}/regenerate-bulletins`);

      fetchCycles();
      toast.success('Bulletins régénérés avec succès');
    } catch (error) {
      console.error('Error regenerating bulletins:', error);
      toast.error(error.response?.data?.error || 'Erreur lors de la régénération des bulletins');
    }
  };

  const handleEditBulletin = (bulletin) => {
    // TODO: Implement bulletin editing modal/form
    toast.info(`Modification du bulletin de ${bulletin.employe.nomComplet} - Fonctionnalité à implémenter`);
  };

  const handleDeleteBulletin = async (bulletinId) => {

    try {
      await api.delete(`/api/bulletins/${bulletinId}`);

      fetchCycles();
      toast.success('Bulletin supprimé avec succès');
    } catch (error) {
      console.error('Error deleting bulletin:', error);
      toast.error(error.response?.data?.error || 'Erreur lors de la suppression du bulletin');
    }
  };

  const handleCloseCycle = async (cycleId) => {

    try {
      await api.put(`/api/cycles-paie/${cycleId}/close`);

      fetchCycles();
      toast.success('Cycle clôturé avec succès');
    } catch (error) {
      console.error('Error closing cycle:', error);
      toast.error(error.response?.data?.error || 'Erreur lors de la clôture du cycle');
    }
  };

  const handleDownloadPDF = async (bulletinId) => {
    try {
      const response = await api.get(`/api/bulletins/${bulletinId}/pdf`, {
        responseType: 'blob'
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `bulletin-${bulletinId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Error downloading PDF:', error);
      setError('Erreur lors du téléchargement du PDF');
    }
  };

  const getStatusLabel = (statut) => {
    const labels = {
      BROUILLON: { text: 'Brouillon', color: 'bg-gray-100 text-gray-800' },
      APPROUVE: { text: 'Approuvé', color: 'bg-blue-100 text-blue-800' },
      CLOTURE: { text: 'Clôturé', color: 'bg-green-100 text-green-800' }
    };
    return labels[statut] || { text: statut, color: 'bg-gray-100 text-gray-800' };
  };

  const getMonthName = (month) => {
    const months = [
      'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
      'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
    ];
    return months[month - 1] || '';
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-2xl font-bold text-gray-900 mb-6">Cycles de paie</h3>
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-2xl font-bold text-gray-900 mb-6">Cycles de paie</h3>
        <p className="text-red-600">{error}</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-2xl font-bold text-gray-900">Cycles de paie</h3>
        {user && (user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') && (
          <button
            onClick={() => setShowForm(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium"
          >
            Nouveau cycle
          </button>
        )}
      </div>

      {cycles.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500">Aucun cycle de paie trouvé</p>
          {user && (user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') && (
            <button
              onClick={() => setShowForm(true)}
              className="mt-4 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium"
            >
              Créer le premier cycle
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {cycles.map((cycle) => (
            <div key={cycle.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="text-lg font-semibold text-gray-900">
                    {getMonthName(cycle.mois)} {cycle.annee}
                  </h4>
                  <p className="text-sm text-gray-600">
                    {cycle.bulletins?.length || 0} bulletins • {cycle.typeCycle}
                  </p>
                </div>
                <div className="flex items-center space-x-3">
                  <span className={`inline-block px-2 py-1 text-xs rounded-full ${getStatusLabel(cycle.statut).color}`}>
                    {getStatusLabel(cycle.statut).text}
                  </span>
                  {user && (user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') && cycle.statut === 'BROUILLON' && (
                    <>
                      {(cycle.bulletins?.length || 0) === 0 && (
                        <button
                          onClick={() => handleGenerateBulletins(cycle.id)}
                          className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm"
                        >
                          Générer bulletins
                        </button>
                      )}
                      {(cycle.bulletins?.length || 0) > 0 && (
                        <button
                          onClick={() => handleRegenerateBulletins(cycle.id)}
                          className="bg-purple-600 hover:bg-purple-700 text-white px-3 py-1 rounded text-sm"
                        >
                          Régénérer bulletins
                        </button>
                      )}
                      <button
                        onClick={() => handleCloseCycle(cycle.id)}
                        className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-sm"
                      >
                        Clôturer
                      </button>
                    </>
                  )}
                </div>
              </div>

              {cycle.bulletins && cycle.bulletins.length > 0 && (
                <div className="mt-4">
                  <h5 className="text-sm font-medium text-gray-700 mb-2">Bulletins:</h5>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                    {cycle.bulletins.map((bulletin) => (
                      <div key={bulletin.id} className="text-xs bg-gray-50 p-3 rounded">
                        <p className="font-medium">{bulletin.employe.nomComplet}</p>
                        <div className="mt-1 space-y-1">
                          <div className="flex justify-between">
                            <span className="text-gray-600">Base:</span>
                            <span>{bulletin.employe.montantBase.toLocaleString('fr-FR')} XOF</span>
                          </div>
                          {bulletin.employe.typeContrat === 'JOURNALIER' && bulletin.joursTravailles && (
                            <div className="flex justify-between">
                              <span className="text-gray-600">Jours travaillés:</span>
                              <span className="text-blue-600">{bulletin.joursTravailles}</span>
                            </div>
                          )}
                          {bulletin.employe.typeContrat === 'HONORAIRE' && bulletin.joursTravailles && (
                            <div className="flex justify-between">
                              <span className="text-gray-600">Jours travaillés:</span>
                              <span className="text-purple-600">{bulletin.joursTravailles}</span>
                            </div>
                          )}
                          <div className="flex justify-between">
                            <span className="text-gray-600">Brut:</span>
                            <span>{bulletin.brut.toLocaleString('fr-FR')} XOF</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Retenues (10%):</span>
                            <span className="text-red-600">-{bulletin.deductions.toLocaleString('fr-FR')} XOF</span>
                          </div>
                          <div className="flex justify-between font-medium border-t pt-1">
                            <span>Net à payer:</span>
                            <span className="text-green-600">{bulletin.netAPayer.toLocaleString('fr-FR')} XOF</span>
                          </div>
                        </div>
                        <div className="mt-2 flex items-center justify-between">
                          <span className={`px-1 py-0.5 rounded text-xs ${
                            bulletin.statut === 'PAYE' ? 'bg-green-100 text-green-800' :
                            bulletin.statut === 'PARTIEL' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {bulletin.statut}
                          </span>
                          <div className="flex space-x-2">
                            <button
                              onClick={() => handleDownloadPDF(bulletin.id)}
                              className="text-blue-600 hover:text-blue-800 text-xs underline"
                            >
                              PDF
                            </button>
                            {cycle.statut === 'BROUILLON' && (
                              <>
                                <button
                                  onClick={() => handleEditBulletin(bulletin)}
                                  className="text-yellow-600 hover:text-yellow-800 text-xs underline"
                                >
                                  Modifier
                                </button>
                                <button
                                  onClick={() => handleDeleteBulletin(bulletin.id)}
                                  className="text-red-600 hover:text-red-800 text-xs underline"
                                >
                                  Supprimer
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Créer un nouveau cycle de paie
              </h3>
              <p className="text-sm text-gray-600 mb-4">
                Cela créera automatiquement des bulletins pour tous les employés actifs.
              </p>
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200"
                >
                  Annuler
                </button>
                <button
                  onClick={handleCreateCycle}
                  className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md hover:bg-indigo-700"
                >
                  Créer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CyclePaieList;