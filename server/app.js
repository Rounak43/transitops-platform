/**
 * app.js
 *
 * Express application factory.
 * Responsibilities:
 *   - Middleware wiring (CORS, JSON body parsing, etc.)
 *   - Route mounting
 *   - 404 / global error handler
 *
 * server.js is the only file that actually starts the HTTP server.
 * This separation makes the app easier to test.
 */

'use strict';

const express = require('express');
const cors    = require('cors');
const config  = require('./config');

// ─── Route Imports ────────────────────────────────────────────────────────────
// Import route modules here as they are created, e.g.:
// const vehicleRoutes = require('./routes/vehicles');
const healthRoutes  = require('./routes/health');

// ─── App Instance ─────────────────────────────────────────────────────────────
const app = express();

// ─── Global Middleware ────────────────────────────────────────────────────────

// CORS — allow requests from the React dev server (and production origin)
app.use(cors({
  origin:      config.clientOrigin,
  methods:     ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  credentials: true,
}));

// Parse incoming JSON bodies
app.use(express.json());

// Parse URL-encoded bodies (form submissions)
app.use(express.urlencoded({ extended: true }));

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/api', healthRoutes);

// Mount additional route groups here as development progresses, e.g.:
// app.use('/api/vehicles',    vehicleRoutes);
// app.use('/api/drivers',     driverRoutes);
// app.use('/api/trips',       tripRoutes);
// app.use('/api/maintenance', maintenanceRoutes);
// app.use('/api/fuel',        fuelRoutes);
// app.use('/api/analytics',   analyticsRoutes);

// ─── 404 Handler ─────────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// ─── Global Error Handler ─────────────────────────────────────────────────────
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  const status  = err.status || 500;
  const message = err.message || 'Internal Server Error';

  if (config.nodeEnv !== 'production') {
    console.error('[ERROR]', err);
  }

  res.status(status).json({ success: false, message });
});

module.exports = app;
