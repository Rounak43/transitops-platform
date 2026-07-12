/**
 * routes/AppRoutes.jsx
 *
 * Central route registry for TransitOps.
 *
 * Public routes  → /login (no auth required)
 * Protected routes → wrapped by <ProtectedRoute>, nested in <MainLayout>
 * Role-gated routes → <ProtectedRoute allowedRoles={[...]} />
 */

import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// Layouts
import MainLayout from '../layouts/MainLayout.jsx';

// Pages
import LoginPage        from '../pages/Login/LoginPage.jsx';
import DashboardPage    from '../pages/Dashboard/DashboardPage.jsx';
import VehiclesPage     from '../pages/Vehicles/VehiclesPage.jsx';
import DriversPage      from '../pages/Drivers/DriversPage.jsx';
import TripsPage        from '../pages/Trips/TripsPage.jsx';
import MaintenancePage  from '../pages/Maintenance/MaintenancePage.jsx';
import FuelExpensesPage from '../pages/FuelExpenses/FuelExpensesPage.jsx';
import AnalyticsPage    from '../pages/Analytics/AnalyticsPage.jsx';
import SettingsPage     from '../pages/Settings/SettingsPage.jsx';
import UsersPage        from '../pages/Users/UsersPage.jsx';

// Route guards
import ProtectedRoute from '../components/ProtectedRoute/ProtectedRoute.jsx';

function AppRoutes() {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      {/* ── Public ──────────────────────────────────────────────────── */}
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <LoginPage />}
      />

      {/* ── Protected (all authenticated users) ─────────────────────── */}
      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard"   element={<DashboardPage />} />
          <Route path="/vehicles"    element={<VehiclesPage />} />
          <Route path="/drivers"     element={<DriversPage />} />
          <Route path="/trips"       element={<TripsPage />} />
          <Route path="/fuel"        element={<FuelExpensesPage />} />
          <Route path="/analytics"   element={<AnalyticsPage />} />
        </Route>
      </Route>

      {/* ── Fleet Manager + Safety Officer only ─────────────────────── */}
      <Route element={<ProtectedRoute allowedRoles={['Fleet Manager', 'Safety Officer']} />}>
        <Route element={<MainLayout />}>
          <Route path="/maintenance" element={<MaintenancePage />} />
        </Route>
      </Route>

      {/* ── Fleet Manager only ───────────────────────────────────────── */}
      <Route element={<ProtectedRoute allowedRoles={['Fleet Manager']} />}>
        <Route element={<MainLayout />}>
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/users"    element={<UsersPage />} />
        </Route>
      </Route>

      {/* ── Catch-all ────────────────────────────────────────────────── */}
      <Route
        path="*"
        element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />}
      />
    </Routes>
  );
}

export default AppRoutes;
