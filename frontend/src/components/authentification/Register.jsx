import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useUtilisateur } from '../../contextes/UtilisateurContext';
import { useEntreprise } from '../../contextes/EntrepriseContext';

const Register = () => {
  const [formData, setFormData] = useState({
    email: '',
    motDePasse: '',
    confirmPassword: '',
    role: 'CAISSIER', // default role
    entrepriseId: '',
  });
  const [error, setError] = useState('');
  const { register, loading, user } = useUtilisateur();
  const { entreprises, fetchEntreprises } = useEntreprise();
  const navigate = useNavigate();

  useEffect(() => {
    if (user?.role === 'SUPER_ADMIN') {
      fetchEntreprises();
    }
  }, [user, fetchEntreprises]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!formData.email) {
      setError('L\'adresse email est requise');
      return;
    }
    if (!formData.email.includes('@')) {
      setError('L\'adresse email n\'est pas valide');
      return;
    }
    if (!formData.motDePasse) {
      setError('Le mot de passe est requis');
      return;
    }
    if (formData.motDePasse.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères');
      return;
    }
    if (formData.motDePasse !== formData.confirmPassword) {
      setError('Les mots de passe ne correspondent pas');
      return;
    }
    if (!formData.role) {
      setError('Le rôle est requis');
      return;
    }
    if (formData.role !== 'SUPER_ADMIN' && !formData.entrepriseId) {
      setError('L\'entreprise est requise pour ce rôle');
      return;
    }

    const { confirmPassword, ...userData } = formData;
    if (userData.role !== 'SUPER_ADMIN') {
      userData.entrepriseId = parseInt(userData.entrepriseId);
    } else {
      delete userData.entrepriseId;
    }
    const result = await register(userData);
    if (result.success) {
      navigate('/login');
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Créer un compte
          </h2>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="rounded-md shadow-sm -space-y-px">
            <div>
              <label htmlFor="email" className="sr-only">
                Adresse email
              </label>
              <input
                id="email"
                name="email"
                type="text"
                autoComplete="email"
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                placeholder="Adresse email"
                value={formData.email}
                onChange={handleChange}
              />
            </div>
            <div>
              <label htmlFor="motDePasse" className="sr-only">
                Mot de passe
              </label>
              <input
                id="motDePasse"
                name="motDePasse"
                type="password"
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                placeholder="Mot de passe"
                value={formData.motDePasse}
                onChange={handleChange}
              />
            </div>
            <div>
              <label htmlFor="confirmPassword" className="sr-only">
                Confirmer le mot de passe
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                placeholder="Confirmer le mot de passe"
                value={formData.confirmPassword}
                onChange={handleChange}
              />
            </div>
            <div>
              <label htmlFor="role" className="sr-only">
                Rôle
              </label>
              <select
                id="role"
                name="role"
                className={`appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm ${formData.role === 'SUPER_ADMIN' ? 'rounded-b-md' : ''}`}
                value={formData.role}
                onChange={handleChange}
              >
                <option value="CAISSIER">Caissier</option>
                <option value="ADMIN">Administrateur</option>
                <option value="SUPER_ADMIN">Super Administrateur</option>
              </select>
            </div>
            {formData.role !== 'SUPER_ADMIN' && (
              <div>
                <label htmlFor="entrepriseId" className="sr-only">
                  Entreprise
                </label>
                <select
                  id="entrepriseId"
                  name="entrepriseId"
                  className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-b-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                  value={formData.entrepriseId}
                  onChange={handleChange}
                >
                  <option value="">Sélectionner une entreprise</option>
                  {entreprises.map((entreprise) => (
                    <option key={entreprise.id} value={entreprise.id}>
                      {entreprise.nom}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {error && (
            <div className="text-red-600 text-sm text-center">
              {error}
            </div>
          )}

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
            >
              {loading ? 'Inscription...' : 'S\'inscrire'}
            </button>
          </div>

          <div className="text-center">
            <Link
              to="/login"
              className="font-medium text-indigo-600 hover:text-indigo-500"
            >
              Déjà un compte ? Se connecter
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Register;