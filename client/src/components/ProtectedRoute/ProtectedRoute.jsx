/**
 * components/ProtectedRoute/ProtectedRoute.jsx
 *
 * Route guard component.
 * Currently passes all traffic through (no auth logic yet).
 *
 * To add authentication:
 *   1. Import your auth context or hook (e.g. useAuth()).
 *   2. Replace the placeholder `isAuthenticated` with real state.
 *   3. Redirect unauthenticated users to /login.
 *
 * Example (once auth context is ready):
 *   const { isAuthenticated } = useAuth();
 *   if (!isAuthenticated) return <Navigate to="/login" replace />;
 */

import React from 'react';
import { Outlet } from 'react-router-dom';

function ProtectedRoute() {
  // TODO: Add authentication check here
  // const { isAuthenticated } = useAuth();
  // if (!isAuthenticated) return <Navigate to="/login" replace />;

  return <Outlet />;
}

export default ProtectedRoute;
