/**
 * controllers/vehicleController.js
 *
 * Responsibility: Handle request processing, parameter parsing, and response mapping.
 *
 * Delegates all SQL operations and database querying to vehicleService.
 */

'use strict';

const vehicleService = require('../services/vehicleService');

/**
 * GET /api/vehicles
 * Retrieves a list of all vehicles.
 */
const getAllVehicles = async (req, res) => {
  try {
    const vehicles = await vehicleService.getAllVehicles();
    res.status(200).json({
      success: true,
      count: vehicles.length,
      data: vehicles
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Internal Server Error'
    });
  }
};

/**
 * GET /api/vehicles/:id
 * Retrieves a single vehicle by ID.
 */
const getVehicleById = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid vehicle ID format.'
      });
    }

    const vehicle = await vehicleService.getVehicleById(id);
    if (!vehicle) {
      return res.status(404).json({
        success: false,
        message: `Vehicle with ID ${id} not found.`
      });
    }

    res.status(200).json({
      success: true,
      data: vehicle
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Internal Server Error'
    });
  }
};

/**
 * POST /api/vehicles
 * Creates a new vehicle record.
 */
const createVehicle = async (req, res) => {
  try {
    const newVehicle = await vehicleService.createVehicle(req.body);
    res.status(201).json({
      success: true,
      message: 'Vehicle created successfully.',
      data: newVehicle
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Internal Server Error'
    });
  }
};

/**
 * PUT /api/vehicles/:id
 * Updates an existing vehicle record.
 */
const updateVehicle = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid vehicle ID format.'
      });
    }

    const updatedVehicle = await vehicleService.updateVehicle(id, req.body);
    res.status(200).json({
      success: true,
      message: 'Vehicle updated successfully.',
      data: updatedVehicle
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Internal Server Error'
    });
  }
};

/**
 * DELETE /api/vehicles/:id
 * Deletes a vehicle by ID.
 */
const deleteVehicle = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid vehicle ID format.'
      });
    }

    await vehicleService.deleteVehicle(id);
    res.status(200).json({
      success: true,
      message: `Vehicle with ID ${id} deleted successfully.`
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Internal Server Error'
    });
  }
};

module.exports = {
  getAllVehicles,
  getVehicleById,
  createVehicle,
  updateVehicle,
  deleteVehicle
};
