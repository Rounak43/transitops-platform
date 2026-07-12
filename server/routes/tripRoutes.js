/**
 * routes/tripRoutes.js
 *
 * Responsibility: Map URLs to trip controller actions and wire validator middleware.
 */

'use strict';

const express = require('express');
const tripController = require('../controllers/tripController');
const tripValidator = require('../validators/tripValidator');

const router = express.Router();

// GET /api/trips - List all trips
router.get('/', tripController.getAllTrips);

// GET /api/trips/:id - Get trip details by ID
router.get('/:id', tripController.getTripById);

// POST /api/trips - Create new trip (checks driver, vehicle availability, capacity, expiry)
router.post('/', tripValidator.validateCreateTrip, tripController.createTrip);

// PUT /api/trips/:id - Update trip (frees vehicle/driver if Completed)
router.put('/:id', tripValidator.validateUpdateTrip, tripController.updateTrip);

// DELETE /api/trips/:id - Delete trip (releases vehicle/driver to Available)
router.delete('/:id', tripController.deleteTrip);

module.exports = router;
