import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { useUtilisateur } from '../../contextes/UtilisateurContext';
import api from '../../api/api';
import SearchableSelect from '../SearchableSelect';

const UserForm = ({ entrepriseId, user: editingUser, onClose }) => {
  const { token } = useUtilisateur();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    prenom: '',
    nom: '',
    role: 'VIGILE',
    entrepriseId: entrepriseId,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (editingUser) {
      setFormData({
        email: editingUser.email || '',
        password: '', 
        prenom: editingUser.prenom || '',
        nom: editingUser.nom || '',
        role: editingUser.role || 'VIGILE',
        entrepriseId: entrepriseId,
      });
    }
  }, [editingUser, entrepriseId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation JavaScript
    if (!formData.email) {
      toast.error('L\'email est requis');
      return;
    }
    if (!formData.email.includes('@')) {
      toast.error('L\'email n\'est pas valide');
      return;
    }
    if (!editingUser && !formData.password) {
      toast.error('Le mot de passe est requis pour un nouvel utilisateur');
      return;
    }
    if (formData.password && formData.password.length < 6) {
      toast.error('Le mot de passe doit contenir au moins 6 caractères');
      return;
    }
    if (!formData.prenom) {
      toast.error('Le prénom est requis');
      return;
    }
    if (!formData.nom) {
      toast.error('Le nom est requis');
      return;
    }
    if (!formData.role) {
      toast.error('Le rôle est requis');
      return;
    }

    setLoading(true);
    setError('');

    try {
      if (editingUser) {
        // Update existing user
        const updateData = {
          email: formData.email,
          prenom: formData.prenom,
          nom: formData.nom,
          role: formData.role,
        };
        // Only include password if it's provided
        if (formData.password) {
          updateData.password = formData.password;
        }

        await api.put(`/api/utilisateurs/${editingUser.id}`, updateData);
        toast.success('Utilisateur modifié avec succès');
      } else {
        // Create new user
        await api.post(`/api/utilisateurs`, formData);
        toast.success('Utilisateur créé avec succès');
      }

      onClose();
    } catch (error) {
      console.error('Error:', error);
      toast.error(error.response?.data?.message || 'Erreur lors de la sauvegarde de l\'utilisateur');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            {editingUser ? 'Modifier l\'utilisateur' : 'Ajouter un utilisateur'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Email
              </label>
              <input
                type="email"
                name="email"
                id="email"
                value={formData.email}
                onChange={handleChange}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                Mot de passe {editingUser && '(laisser vide pour ne pas changer)'}
              </label>
              <input
                type="password"
                name="password"
                id="password"
                value={formData.password}
                onChange={handleChange}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            <div>
              <label htmlFor="prenom" className="block text-sm font-medium text-gray-700">
                Prénom
              </label>
              <input
                type="text"
                name="prenom"
                id="prenom"
                value={formData.prenom}
                onChange={handleChange}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            <div>
              <label htmlFor="nom" className="block text-sm font-medium text-gray-700">
                Nom
              </label>
              <input
                type="text"
                name="nom"
                id="nom"
                value={formData.nom}
                onChange={handleChange}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            <div>
              <label htmlFor="role" className="block text-sm font-medium text-gray-700">
                Rôle
              </label>
              <SearchableSelect
                options={[
                  { value: 'VIGILE', label: 'Vigile' },
                  { value: 'CAISSIER', label: 'Caissier' },
                  { value: 'ADMIN', label: 'Admin' }
                ]}
                value={formData.role}
                onChange={(value) => setFormData(prev => ({ ...prev, role: value }))}
                placeholder="Sélectionner un rôle..."
              />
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
                {loading ? 'Enregistrement...' : (editingUser ? 'Modifier' : 'Ajouter')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default UserForm;