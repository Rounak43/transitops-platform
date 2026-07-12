/**
 * routes/userRoutes.js
 *
 * User management endpoints — Fleet Manager only.
 */

'use strict';

const express  = require('express');
const router   = express.Router();
const userCtrl = require('../controllers/userController');
const { authenticate, requireRole } = require('../middleware/authMiddleware');

// All user routes require authentication + Fleet Manager role
router.use(authenticate);
router.use(requireRole('Fleet Manager'));

// GET  /api/users/roles  — list all roles (for dropdowns)
router.get('/roles', userCtrl.getRoles);

// GET  /api/users
router.get('/', userCtrl.getAllUsers);

// GET  /api/users/:id
router.get('/:id', userCtrl.getUserById);

// POST /api/users
router.post('/', userCtrl.createUser);

// PUT  /api/users/:id
router.put('/:id', userCtrl.updateUser);

// DELETE /api/users/:id
router.delete('/:id', userCtrl.deleteUser);

// PUT /api/users/:id/reset-password
router.put('/:id/reset-password', userCtrl.resetPassword);

module.exports = router;
