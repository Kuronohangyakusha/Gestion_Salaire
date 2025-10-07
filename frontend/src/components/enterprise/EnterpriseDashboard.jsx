import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { useUtilisateur } from '../../contextes/UtilisateurContext';
import { useEntreprise } from '../../contextes/EntrepriseContext';
import { API_URL } from '../../data/ApiData';
import EnterpriseSidebar from './EnterpriseSidebar';
import DashboardKPI from './DashboardKPI';
import PayrollChart from './PayrollChart';
import UpcomingPayments from './UpcomingPayments';
import EmployeList from './EmployeList';
import CyclePaieList from './CyclePaieList';
import PaymentList from './PaymentList';
import PaymentForm from './PaymentForm';
import AttendanceQRScanner from './AttendanceQRScanner';
import AttendanceList from './AttendanceList';
// import EmployeeQRCodeList from './EmployeeQRCodeList';
import UserList from './UserList';

const EnterpriseDashboard = () => {
  const { id } = useParams();
  const { user, token, logout } = useUtilisateur();
  const { entreprises } = useEntreprise();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [currentView, setCurrentView] = useState(() => {
    // Restore from localStorage or use default
    const savedView = localStorage.getItem('currentView');
    if (savedView) return savedView;

    return user?.role === 'CAISSIER' ? 'payments' :
           user?.role === 'VIGILE' ? 'attendance' :
           'dashboard';
  });
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [entreprise, setEntreprise] = useState(null);
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [attendanceRefreshTrigger, setAttendanceRefreshTrigger] = useState(0);

  // If not authenticated, don't render anything (ProtectedRoute will handle redirect)
  if (!user || !token) {
    return null;
  }

  // Save currentView to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('currentView', currentView);
  }, [currentView]);

  useEffect(() => {
    const fetchEntreprise = async () => {
      const entrepriseId = parseInt(id);

      let foundEntreprise = entreprises.find(ent => ent.id === entrepriseId);

      if (!foundEntreprise) {
        // Fetch individually
        try {
          const response = await axios.get(`${API_URL}/api/entreprises/${entrepriseId}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          foundEntreprise = response.data;
        } catch (err) {
          setError('Erreur lors du chargement de l\'entreprise');
          setLoading(false);
          return;
        }
      }

      // Check access
      if (user?.role === 'SUPER_ADMIN') {
        if (!foundEntreprise.allowSuperAdminAccess) {
          setError('Accès non autorisé à cette entreprise');
          setLoading(false);
          return;
        }
      } else if ((user?.role === 'ADMIN' || user?.role === 'CAISSIER' || user?.role === 'VIGILE') && user.entrepriseId !== entrepriseId) {
        setError('Accès non autorisé à cette entreprise');
        setLoading(false);
        return;
      }

      // Apply enterprise colors to CSS variables
      if (foundEntreprise) {
        document.documentElement.style.setProperty('--enterprise-primary', foundEntreprise.couleurPrimaire || '#4F46E5');
        document.documentElement.style.setProperty('--enterprise-secondary', foundEntreprise.couleurSecondaire || '#7C3AED');
      }

      // Fetch admin user for this entreprise
      try {
        const usersResponse = await axios.get(`${API_URL}/api/entreprises/${entrepriseId}/users`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const adminUser = usersResponse.data.utilisateurs.find(u => u.role === 'ADMIN');
        setAdmin(adminUser);
      } catch (err) {
        // Don't set error, just continue without admin info
      }

      setEntreprise(foundEntreprise);
      setLoading(false);
    };

    if (user && token) {
      fetchEntreprise();
    }
  }, [id, user, token, entreprises]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
          <p className="mt-4 text-gray-600">Chargement de l'entreprise...</p>
        </div>
      </div>
    );
  }

  if (error || !entreprise) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Entreprise non trouvée</h2>
          <p className="text-gray-600 mb-4">{error || "L'entreprise demandée n'existe pas ou vous n'avez pas accès."}</p>
          <Link
            to="/home"
            className="text-white px-4 py-2 rounded-md text-sm font-medium hover:opacity-90"
            style={{ backgroundColor: 'var(--enterprise-primary)' }}
          >
            Retour à l'accueil
          </Link>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    switch (currentView) {
      case 'dashboard':
        if (user?.role === 'CAISSIER') {
          return (
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-lg shadow">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Tableau de bord des paiements</h2>
                <p className="text-gray-600">Gérez les paiements de votre entreprise.</p>
              </div>
              <UpcomingPayments entrepriseId={parseInt(id)} />
            </div>
          );
        }
        return (
          <div className="space-y-6">
            <DashboardKPI entrepriseId={parseInt(id)} />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <PayrollChart entrepriseId={parseInt(id)} />
              <UpcomingPayments entrepriseId={parseInt(id)} />
            </div>
          </div>
        );
      case 'employees':
        return <EmployeList entrepriseId={parseInt(id)} />;
      case 'payroll':
        return <CyclePaieList entrepriseId={parseInt(id)} />;
      case 'payments':
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">Gestion des paiements</h2>
              {user && (user.role === 'ADMIN' || user.role === 'CAISSIER' || user.role === 'SUPER_ADMIN') && (
                <button
                  onClick={() => setShowPaymentForm(true)}
                  className="text-white px-4 py-2 rounded-md text-sm font-medium hover:opacity-90"
                  style={{ backgroundColor: 'var(--enterprise-primary)' }}
                >
                  Nouveau paiement
                </button>
              )}
            </div>
            <PaymentList entrepriseId={parseInt(id)} />
          </div>
        );
      case 'users':
        return <UserList entrepriseId={parseInt(id)} />;
      case 'attendance':
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">Système de pointage QR Code</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <AttendanceQRScanner entrepriseId={parseInt(id)} onAttendanceRecorded={() => setAttendanceRefreshTrigger(prev => prev + 1)} />
              <AttendanceList entrepriseId={parseInt(id)} refreshTrigger={attendanceRefreshTrigger} />
            </div>
          </div>
        );
      case 'settings':
        return (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">Paramètres de l'entreprise</h2>
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Contrôle d'accès Super Admin</h3>
              <div className="space-y-4">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="allowSuperAdminAccess"
                    checked={entreprise.allowSuperAdminAccess}
                    onChange={async (e) => {
                      try {
                        const response = await axios.put(`${API_URL}/api/entreprises/${entreprise.id}`, {
                          allowSuperAdminAccess: e.target.checked
                        }, {
                          headers: { Authorization: `Bearer ${token}` }
                        });
                        setEntreprise(response.data);
                      } catch (err) {
                        console.error('Error updating settings:', err);
                      }
                    }}
                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                  />
                  <label htmlFor="allowSuperAdminAccess" className="ml-2 text-sm font-medium text-gray-700">
                    Autoriser l'accès du Super Admin à cette entreprise
                  </label>
                </div>
                <p className="text-sm text-gray-500">
                  Si cette option est désactivée, le Super Admin ne pourra pas accéder aux données de cette entreprise.
                </p>
              </div>
            </div>
          </div>
        );
      default:
        return <div>Vue non trouvée</div>;
    }
  };

  return (
    <div className="flex h-screen bg-gray-100">
      <EnterpriseSidebar
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
        entreprise={entreprise}
        user={user}
        currentView={currentView}
        setCurrentView={setCurrentView}
      />

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="flex items-center justify-between px-6 py-4 bg-white border-b border-gray-200">
          <div className="flex items-center">
            <button
              onClick={() => setSidebarOpen(true)}
              className="text-gray-500 focus:outline-none focus:text-gray-700 lg:hidden mr-4"
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            {entreprise.logo && (
              <img
                src={`${API_URL}/uploads/logos/${entreprise.logo}`}
                alt="Logo entreprise"
                className="w-10 h-10 rounded-lg mr-4 object-cover"
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
            )}

            <div>
              <h1 className="text-2xl font-semibold text-gray-900">{entreprise.nom}</h1>
              <div className="flex items-center text-sm text-gray-500">
                <span>Tableau de bord</span>
                {admin && (
                  <>
                    <span className="mx-2">•</span>
                    <span>Admin: {admin.prenom} {admin.nom}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center">
            <span className="text-sm text-gray-700 mr-4">Bienvenue, {user?.prenom} {user?.nom}</span>
            <button
              onClick={logout}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium"
            >
              Déconnexion
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 p-6">
          {renderContent()}
        </main>
      </div>

      {showPaymentForm && (
        <PaymentForm
          entrepriseId={parseInt(id)}
          onClose={() => setShowPaymentForm(false)}
          onPaymentCreated={() => {
            setShowPaymentForm(false);
             
          }}
        />
      )}
    </div>
  );
};

export default EnterpriseDashboard;