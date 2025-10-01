import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useUtilisateur } from './contextes/UtilisateurContext';
import Login from './components/authentification/Login';
import Register from './components/authentification/Register';
import Home from './components/home/Home';
import EnterpriseDashboard from './components/enterprise/EnterpriseDashboard';
import ProtectedRoute from './components/ProtectedRoute';

function AppContent() {
  const { isAuthenticated, user } = useUtilisateur();

  const getDefaultRoute = () => {
    if (!isAuthenticated()) return '/login';
    if (user?.role === 'SUPER_ADMIN') return '/home';
    if (user?.role === 'ADMIN' || user?.role === 'CAISSIER') return `/enterprise/${user.entrepriseId}`;
    return '/home';
  };

  return (
    <Routes>
      <Route
        path="/login"
        element={isAuthenticated() ? <Navigate to={getDefaultRoute()} replace /> : <Login />}
      />
      <Route
        path="/register"
        element={isAuthenticated() ? <Navigate to={getDefaultRoute()} replace /> : <Register />}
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
