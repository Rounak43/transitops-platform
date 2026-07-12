/**
 * routes/vehicleRoutes.js
 *
 * Responsibility: Map URLs to controller actions and wire input validation middleware.
 */

'use strict';

const express = require('express');
const vehicleController = require('../controllers/vehicleController');
const vehicleValidator = require('../validators/vehicleValidator');

const router = express.Router();

// GET /api/vehicles - Get all vehicles
router.get('/', vehicleController.getAllVehicles);

// GET /api/vehicles/:id - Get a single vehicle by ID
router.get('/:id', vehicleController.getVehicleById);

// POST /api/vehicles - Create a new vehicle
router.post('/', vehicleValidator.validateCreateVehicle, vehicleController.createVehicle);

// PUT /api/vehicles/:id - Update a vehicle by ID
router.put('/:id', vehicleValidator.validateUpdateVehicle, vehicleController.updateVehicle);

// DELETE /api/vehicles/:id - Delete a vehicle by ID
router.delete('/:id', vehicleController.deleteVehicle);

module.exports = router;
