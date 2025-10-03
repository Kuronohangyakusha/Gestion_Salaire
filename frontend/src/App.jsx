import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useUtilisateur } from './contextes/UtilisateurContext';
import Login from './components/authentification/Login';
import Home from './components/home/Home';
import EnterpriseDashboard from './components/enterprise/EnterpriseDashboard';
import ProtectedRoute from './components/ProtectedRoute';

function AppContent() {
  const { isAuthenticated, user } = useUtilisateur();
  const location = useLocation();

  const getDefaultRoute = () => {
    if (!isAuthenticated()) return '/login';
    if (user?.role === 'SUPER_ADMIN') return '/home';
    if (user?.role === 'ADMIN' || user?.role === 'CAISSIER' || user?.role === 'VIGILE') {
      const route = user?.entrepriseId ? `/enterprise/${user.entrepriseId}` : '/home';
      console.log('Calculated route for user:', user, '->', route);
      return route;
    }
    return '/home';
  };

  // Vérifier si l'utilisateur est déjà sur une route valide
  const isOnValidRoute = () => {
    if (!isAuthenticated()) return location.pathname === '/login';

    const validRoutes = ['/home'];
    if (user?.entrepriseId) {
      validRoutes.push(`/enterprise/${user.entrepriseId}`);
    }

    return validRoutes.includes(location.pathname);
  };

  return (
    <Routes>
      <Route
        path="/login"
        element={isAuthenticated() ? <Navigate to={getDefaultRoute()} replace /> : <Login />}
      />
      <Route
        path="/home"
        element={
          <ProtectedRoute>
            <Home />
          </ProtectedRoute>
        }
      />
      <Route
        path="/enterprise/:id"
        element={
          <ProtectedRoute>
            <EnterpriseDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/"
        element={<Navigate to={getDefaultRoute()} replace />}
      />
    </Routes>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
