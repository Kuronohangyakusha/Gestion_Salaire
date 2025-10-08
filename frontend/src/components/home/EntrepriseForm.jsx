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
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm overflow-y-auto h-full w-full z-50 flex items-center justify-center p-4">
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl animate-fadeIn">
        {/* Header */}
        <div className="relative border-b border-gray-100 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">
                  {entreprise ? 'Modifier l\'entreprise' : 'Nouvelle entreprise'}
                </h3>
                <p className="text-sm text-gray-500 mt-0.5">
                  {entreprise ? 'Mettez à jour les informations' : 'Remplissez les informations ci-dessous'}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg hover:bg-gray-100 flex items-center justify-center transition-colors"
            >
              <svg className="w-5 h-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6">
          <div className="space-y-6 max-h-[calc(100vh-280px)] overflow-y-auto pr-2">
            {/* Informations générales */}
            <div className="space-y-4">
              <h4 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-indigo-600"></div>
                Informations générales
              </h4>
              
              <div>
                <label htmlFor="nom" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Nom de l'entreprise <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="nom"
                  id="nom"
                  required
                  value={formData.nom}
                  onChange={handleChange}
                  placeholder="Ex: Ma Super Entreprise"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                />
              </div>

              <div>
                <label htmlFor="logo" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Logo de l'entreprise
                </label>
                <div className="relative">
                  <input
                    type="file"
                    name="logo"
                    id="logo"
                    accept="image/*"
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 file:cursor-pointer"
                  />
                </div>
                <p className="mt-1.5 text-xs text-gray-500">Formats acceptés: JPG, PNG, SVG (Max 2MB)</p>
              </div>

              <div>
                <label htmlFor="adresse" className="block text-sm font-medium text-gray-700 mb-1.5">
                  Adresse complète
                </label>
                <div className="relative">
                  <div className="absolute left-3.5 top-3 text-gray-400">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  <input
                    type="text"
                    name="adresse"
                    id="adresse"
                    value={formData.adresse}
                    onChange={handleChange}
                    placeholder="123 Rue de la République, Dakar"
                    className="w-full pl-11 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  />
                </div>
              </div>
            </div>

            {/* Configuration */}
            <div className="space-y-4">
              <h4 className="text-sm font-semibold text-gray-900 flex items-center gap-2 pt-2">
                <div className="w-1.5 h-1.5 rounded-full bg-indigo-600"></div>
                Configuration
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="devise" className="block text-sm font-medium text-gray-700 mb-1.5">
                    Devise
                  </label>
                  <div className="relative">
                    <div className="absolute left-3.5 top-3 text-gray-400">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <select
                      name="devise"
                      id="devise"
                      value={formData.devise}
                      onChange={handleChange}
                      className="w-full pl-11 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all appearance-none bg-white cursor-pointer"
                    >
                      <option value="XOF">XOF (Franc CFA)</option>
                      <option value="EUR">EUR (Euro)</option>
                      <option value="USD">USD (Dollar)</option>
                    </select>
                    <div className="absolute right-3.5 top-3.5 pointer-events-none text-gray-400">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="typePeriode" className="block text-sm font-medium text-gray-700 mb-1.5">
                    Période <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute left-3.5 top-3 text-gray-400">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <select
                      name="typePeriode"
                      id="typePeriode"
                      required
                      value={formData.typePeriode}
                      onChange={handleChange}
                      className="w-full pl-11 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all appearance-none bg-white cursor-pointer"
                    >
                      <option value="MENSUEL">Mensuel</option>
                      <option value="HEBDOMADAIRE">Hebdomadaire</option>
                      <option value="JOURNALIER">Journalier</option>
                    </select>
                    <div className="absolute right-3.5 top-3.5 pointer-events-none text-gray-400">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Personnalisation des couleurs */}
            <div className="space-y-4">
              <h4 className="text-sm font-semibold text-gray-900 flex items-center gap-2 pt-2">
                <div className="w-1.5 h-1.5 rounded-full bg-indigo-600"></div>
                Personnalisation
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="couleurPrimaire" className="block text-sm font-medium text-gray-700 mb-1.5">
                    Couleur primaire
                  </label>
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <input
                        type="color"
                        name="couleurPrimaire"
                        id="couleurPrimaire"
                        value={formData.couleurPrimaire}
                        onChange={handleChange}
                        className="h-11 w-14 border-2 border-gray-200 rounded-xl cursor-pointer"
                      />
                    </div>
                    <input
                      type="text"
                      value={formData.couleurPrimaire}
                      onChange={handleChange}
                      name="couleurPrimaire"
                      className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all uppercase font-mono text-sm"
                      placeholder="#4F46E5"
                      pattern="^#[0-9A-Fa-f]{6}$"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="couleurSecondaire" className="block text-sm font-medium text-gray-700 mb-1.5">
                    Couleur secondaire
                  </label>
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <input
                        type="color"
                        name="couleurSecondaire"
                        id="couleurSecondaire"
                        value={formData.couleurSecondaire}
                        onChange={handleChange}
                        className="h-11 w-14 border-2 border-gray-200 rounded-xl cursor-pointer"
                      />
                    </div>
                    <input
                      type="text"
                      value={formData.couleurSecondaire}
                      onChange={handleChange}
                      name="couleurSecondaire"
                      className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all uppercase font-mono text-sm"
                      placeholder="#7C3AED"
                      pattern="^#[0-9A-Fa-f]{6}$"
                    />
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl p-4 border border-gray-200">
                <p className="text-xs font-medium text-gray-700 mb-2">Aperçu des couleurs</p>
                <div className="flex items-center gap-2">
                  <div 
                    className="h-10 flex-1 rounded-lg shadow-sm border-2 border-white"
                    style={{ backgroundColor: formData.couleurPrimaire }}
                  ></div>
                  <div 
                    className="h-10 flex-1 rounded-lg shadow-sm border-2 border-white"
                    style={{ backgroundColor: formData.couleurSecondaire }}
                  ></div>
                </div>
              </div>
            </div>

            {/* Compte administrateur */}
            {!entreprise && (
              <div className="space-y-4">
                <h4 className="text-sm font-semibold text-gray-900 flex items-center gap-2 pt-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-600"></div>
                  Compte administrateur
                </h4>

                <div>
                  <label htmlFor="adminUser.email" className="block text-sm font-medium text-gray-700 mb-1.5">
                    Email de l'administrateur <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute left-3.5 top-3 text-gray-400">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                      </svg>
                    </div>
                    <input
                      type="email"
                      name="adminUser.email"
                      id="adminUser.email"
                      required
                      value={formData.adminUser.email}
                      onChange={handleChange}
                      placeholder="admin@entreprise.com"
                      className="w-full pl-11 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="adminUser.motDePasse" className="block text-sm font-medium text-gray-700 mb-1.5">
                    Mot de passe <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute left-3.5 top-3 text-gray-400">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                    </div>
                    <input
                      type="password"
                      name="adminUser.motDePasse"
                      id="adminUser.motDePasse"
                      required
                      value={formData.adminUser.motDePasse}
                      onChange={handleChange}
                      placeholder="••••••••"
                      className="w-full pl-11 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                    />
                  </div>
                  <p className="mt-1.5 text-xs text-gray-500">Minimum 8 caractères recommandés</p>
                </div>
              </div>
            )}

            {/* Message d'erreur */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
                <svg className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div>
                  <p className="text-sm font-medium text-red-900">Erreur</p>
                  <p className="text-sm text-red-700 mt-0.5">{error}</p>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 mt-6 pt-6 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 hover:border-gray-300 transition-all"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm hover:shadow-md"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Enregistrement...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  {entreprise ? 'Modifier' : 'Créer l\'entreprise'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EntrepriseForm;