/**
 * server.js
 *
 * Entry point — boots the Express HTTP server.
 * Initialises the database connection, then starts listening.
 */

'use strict';

require('dotenv').config();

const app       = require('./app');
const config    = require('./config');
const { getDb } = require('./database/db');

const { port, nodeEnv } = config;

// Keep a reference to the HTTP server so graceful shutdown handlers can access it
let server;

// Initialise database, then start the HTTP server
async function start() {
  await getDb();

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
function shutdown(signal) {
  console.log(`\n[SERVER] ${signal} received — shutting down gracefully`);
  if (server) {
    server.close(() => {
      console.log('[SERVER] HTTP server closed');
      process.exit(0);
    });
  } else {
    process.exit(0);
  }
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT',  () => shutdown('SIGINT'));
