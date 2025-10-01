import React from 'react';
import { useUtilisateur } from '../contextes/UtilisateurContext';

const SideBarComponent = ({ isOpen, setIsOpen, user, onLogout }) => {
  const { isSuperAdmin } = useUtilisateur();

  const menuItems = [
    { name: 'Accueil', href: '/home', icon: '🏠' },
    ...(isSuperAdmin() ? [{ name: 'Entreprises', href: '/home', icon: '🏢' }] : []),
  ];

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
        <div className="flex items-center justify-center h-16 bg-indigo-600">
          <h1 className="text-white text-xl font-bold">Gestion Salaires</h1>
        </div>

        <nav className="mt-8">
          <div className="px-4">
            {menuItems.map((item) => (
              <a
                key={item.name}
                href={item.href}
                className="flex items-center px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-md mb-1"
                onClick={() => setIsOpen(false)}
              >
                <span className="mr-3">{item.icon}</span>
                {item.name}
              </a>
            ))}
          </div>
        </nav>

        <div className="absolute bottom-0 w-full p-4">
          <div className="bg-gray-100 rounded-lg p-4">
            <p className="text-sm font-medium text-gray-900">
              {user?.prenom} {user?.nom}
            </p>
            <p className="text-xs text-gray-500">{user?.role}</p>
            <button
              onClick={onLogout}
              className="mt-2 w-full bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded text-sm"
            >
              Déconnexion
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default SideBarComponent;