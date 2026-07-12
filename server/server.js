/**
 * server.js
 *
 * Entry point — boots the Express HTTP server.
 * Initialises the database schema, then starts listening.
 */

'use strict';

require('dotenv').config();

const app                    = require('./app');
const config                 = require('./config');
const { closeDb }            = require('./database/db');
const { initializeDatabase } = require('./database/schema');

const { port, nodeEnv } = config;

// Keep a module-level reference so graceful shutdown handlers can access it
let server;

// ── Startup ───────────────────────────────────────────────────────────────────
async function start() {
  // Create all tables (CREATE TABLE IF NOT EXISTS — safe to run every boot)
  await initializeDatabase();

  server = app.listen(port, () => {
    console.log('─────────────────────────────────────────');
    console.log('  TransitOps API Server');
    console.log(`  Environment : ${nodeEnv}`);
    console.log(`  Listening   : http://localhost:${port}`);
    console.log(`  Health check: http://localhost:${port}/api/health`);
    console.log('─────────────────────────────────────────');
  });
}

start().catch((err) => {
  console.error('[SERVER] Failed to start:', err);
  process.exit(1);
});

// ── Graceful Shutdown ─────────────────────────────────────────────────────────
async function shutdown(signal) {
  console.log(`\n[SERVER] ${signal} received — shutting down gracefully`);
  try {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
      console.log('[SERVER] HTTP server closed');
    }
    await closeDb();
  } catch (err) {
    console.error('[SERVER] Error during shutdown:', err.message);
  } finally {
    process.exit(0);
  }
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT',  () => shutdown('SIGINT'));
