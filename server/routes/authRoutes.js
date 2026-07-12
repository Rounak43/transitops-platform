/**
 * routes/authRoutes.js
 *
 * Authentication endpoints.
 */

'use strict';

const express    = require('express');
const router     = express.Router();
const authCtrl   = require('../controllers/authController');
const { authenticate } = require('../middleware/authMiddleware');

// POST /api/auth/login
router.post('/login', authCtrl.login);

// GET /api/auth/profile  (protected)
router.get('/profile', authenticate, authCtrl.getProfile);

// POST /api/auth/logout
router.post('/logout', authCtrl.logout);

module.exports = router;
