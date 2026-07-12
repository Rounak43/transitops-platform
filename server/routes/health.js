/**
 * routes/health.js
 *
 * Health-check route — used by load balancers, CI pipelines, and developers
 * to confirm the API server is running.
 *
 * GET /api/health → { status: 'ok', message: 'Server Running', ... }
 */

'use strict';

const express         = require('express');
const healthController = require('../controllers/healthController');

const router = express.Router();

router.get('/health', healthController.getHealth);

module.exports = router;
