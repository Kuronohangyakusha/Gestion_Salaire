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
        montantBase: employe.montantBase || '',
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
      montantBase: parseFloat(formData.montantBase.replace(',', '.')),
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
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            {employe ? 'Modifier l\'employé' : 'Ajouter un employé'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="nomComplet" className="block text-sm font-medium text-gray-700">
                Nom complet
              </label>
              <input
                type="text"
                name="nomComplet"
                id="nomComplet"
                value={formData.nomComplet}
                onChange={handleChange}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            <div>
              <label htmlFor="poste" className="block text-sm font-medium text-gray-700">
                Poste
              </label>
              <input
                type="text"
                name="poste"
                id="poste"
                value={formData.poste}
                onChange={handleChange}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            <div>
              <label htmlFor="typeContrat" className="block text-sm font-medium text-gray-700">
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
              <label htmlFor="montantBase" className="block text-sm font-medium text-gray-700">
                Montant de base (XOF)
              </label>
              <input
                type="number"
                name="montantBase"
                id="montantBase"
                step="0.01"
                value={formData.montantBase}
                onChange={handleChange}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            <div>
              <label htmlFor="coordonnees" className="block text-sm font-medium text-gray-700">
                Coordonnées
              </label>
              <input
                type="text"
                name="coordonnees"
                id="coordonnees"
                value={formData.coordonnees}
                onChange={handleChange}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="Téléphone, email, etc."
              />
            </div>

            <div className="flex items-center space-x-6">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  name="actif"
                  id="actif"
                  checked={formData.actif}
                  onChange={handleChange}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />
                <label htmlFor="actif" className="ml-2 block text-sm text-gray-900">
                  Employé actif
                </label>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  name="statut"
                  id="statut"
                  checked={formData.statut}
                  onChange={handleChange}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />
                <label htmlFor="statut" className="ml-2 block text-sm text-gray-900">
                  Statut valide
                </label>
              </div>
            </div>

            {error && (
              <div className="text-red-600 text-sm">
                {error}
              </div>
            )}

            <div className="flex justify-end space-x-2">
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
                {loading ? 'Enregistrement...' : (employe ? 'Modifier' : 'Ajouter')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EmployeForm;