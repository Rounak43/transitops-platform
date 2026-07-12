/**
 * routes/analyticsRoutes.js
 *
 * Maps analytics URLs to controller actions.
 */

'use strict';

const express = require('express');
const router = express.Router();
const analyticsCtrl = require('../controllers/analyticsController');
const { authenticate } = require('../middleware/authMiddleware');

router.get('/', authenticate, analyticsCtrl.getAnalyticsStats);

module.exports = router;
