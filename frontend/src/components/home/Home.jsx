import React, { useState } from 'react';
import { useUtilisateur } from '../../contextes/UtilisateurContext';
import SideBarComponent from '../SideBarComponent';
import EntrepriseList from './EntrepriseList';

const Home = () => {
  const { user, logout } = useUtilisateur();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen bg-gray-100">
      <SideBarComponent
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
        user={user}
        onLogout={logout}
      />

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="flex items-center justify-between px-6 py-4 bg-white border-b border-gray-200">
          <button
            onClick={() => setSidebarOpen(true)}
            className="text-gray-500 focus:outline-none focus:text-gray-700 lg:hidden"
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <h1 className="text-2xl font-semibold text-gray-900">Gestion des Salaires</h1>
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
          <EntrepriseList />
        </main>
      </div>
    </div>
  );
};

export default Home;