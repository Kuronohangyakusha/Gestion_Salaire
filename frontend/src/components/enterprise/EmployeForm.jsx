import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { useEmploye } from '../../contextes/EmployeContext';
import api from '../../api/api';
import { API_URL } from '../../data/ApiData';
import SearchableSelect from '../SearchableSelect';

const EmployeForm = ({ entrepriseId, employe, onClose }) => {
  const { createEmploye, updateEmploye } = useEmploye();
  const [formData, setFormData] = useState({
    nomComplet: '',
    poste: '',
    typeContrat: 'FIXE',
    montantBase: '',
    coordonnees: '',
    actif: true,
    statut: true,
    entrepriseId: entrepriseId,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (employe) {
      setFormData({
        nomComplet: employe.nomComplet || '',
        poste: employe.poste || '',
        typeContrat: employe.typeContrat || 'FIXE',
        montantBase: String(employe.montantBase || ''),
        coordonnees: employe.coordonnees || '',
        actif: employe.actif ?? true,
        statut: employe.statut ?? true,
        entrepriseId: entrepriseId,
      });
    }
  }, [employe, entrepriseId]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation JavaScript
    if (!formData.nomComplet.trim()) {
      toast.error('Le nom complet est requis');
      return;
    }
    if (!formData.poste.trim()) {
      toast.error('Le poste est requis');
      return;
    }
    if (!formData.typeContrat) {
      toast.error('Le type de contrat est requis');
      return;
    }
    if (!formData.montantBase || parseFloat(formData.montantBase) <= 0) {
      toast.error('Le montant de base doit être un nombre positif');
      return;
    }

    setLoading(true);
    setError('');

    const submitData = {
      ...formData,
      montantBase: parseFloat(String(formData.montantBase).replace(',', '.')),
    };

    try {
      if (employe) {
        // Pour la modification, comportement normal
        const result = await updateEmploye(employe.id, submitData);
        setLoading(false);
        if (result.success) {
          toast.success('Employé modifié avec succès');
          onClose();
        } else {
          toast.error(result.message);
        }
      } else {
        // Pour la création, gérer le PDF de la carte de pointage
        const response = await fetch(`${API_URL}/api/employes`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify(submitData)
        });

        if (response.ok) {
          // Si c'est un PDF (carte de pointage), le télécharger
          const contentType = response.headers.get('content-type');
          if (contentType && contentType.includes('application/pdf')) {
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `carte-pointage-${formData.nomComplet.replace(/\s+/g, '-')}.pdf`;
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);

            toast.success('Employé créé avec succès');
            // Fermer le formulaire
            onClose();
          } else {
            // Si c'est du JSON normal, essayer de le parser
            try {
              const result = await response.json();
              toast.success('Employé créé avec succès');
              onClose();
            } catch (jsonError) {
              // Si parsing JSON échoue, fermer quand même
              toast.success('Employé créé avec succès');
              onClose();
            }
          }
        } else {
          // Essayer de parser l'erreur, sinon message générique
          try {
            const errorData = await response.json();
            toast.error(errorData.error || 'Erreur lors de la création');
          } catch (jsonError) {
            toast.error('Erreur lors de la création de l\'employé');
          }
        }
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error('Erreur lors de la création de l\'employé');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-sm overflow-y-auto h-full w-full z-50 flex items-start justify-center p-4">
      <div className="relative w-full max-w-2xl my-8 bg-white rounded-2xl shadow-2xl">
        {/* Header */}
        <div className="border-b border-gray-100 px-8 py-6 rounded-t-2xl">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-gray-900">
                {employe ? 'Modifier l\'employé' : 'Nouvel employé'}
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                {employe ? 'Mettez à jour les informations de l\'employé' : 'Remplissez les informations du nouvel employé'}
              </p>
            </div>
            <button
              onClick={onClose}
              className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
            >
              <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Form Content */}
        <form onSubmit={handleSubmit} className="px-8 py-6">
          <div className="space-y-6">
            {/* Informations personnelles */}
            <div className="space-y-5">
              <div>
                <label htmlFor="nomComplet" className="block text-sm font-medium text-gray-700 mb-2">
                  Nom complet
                </label>
                <input
                  type="text"
                  name="nomComplet"
                  id="nomComplet"
                  value={formData.nomComplet}
                  onChange={handleChange}
                  className="block w-full px-4 py-3 border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  placeholder="Entrez le nom complet"
                />
              </div>

              <div>
                <label htmlFor="poste" className="block text-sm font-medium text-gray-700 mb-2">
                  Poste
                </label>
                <input
                  type="text"
                  name="poste"
                  id="poste"
                  value={formData.poste}
                  onChange={handleChange}
                  className="block w-full px-4 py-3 border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  placeholder="Ex: Développeur, Manager, etc."
                />
              </div>

              <div>
                <label htmlFor="typeContrat" className="block text-sm font-medium text-gray-700 mb-2">
                  Type de contrat
                </label>
                <SearchableSelect
                  options={[
                    { value: 'FIXE', label: 'Fixe' },
                    { value: 'JOURNALIER', label: 'Journalier' },
                    { value: 'HONORAIRE', label: 'Honoraire' }
                  ]}
                  value={formData.typeContrat}
                  onChange={(value) => setFormData(prev => ({ ...prev, typeContrat: value }))}
                  placeholder="Sélectionner un type de contrat..."
                />
              </div>

              <div>
                <label htmlFor="montantBase" className="block text-sm font-medium text-gray-700 mb-2">
                  Montant de base
                </label>
                <div className="relative">
                  <input
                    type="number"
                    name="montantBase"
                    id="montantBase"
                    step="0.01"
                    value={formData.montantBase}
                    onChange={handleChange}
                    className="block w-full px-4 py-3 pr-16 border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    placeholder="0.00"
                  />
                  <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none">
                    <span className="text-gray-500 text-sm font-medium">XOF</span>
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="coordonnees" className="block text-sm font-medium text-gray-700 mb-2">
                  Coordonnées
                </label>
                <input
                  type="text"
                  name="coordonnees"
                  id="coordonnees"
                  value={formData.coordonnees}
                  onChange={handleChange}
                  className="block w-full px-4 py-3 border border-gray-200 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  placeholder="Téléphone, email, etc."
                />
              </div>
            </div>

            {/* Statuts */}
            <div className="bg-gray-50 rounded-xl p-5">
              <h4 className="text-sm font-medium text-gray-700 mb-4">Statuts</h4>
              <div className="space-y-3">
                <label className="flex items-center cursor-pointer group">
                  <div className="relative">
                    <input
                      type="checkbox"
                      name="actif"
                      id="actif"
                      checked={formData.actif}
                      onChange={handleChange}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-300 rounded-full peer peer-checked:bg-blue-600 transition-colors"></div>
                    <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-5"></div>
                  </div>
                  <span className="ml-3 text-sm text-gray-700 group-hover:text-gray-900">
                    Employé actif
                  </span>
                </label>

                <label className="flex items-center cursor-pointer group">
                  <div className="relative">
                    <input
                      type="checkbox"
                      name="statut"
                      id="statut"
                      checked={formData.statut}
                      onChange={handleChange}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-300 rounded-full peer peer-checked:bg-blue-600 transition-colors"></div>
                    <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-5"></div>
                  </div>
                  <span className="ml-3 text-sm text-gray-700 group-hover:text-gray-900">
                    Statut valide
                  </span>
                </label>
              </div>
            </div>

            {/* Error message */}
            {error && (
              <div className="flex items-center space-x-2 p-4 bg-red-50 border border-red-100 rounded-lg">
                <svg className="w-5 h-5 text-red-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                <span className="text-sm text-red-800">{error}</span>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end space-x-3 pt-6 mt-6 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-6 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 text-sm font-medium text-white bg-gray-900 rounded-lg hover:bg-gray-800 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Enregistrement...</span>
                </>
              ) : (
                <span>{employe ? 'Modifier' : 'Créer l\'employé'}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EmployeForm;