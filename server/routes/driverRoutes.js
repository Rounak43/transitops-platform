/**
 * routes/driverRoutes.js
 *
 * Responsibility: Map URLs to driver controller actions and register validation middleware.
 */

'use strict';

const express = require('express');
const driverController = require('../controllers/driverController');
const driverValidator = require('../validators/driverValidator');

const router = express.Router();

// GET /api/drivers - Get all drivers
router.get('/', driverController.getAllDrivers);

// GET /api/drivers/:id - Get a driver by ID
router.get('/:id', driverController.getDriverById);

// POST /api/drivers - Create a new driver
router.post('/', driverValidator.validateCreateDriver, driverController.createDriver);

// PUT /api/drivers/:id - Update a driver by ID
router.put('/:id', driverValidator.validateUpdateDriver, driverController.updateDriver);

// DELETE /api/drivers/:id - Delete a driver by ID
router.delete('/:id', driverController.deleteDriver);

module.exports = router;
