/**
 * routes/fuelRoutes.js
 *
 * Responsibility: Map URLs to fuel controller actions and wire validator middleware.
 */

'use strict';

const express = require('express');
const fuelController = require('../controllers/fuelController');
const fuelValidator = require('../validators/fuelValidator');

const router = express.Router();

// GET /api/fuel - List all fuel logs
router.get('/', fuelController.getAllFuelLogs);

// GET /api/fuel/:id - Get detail of a specific fuel log
router.get('/:id', fuelController.getFuelLogById);

// POST /api/fuel - Log fuel fill-up (optional trip_id fallback resolves dynamically)
router.post('/', fuelValidator.validateCreateFuelLog, fuelController.createFuelLog);

// PUT /api/fuel/:id - Update fuel log record
router.put('/:id', fuelValidator.validateUpdateFuelLog, fuelController.updateFuelLog);

// DELETE /api/fuel/:id - Remove fuel log record
router.delete('/:id', fuelController.deleteFuelLog);

module.exports = router;
