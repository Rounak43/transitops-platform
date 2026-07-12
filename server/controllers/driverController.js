/**
 * controllers/driverController.js
 *
 * Responsibility: Handle request processing, parameter parsing, and response mapping for Drivers.
 *
 * Delegates database queries to driverService.
 */

'use strict';

const driverService = require('../services/driverService');

/**
 * GET /api/drivers
 * Retrieves a list of all drivers.
 */
const getAllDrivers = async (req, res) => {
  try {
    const drivers = await driverService.getAllDrivers();
    res.status(200).json({
      success: true,
      count: drivers.length,
      data: drivers
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Internal Server Error'
    });
  }
};

/**
 * GET /api/drivers/:id
 * Retrieves a single driver by ID.
 */
const getDriverById = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid driver ID format.'
      });
    }

    const driver = await driverService.getDriverById(id);
    if (!driver) {
      return res.status(404).json({
        success: false,
        message: `Driver with ID ${id} not found.`
      });
    }

    res.status(200).json({
      success: true,
      data: driver
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Internal Server Error'
    });
  }
};

/**
 * POST /api/drivers
 * Creates a new driver record.
 */
const createDriver = async (req, res) => {
  try {
    const newDriver = await driverService.createDriver(req.body);
    res.status(201).json({
      success: true,
      message: 'Driver created successfully.',
      data: newDriver
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Internal Server Error'
    });
  }
};

/**
 * PUT /api/drivers/:id
 * Updates an existing driver record.
 */
const updateDriver = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid driver ID format.'
      });
    }

    const updatedDriver = await driverService.updateDriver(id, req.body);
    res.status(200).json({
      success: true,
      message: 'Driver updated successfully.',
      data: updatedDriver
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Internal Server Error'
    });
  }
};

/**
 * DELETE /api/drivers/:id
 * Deletes a driver by ID.
 */
const deleteDriver = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid driver ID format.'
      });
    }

    await driverService.deleteDriver(id);
    res.status(200).json({
      success: true,
      message: `Driver with ID ${id} deleted successfully.`
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Internal Server Error'
    });
  }
};

module.exports = {
  getAllDrivers,
  getDriverById,
  createDriver,
  updateDriver,
  deleteDriver
};
