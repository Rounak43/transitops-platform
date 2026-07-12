/**
 * routes/dashboardRoutes.js
 *
 * Responsibility: Map URL endpoints to dashboard controller actions.
 */

'use strict';

const express = require('express');
const dashboardController = require('../controllers/dashboardController');

const router = express.Router();

// GET /api/dashboard - Fetch dashboard aggregated statistics
router.get('/', dashboardController.getDashboardStats);

module.exports = router;
