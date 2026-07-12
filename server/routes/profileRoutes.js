/**
 * routes/profileRoutes.js
 *
 * Maps profile URLs to controller actions.
 */

'use strict';

const express = require('express');
const router = express.Router();
const profileCtrl = require('../controllers/profileController');
const { authenticate } = require('../middleware/authMiddleware');

// Profile routes (protected by token check)
router.get('/', authenticate, profileCtrl.getProfile);
router.put('/', authenticate, profileCtrl.updateProfile);

module.exports = router;
