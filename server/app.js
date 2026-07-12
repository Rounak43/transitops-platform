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

const express    = require('express');
const cors       = require('cors');
const config     = require('./config');
const { db }     = require('./database/db');

// ─── Route Imports ────────────────────────────────────────────────────────────
const vehicleRoutes      = require('./routes/vehicleRoutes');
const driverRoutes       = require('./routes/driverRoutes');
const tripRoutes         = require('./routes/tripRoutes');
const maintenanceRoutes  = require('./routes/maintenanceRoutes');
const fuelRoutes         = require('./routes/fuelRoutes');
const expenseRoutes      = require('./routes/expenseRoutes');
const dashboardRoutes    = require('./routes/dashboardRoutes');
const healthRoutes       = require('./routes/health');
const authRoutes         = require('./routes/authRoutes');
const userRoutes         = require('./routes/userRoutes');
const profileRoutes      = require('./routes/profileRoutes');
const settingsRoutes     = require('./routes/settingsRoutes');
const analyticsRoutes    = require('./routes/analyticsRoutes');
const profileCtrl        = require('./controllers/profileController');
const { authenticate }   = require('./middleware/authMiddleware');

// ─── App Instance ─────────────────────────────────────────────────────────────
const app = express();

// ─── Global Middleware ────────────────────────────────────────────────────────

// CORS — allow requests from the React dev server (and production origin)
app.use(cors({
  origin:      "http://localhost:5173",
  methods:     ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  credentials: true,
}));

// Parse incoming JSON bodies
app.use(express.json());

// Parse URL-encoded bodies (form submissions)
app.use(express.urlencoded({ extended: true }));

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/api', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/drivers', driverRoutes);
app.use('/api/trips', tripRoutes);
app.use('/api/maintenance', maintenanceRoutes);
app.use('/api/fuel', fuelRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/analytics', analyticsRoutes);
app.put('/api/change-password', authenticate, profileCtrl.changePassword);

// ─── DB Test Endpoint (development only) ─────────────────────────────────────
// GET /api/db-test
// Lists every table in the database together with its row count.
// Also surfaces PRAGMA values to confirm WAL mode and FK enforcement are active.
app.get('/api/db-test', (req, res) => {
  // Step 1 — get all user-created tables (exclude sqlite internals)
  db.all(
    "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name;",
    [],
    (err, tables) => {
      if (err) return res.status(500).json({ success: false, error: err.message });

      // Step 2 — for each table, count its rows
      const countPromises = tables.map(
        (t) =>
          new Promise((resolve, reject) => {
            db.get(`SELECT COUNT(*) AS count FROM "${t.name}";`, [], (e, row) => {
              if (e) return reject(e);
              resolve({ table: t.name, rows: row.count });
            });
          })
      );

      Promise.all(countPromises)
        .then((tableStats) => {
          // Step 3 — check pragmas
          db.get('PRAGMA journal_mode;', [], (e1, jm) => {
            db.get('PRAGMA foreign_keys;', [], (e2, fk) => {
              res.json({
                success:      true,
                database:     process.env.DB_PATH || './database/transitops.db',
                tables:       tableStats,
                totalTables:  tableStats.length,
                pragmas: {
                  journal_mode:  jm  ? jm.journal_mode   : 'unknown',
                  foreign_keys:  fk  ? (fk.foreign_keys === 1 ? 'ON' : 'OFF') : 'unknown',
                },
              });
            });
          });
        })
        .catch((e) => res.status(500).json({ success: false, error: e.message }));
    }
  );
});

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
