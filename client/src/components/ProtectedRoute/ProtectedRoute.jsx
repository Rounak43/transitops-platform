/**
 * components/ProtectedRoute/ProtectedRoute.jsx
 *
 * Route guard component.
 * Redirects unauthenticated users to /login.
 * Optionally enforces role-based access via the `allowedRoles` prop.
 *
 * Usage:
 *   <ProtectedRoute />                             — auth only
 *   <ProtectedRoute allowedRoles={['Fleet Manager']} /> — auth + role
 */

import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

function ProtectedRoute({ allowedRoles }) {
  const { isAuthenticated, role } = useAuth();
  const location = useLocation();

  // Not logged in → redirect to login, preserving intended destination
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Logged in but role not in allowed list → back to dashboard
  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
