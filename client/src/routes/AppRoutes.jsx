/**
 * routes/AppRoutes.jsx
 *
 * Central route registry for TransitOps.
 *
 * Public routes  → accessible without authentication (e.g. Login)
 * Protected routes → wrapped by <ProtectedRoute> once auth is implemented
 *
 * Layout nesting:
 *   /login           → no sidebar/navbar
 *   /*               → inside <MainLayout> (Sidebar + Navbar + content area)
 */

import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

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

// Protected route guard (placeholder — add auth logic later)
import ProtectedRoute from '../components/ProtectedRoute/ProtectedRoute.jsx';

function AppRoutes() {
  return (
    <Routes>
      {/* ── Public ──────────────────────────────────────────── */}
      <Route path="/login" element={<LoginPage />} />

      {/* ── Protected (wrapped in MainLayout) ───────────────── */}
      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard"    element={<DashboardPage />} />
          <Route path="/vehicles"     element={<VehiclesPage />} />
          <Route path="/drivers"      element={<DriversPage />} />
          <Route path="/trips"        element={<TripsPage />} />
          <Route path="/maintenance"  element={<MaintenancePage />} />
          <Route path="/fuel"         element={<FuelExpensesPage />} />
          <Route path="/analytics"    element={<AnalyticsPage />} />
          <Route path="/settings"     element={<SettingsPage />} />
        </Route>
      </Route>

      {/* ── Catch-all ───────────────────────────────────────── */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default AppRoutes;
