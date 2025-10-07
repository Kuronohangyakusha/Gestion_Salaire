import React from 'react';
import { Link } from 'react-router-dom';
import { useUtilisateur } from '../../contextes/UtilisateurContext';

const EnterpriseSidebar = ({ isOpen, setIsOpen, entreprise, user, currentView, setCurrentView }) => {
  const { logout } = useUtilisateur();

  const getMenuItems = () => {
    // Rôles spéciaux avec accès limité
    if (user?.role === 'VIGILE') {
      return [
        { name: 'Pointage QR', view: 'attendance', icon: '📱', roles: ['VIGILE'] }
      ];
    }

    if (user?.role === 'CAISSIER') {
      return [
        { name: 'Tableau de bord', view: 'dashboard', icon: '📊', roles: ['CAISSIER'] },
        { name: 'Paiements', view: 'payments', icon: '💳', roles: ['CAISSIER'] },
      ];
    }

    // Rôles standards
    const allItems = [
      { name: 'Tableau de bord', view: 'dashboard', icon: '📊', roles: ['ADMIN', 'CAISSIER', 'SUPER_ADMIN'] },
      { name: 'Employés', view: 'employees', icon: '👥', roles: ['ADMIN', 'SUPER_ADMIN'] },
      { name: 'Utilisateurs', view: 'users', icon: '👤', roles: ['ADMIN', 'SUPER_ADMIN'] },
      { name: 'Bulletins de paie', view: 'payroll', icon: '💰', roles: ['ADMIN', 'SUPER_ADMIN'] },
      { name: 'Paiements', view: 'payments', icon: '💳', roles: ['ADMIN', 'CAISSIER', 'SUPER_ADMIN'] },
      { name: 'Pointage QR', view: 'attendance', icon: '📱', roles: ['ADMIN', 'SUPER_ADMIN', 'VIGILE'] },
      { name: 'Paramètres', view: 'settings', icon: '⚙️', roles: ['ADMIN'] },
    ];

    return allItems.filter(item => item.roles.includes(user?.role) || user?.role === 'SUPER_ADMIN');
  };

  const menuItems = getMenuItems();

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black bg-opacity-50 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0`}
      >
        <div className="flex items-center justify-center h-16" style={{ backgroundColor: 'var(--enterprise-primary)' }}>
          <h1 className="text-white text-lg font-bold truncate px-2">{entreprise.nom}</h1>
        </div>

        <nav className="mt-8">
          <div className="px-4">
            {menuItems.map((item) => (
              <button
                key={item.view}
                onClick={() => {
                  setCurrentView(item.view);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center px-4 py-3 text-left rounded-md mb-1 ${
                  currentView === item.view
                    ? 'text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
                style={currentView === item.view ? { backgroundColor: 'var(--enterprise-primary)' } : {}}
              >
                <span className="mr-3">{item.icon}</span>
                {item.name}
              </button>
            ))}
          </div>
        </nav>

        <div className="absolute bottom-0 w-full p-4 border-t border-gray-200">
          <Link
            to="/home"
            className="flex items-center px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-md mb-2"
          >
            <span className="mr-3">🏢</span>
            Retour aux entreprises
          </Link>
          <button
            onClick={logout}
            className="flex items-center w-full px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-md mb-2"
          >
            <span className="mr-3">🚪</span>
            Déconnexion
          </button>
          <div className="bg-gray-100 rounded-lg p-4">
            <p className="text-sm font-medium text-gray-900">
              {user?.prenom} {user?.nom}
            </p>
            <p className="text-xs text-gray-500">{user?.role}</p>
          </div>
        </div>
      </div>
    </>
  );
};

export default EnterpriseSidebar;