/**
 * App.jsx
 *
 * Root component — wires React Router routes together.
 * All application-level providers (Context, Theme, Auth, etc.)
 * should be added here as the project grows.
 */

import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import AppRoutes from './routes/AppRoutes.jsx';

function App() {
  return <AppRoutes />;
}

export default App;
