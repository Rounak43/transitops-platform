/**
 * controllers/fuelController.js
 *
 * Responsibility: Parse requests and map status/payload responses for Fuel Logs.
 *
 * Delegates database query executions to fuelService.
 */

'use strict';

const fuelService = require('../services/fuelService');

/**
 * GET /api/fuel
 * Retrieves a list of all fuel logs.
 */
const getAllFuelLogs = async (req, res) => {
  try {
    const logs = await fuelService.getAllFuelLogs();
    res.status(200).json({
      success: true,
      count: logs.length,
      data: logs
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Internal Server Error'
    });
  }
};

/**
 * GET /api/fuel/:id
 * Retrieves a single fuel log by ID.
 */
const getFuelLogById = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid fuel log ID format.'
      });
    }

    const log = await fuelService.getFuelLogById(id);
    if (!log) {
      return res.status(404).json({
        success: false,
        message: `Fuel log with ID ${id} not found.`
      });
    }

    res.status(200).json({
      success: true,
      data: log
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Internal Server Error'
    });
  }
};

/**
 * POST /api/fuel
 * Creates and stores a new fuel log.
 */
const createFuelLog = async (req, res) => {
  try {
    const newLog = await fuelService.createFuelLog(req.body);
    res.status(201).json({
      success: true,
      message: 'Fuel log created successfully.',
      data: newLog
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Internal Server Error'
    });
  }
};

/**
 * PUT /api/fuel/:id
 * Updates an existing fuel log record.
 */
const updateFuelLog = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid fuel log ID format.'
      });
    }

    const updatedLog = await fuelService.updateFuelLog(id, req.body);
    res.status(200).json({
      success: true,
      message: 'Fuel log updated successfully.',
      data: updatedLog
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Internal Server Error'
    });
  }
};

/**
 * DELETE /api/fuel/:id
 * Deletes a fuel log record by ID.
 */
const deleteFuelLog = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid fuel log ID format.'
      });
    }

    await fuelService.deleteFuelLog(id);
    res.status(200).json({
      success: true,
      message: `Fuel log with ID ${id} deleted successfully.`
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Internal Server Error'
    });
  }
};

module.exports = {
  getAllFuelLogs,
  getFuelLogById,
  createFuelLog,
  updateFuelLog,
  deleteFuelLog
};
