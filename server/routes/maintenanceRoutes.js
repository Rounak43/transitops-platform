/**
 * routes/maintenanceRoutes.js
 *
 * Responsibility: Map URLs to maintenance controller actions and register validator middleware.
 */

'use strict';

const express = require('express');
const maintenanceController = require('../controllers/maintenanceController');
const maintenanceValidator = require('../validators/maintenanceValidator');

const router = express.Router();

// GET /api/maintenance - List all maintenance records
router.get('/', maintenanceController.getAllMaintenance);

// GET /api/maintenance/:id - Fetch details of a single record
router.get('/:id', maintenanceController.getMaintenanceById);

// POST /api/maintenance - Create record (flags vehicle status to In Shop)
router.post('/', maintenanceValidator.validateCreateMaintenance, maintenanceController.createMaintenance);

// PUT /api/maintenance/:id - Update record (releases vehicle if Completed)
router.put('/:id', maintenanceValidator.validateUpdateMaintenance, maintenanceController.updateMaintenance);

// DELETE /api/maintenance/:id - Delete record (resets vehicle to Available)
router.delete('/:id', maintenanceController.deleteMaintenance);

module.exports = router;
