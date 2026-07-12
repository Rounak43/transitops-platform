/**
 * controllers/healthController.js
 *
 * Controller for the /api/health endpoint.
 * Returns a simple JSON payload confirming the server is alive.
 */

'use strict';

/**
 * GET /api/health
 * @returns {Object} 200 JSON with server status, timestamp, and environment
 */
const getHealth = (_req, res) => {
  res.status(200).json({
    success:     true,
    message:     'Server Running',
    environment: process.env.NODE_ENV || 'development',
    timestamp:   new Date().toISOString(),
  });
};

module.exports = { getHealth };
