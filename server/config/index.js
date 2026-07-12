/**
 * config/index.js
 *
 * Central configuration object derived from environment variables.
 * Import this wherever you need runtime config instead of calling
 * process.env directly, so defaults are handled in one place.
 */

'use strict';

require('dotenv').config();

const config = {
  port:         parseInt(process.env.PORT, 10) || 5000,
  nodeEnv:      process.env.NODE_ENV || 'development',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  dbPath:       process.env.DB_PATH || './database/transitops.db',
};

module.exports = config;
