/**
 * routes/settingsRoutes.js
 *
 * Maps settings URLs to controller actions.
 */

'use strict';

const express = require('express');
const router = express.Router();
const settingsCtrl = require('../controllers/settingsController');
const { authenticate } = require('../middleware/authMiddleware');

router.get('/', authenticate, settingsCtrl.getSettings);
router.put('/', authenticate, settingsCtrl.updateSettings);

module.exports = router;
