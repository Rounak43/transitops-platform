/**
 * validators/maintenanceValidator.js
 *
 * Responsibility: Validate input data for Maintenance request bodies.
 */

'use strict';

/**
 * Validates request body for creating a new maintenance record.
 */
const validateCreateMaintenance = (req, res, next) => {
  const {
    vehicle_id,
    service_type,
    cost,
    service_date,
    status
  } = req.body;

  const errors = [];

  // Required checks
  if (vehicle_id === undefined || typeof vehicle_id !== 'number') {
    errors.push({ field: 'vehicle_id', message: 'Vehicle ID is required and must be a number.' });
  }

  if (service_type === undefined || typeof service_type !== 'string' || service_type.trim() === '') {
    errors.push({ field: 'service_type', message: 'Service type is required and must be a non-empty string.' });
  }

  // Cost must be a number and greater than 0
  if (cost === undefined || typeof cost !== 'number' || cost <= 0) {
    errors.push({ field: 'cost', message: 'Cost is required and must be a number greater than 0.' });
  }

  // Validates service_date (start_date in DB)
  if (service_date === undefined || typeof service_date !== 'string' || service_date.trim() === '' || isNaN(Date.parse(service_date))) {
    errors.push({ field: 'service_date', message: 'Service date is required and must be a valid date string (e.g. YYYY-MM-DD).' });
  }

  // Status check (Active or Completed)
  const allowedStatuses = ['Active', 'Completed'];
  if (status === undefined || !allowedStatuses.includes(status)) {
    errors.push({ field: 'status', message: `Status is required and must be one of: ${allowedStatuses.join(', ')}.` });
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, errors });
  }

  next();
};

/**
 * Validates request body for updating a maintenance record.
 */
const validateUpdateMaintenance = (req, res, next) => {
  const {
    vehicle_id,
    service_type,
    cost,
    service_date,
    status
  } = req.body;

  const errors = [];

  if (vehicle_id !== undefined && typeof vehicle_id !== 'number') {
    errors.push({ field: 'vehicle_id', message: 'Vehicle ID must be a number.' });
  }

  if (service_type !== undefined && (typeof service_type !== 'string' || service_type.trim() === '')) {
    errors.push({ field: 'service_type', message: 'Service type must be a non-empty string.' });
  }

  if (cost !== undefined && (typeof cost !== 'number' || cost <= 0)) {
    errors.push({ field: 'cost', message: 'Cost must be a number greater than 0.' });
  }

  if (service_date !== undefined && (typeof service_date !== 'string' || service_date.trim() === '' || isNaN(Date.parse(service_date)))) {
    errors.push({ field: 'service_date', message: 'Service date must be a valid date string (e.g. YYYY-MM-DD).' });
  }

  const allowedStatuses = ['Active', 'Completed'];
  if (status !== undefined && !allowedStatuses.includes(status)) {
    errors.push({ field: 'status', message: `Status must be one of: ${allowedStatuses.join(', ')}.` });
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, errors });
  }

  next();
};

module.exports = {
  validateCreateMaintenance,
  validateUpdateMaintenance
};
