/**
 * controllers/tripController.js
 *
 * Responsibility: Process incoming requests and map response/status payloads for Trips.
 *
 * Delegates business logic and transaction queries to tripService.
 */

'use strict';

const tripService = require('../services/tripService');

/**
 * GET /api/trips
 * Retrieves all trip records.
 */
const getAllTrips = async (req, res) => {
  try {
    const trips = await tripService.getAllTrips();
    res.status(200).json({
      success: true,
      count: trips.length,
      data: trips
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Internal Server Error'
    });
  }
};

/**
 * GET /api/trips/:id
 * Retrieves a single trip record by ID.
 */
const getTripById = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid trip ID format.'
      });
    }

    const trip = await tripService.getTripById(id);
    if (!trip) {
      return res.status(404).json({
        success: false,
        message: `Trip with ID ${id} not found.`
      });
    }

    res.status(200).json({
      success: true,
      data: trip
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Internal Server Error'
    });
  }
};

/**
 * POST /api/trips
 * Creates a new trip and updates vehicle/driver status.
 */
const createTrip = async (req, res) => {
  try {
    const newTrip = await tripService.createTrip(req.body);
    res.status(201).json({
      success: true,
      message: 'Trip created successfully.',
      data: newTrip
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Internal Server Error'
    });
  }
};

/**
 * PUT /api/trips/:id
 * Updates an existing trip record and handles status updates.
 */
const updateTrip = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid trip ID format.'
      });
    }

    const updatedTrip = await tripService.updateTrip(id, req.body);
    res.status(200).json({
      success: true,
      message: 'Trip updated successfully.',
      data: updatedTrip
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Internal Server Error'
    });
  }
};

/**
 * DELETE /api/trips/:id
 * Deletes a trip record and resets vehicle/driver status.
 */
const deleteTrip = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid trip ID format.'
      });
    }

    await tripService.deleteTrip(id);
    res.status(200).json({
      success: true,
      message: `Trip with ID ${id} deleted successfully.`
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Internal Server Error'
    });
  }
};

module.exports = {
  getAllTrips,
  getTripById,
  createTrip,
  updateTrip,
  deleteTrip
};
