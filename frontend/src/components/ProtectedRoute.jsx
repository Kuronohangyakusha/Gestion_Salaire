import React from 'react';
import { Navigate } from 'react-router-dom';
import { useUtilisateur } from '../contextes/UtilisateurContext';

const ProtectedRoute = ({ children, requireSuperAdmin = false }) => {
  const { isAuthenticated, isSuperAdmin } = useUtilisateur();

  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }

  if (requireSuperAdmin && !isSuperAdmin()) {
    return <Navigate to="/home" replace />;
  }

  return children;
};

export default ProtectedRoute;