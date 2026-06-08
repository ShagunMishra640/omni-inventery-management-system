import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function ProtectedRoute({ children }) {
  const { authUser, token } = useApp();
  const location = useLocation();

  if (!authUser || !token) {
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  return children;
}
