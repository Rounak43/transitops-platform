/**
 * controllers/maintenanceController.js
 *
 * Responsibility: Handle request processing, parameter parsing, and response mapping for Maintenance.
 *
 * Delegates SQLite queries and updates to maintenanceService.
 */

'use strict';

const maintenanceService = require('../services/maintenanceService');

/**
 * GET /api/maintenance
 * Retrieves all maintenance records.
 */
const getAllMaintenance = async (req, res) => {
  try {
    const logs = await maintenanceService.getAllMaintenance();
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
 * GET /api/maintenance/:id
 * Retrieves a single maintenance record by ID.
 */
const getMaintenanceById = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid record ID format.'
      });
    }

    const log = await maintenanceService.getMaintenanceById(id);
    if (!log) {
      return res.status(404).json({
        success: false,
        message: `Maintenance record with ID ${id} not found.`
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
 * POST /api/maintenance
 * Creates a new maintenance log and flags vehicle status as "In Shop".
 */
const createMaintenance = async (req, res) => {
  try {
    const newLog = await maintenanceService.createMaintenance(req.body);
    res.status(201).json({
      success: true,
      message: 'Maintenance record created successfully.',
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
 * PUT /api/maintenance/:id
 * Updates an existing maintenance record and releases the vehicle if status is "Completed".
 */
const updateMaintenance = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid record ID format.'
      });
    }

    const updatedLog = await maintenanceService.updateMaintenance(id, req.body);
    res.status(200).json({
      success: true,
      message: 'Maintenance record updated successfully.',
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
 * DELETE /api/maintenance/:id
 * Deletes a maintenance record and sets vehicle status back to "Available".
 */
const deleteMaintenance = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid record ID format.'
      });
    }

    await maintenanceService.deleteMaintenance(id);
    res.status(200).json({
      success: true,
      message: `Maintenance record with ID ${id} deleted successfully.`
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Internal Server Error'
    });
  }
};

module.exports = {
  getAllMaintenance,
  getMaintenanceById,
  createMaintenance,
  updateMaintenance,
  deleteMaintenance
};
