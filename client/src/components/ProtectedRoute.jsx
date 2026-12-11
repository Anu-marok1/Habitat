import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, roleRequired }) {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (roleRequired && user.role !== roleRequired) {
    // If tenant tries to access owner routes, redirect to tenant portal
    if (user.role === 'tenant') {
      return <Navigate to="/tenant-portal" replace />;
    }
    // If owner tries to access tenant portal, redirect to owner dashboard
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
