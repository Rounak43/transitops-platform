/**
 * server.js
 *
 * Entry point — boots the Express HTTP server.
 * This file is intentionally thin: it imports the app, initialises the
 * database connection, then starts listening.
 */

'use strict';

require('dotenv').config();

const app          = require('./app');
const config       = require('./config');
const { getDb }    = require('./database/db');

const { port, nodeEnv } = config;

// Initialise database, then start the HTTP server
async function start() {
  // Verify DB connection before accepting requests
  await getDb();

  const server = app.listen(port, () => {
    console.log('─────────────────────────────────────────');
    console.log(`  TransitOps API Server`);
    console.log(`  Environment : ${nodeEnv}`);
    console.log(`  Listening   : http://localhost:${port}`);
    console.log(`  Health check: http://localhost:${port}/api/health`);
    console.log('─────────────────────────────────────────');
  });

  return server;
}

const serverPromise = start().catch((err) => {
  console.error('[SERVER] Failed to start:', err);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('[SERVER] SIGTERM received — shutting down gracefully');
  server.close(() => {
    console.log('[SERVER] HTTP server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('\n[SERVER] SIGINT received — shutting down gracefully');
  server.close(() => {
    console.log('[SERVER] HTTP server closed');
    process.exit(0);
  });
});
