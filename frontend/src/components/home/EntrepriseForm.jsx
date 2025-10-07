import React, { useState, useEffect } from 'react';
import { useEntreprise } from '../../contextes/EntrepriseContext';

const EntrepriseForm = ({ entreprise, onClose }) => {
  const { createEntreprise, updateEntreprise } = useEntreprise();
  const [formData, setFormData] = useState({
    nom: '',
    logo: '',
    adresse: '',
    devise: 'XOF',
    typePeriode: 'MENSUEL',
    couleurPrimaire: '#4F46E5',
    couleurSecondaire: '#7C3AED',
    adminUser: {
      email: '',
      motDePasse: '',
    },
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (entreprise) {
      setFormData({
        nom: entreprise.nom || '',
        logo: entreprise.logo || '',
        adresse: entreprise.adresse || '',
        devise: entreprise.devise || 'XOF',
        typePeriode: entreprise.typePeriode || 'MENSUEL',
        couleurPrimaire: entreprise.couleurPrimaire || '#4F46E5',
        couleurSecondaire: entreprise.couleurSecondaire || '#7C3AED',
        adminUser: {
          email: '',
          motDePasse: '',
        },
      });
    } else {
      setFormData({
        nom: '',
        logo: '',
        adresse: '',
        devise: 'XOF',
        typePeriode: 'MENSUEL',
        couleurPrimaire: '#4F46E5',
        couleurSecondaire: '#7C3AED',
        adminUser: {
          email: '',
          motDePasse: '',
        },
      });
    }
  }, [entreprise]);

  const handleChange = (e) => {
    const { name, value, type, files, checked } = e.target;
    if (name.startsWith('adminUser.')) {
      const field = name.split('.')[1];
      setFormData({
        ...formData,
        adminUser: {
          ...formData.adminUser,
          [field]: value,
        },
      });
    } else if (type === 'file') {
      setFormData({
        ...formData,
        [name]: files[0],
      });
    } else if (type === 'checkbox') {
      setFormData({
        ...formData,
        [name]: checked,
      });
    } else {
      setFormData({
        ...formData,
        [name]: value,
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const formDataToSend = new FormData();
    formDataToSend.append('nom', formData.nom);
    if (formData.logo instanceof File) {
      formDataToSend.append('logo', formData.logo);
    }
    formDataToSend.append('adresse', formData.adresse);
    formDataToSend.append('devise', formData.devise);
    formDataToSend.append('typePeriode', formData.typePeriode);
    formDataToSend.append('couleurPrimaire', formData.couleurPrimaire);
    formDataToSend.append('couleurSecondaire', formData.couleurSecondaire);
    if (!entreprise) {
      formDataToSend.append('adminUser[email]', formData.adminUser.email);
      formDataToSend.append('adminUser[motDePasse]', formData.adminUser.motDePasse);
    }

    let result;
    if (entreprise) {
      result = await updateEntreprise(entreprise.id, formDataToSend);
    } else {
      result = await createEntreprise(formDataToSend);
    }

    setLoading(false);
    if (result.success) {
      onClose();
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            {entreprise ? 'Modifier l\'entreprise' : 'Ajouter une entreprise'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="nom" className="block text-sm font-medium text-gray-700">
                Nom
              </label>
              <input
                type="text"
                name="nom"
                id="nom"
                required
                value={formData.nom}
                onChange={handleChange}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            <div>
              <label htmlFor="logo" className="block text-sm font-medium text-gray-700">
                Logo
              </label>
              <input
                type="file"
                name="logo"
                id="logo"
                accept="image/*"
                onChange={handleChange}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            <div>
              <label htmlFor="adresse" className="block text-sm font-medium text-gray-700">
                Adresse
              </label>
              <input
                type="text"
                name="adresse"
                id="adresse"
                value={formData.adresse}
                onChange={handleChange}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            <div>
              <label htmlFor="devise" className="block text-sm font-medium text-gray-700">
                Devise
              </label>
              <select
                name="devise"
                id="devise"
                value={formData.devise}
                onChange={handleChange}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="XOF">XOF (Franc CFA)</option>
                <option value="EUR">EUR (Euro)</option>
                <option value="USD">USD (Dollar)</option>
              </select>
            </div>
            <div>
              <label htmlFor="typePeriode" className="block text-sm font-medium text-gray-700">
                Type de période
              </label>
              <select
                name="typePeriode"
                id="typePeriode"
                required
                value={formData.typePeriode}
                onChange={handleChange}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="MENSUEL">Mensuel</option>
                <option value="HEBDOMADAIRE">Hebdomadaire</option>
                <option value="JOURNALIER">Journalier</option>
              </select>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="couleurPrimaire" className="block text-sm font-medium text-gray-700">
                  Couleur primaire
                </label>
                <div className="mt-1 flex items-center space-x-2">
                  <input
                    type="color"
                    name="couleurPrimaire"
                    id="couleurPrimaire"
                    value={formData.couleurPrimaire}
                    onChange={handleChange}
                    className="h-10 w-16 border border-gray-300 rounded-md cursor-pointer"
                  />
                  <input
                    type="text"
                    value={formData.couleurPrimaire}
                    onChange={handleChange}
                    name="couleurPrimaire"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="#4F46E5"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="couleurSecondaire" className="block text-sm font-medium text-gray-700">
                  Couleur secondaire
                </label>
                <div className="mt-1 flex items-center space-x-2">
                  <input
                    type="color"
                    name="couleurSecondaire"
                    id="couleurSecondaire"
                    value={formData.couleurSecondaire}
                    onChange={handleChange}
                    className="h-10 w-16 border border-gray-300 rounded-md cursor-pointer"
                  />
                  <input
                    type="text"
                    value={formData.couleurSecondaire}
                    onChange={handleChange}
                    name="couleurSecondaire"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="#7C3AED"
                  />
                </div>
              </div>
            </div>
            {!entreprise && (
              <>
                <div>
                  <label htmlFor="adminUser.email" className="block text-sm font-medium text-gray-700">
                    Email de l'admin
                  </label>
                  <input
                    type="email"
                    name="adminUser.email"
                    id="adminUser.email"
                    required
                    value={formData.adminUser.email}
                    onChange={handleChange}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label htmlFor="adminUser.motDePasse" className="block text-sm font-medium text-gray-700">
                    Mot de passe de l'admin
                  </label>
                  <input
                    type="password"
                    name="adminUser.motDePasse"
                    id="adminUser.motDePasse"
                    required
                    value={formData.adminUser.motDePasse}
                    onChange={handleChange}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
              </>
            )}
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
                {loading ? 'Enregistrement...' : (entreprise ? 'Modifier' : 'Ajouter')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EntrepriseForm;