/**
 * validators/vehicleValidator.js
 *
 * Responsibility: Input validation for Vehicle request bodies.
 *
 * Ensures data matches SQLite schema requirements and business validation rules.
 */

'use strict';

/**
 * Validates request body for creating a new vehicle.
 */
const validateCreateVehicle = (req, res, next) => {
  const {
    registration_number,
    vehicle_name,
    vehicle_type,
    maximum_load_capacity,
    odometer,
    acquisition_cost,
    status
  } = req.body;

  const errors = [];

  // Required checks
  if (registration_number === undefined || typeof registration_number !== 'string' || registration_number.trim() === '') {
    errors.push({ field: 'registration_number', message: 'Registration number is required and must be a non-empty string.' });
  }

  if (vehicle_name === undefined || typeof vehicle_name !== 'string' || vehicle_name.trim() === '') {
    errors.push({ field: 'vehicle_name', message: 'Vehicle name is required and must be a non-empty string.' });
  }

  if (vehicle_type === undefined || typeof vehicle_type !== 'string' || vehicle_type.trim() === '') {
    errors.push({ field: 'vehicle_type', message: 'Vehicle type is required and must be a non-empty string.' });
  }

  // Business validation: maximum_load_capacity > 0
  if (maximum_load_capacity === undefined || typeof maximum_load_capacity !== 'number' || maximum_load_capacity <= 0) {
    errors.push({ field: 'maximum_load_capacity', message: 'Maximum load capacity is required and must be a number greater than 0.' });
  }

  // Optional numeric checks
  if (odometer !== undefined && (typeof odometer !== 'number' || odometer < 0)) {
    errors.push({ field: 'odometer', message: 'Odometer must be a non-negative number.' });
  }

  if (acquisition_cost !== undefined && (typeof acquisition_cost !== 'number' || acquisition_cost < 0)) {
    errors.push({ field: 'acquisition_cost', message: 'Acquisition cost must be a non-negative number.' });
  }

  // Allowed status values check
  const allowedStatuses = ['Available', 'On Trip', 'In Shop', 'Retired'];
  if (status !== undefined && !allowedStatuses.includes(status)) {
    errors.push({ field: 'status', message: `Status must be one of: ${allowedStatuses.join(', ')}.` });
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, errors });
  }

  next();
};

/**
 * Validates request body for updating an existing vehicle.
 */
const validateUpdateVehicle = (req, res, next) => {
  const {
    registration_number,
    vehicle_name,
    vehicle_type,
    maximum_load_capacity,
    odometer,
    acquisition_cost,
    status
  } = req.body;

  const errors = [];

  // Conditional checks (validated if present in body)
  if (registration_number !== undefined && (typeof registration_number !== 'string' || registration_number.trim() === '')) {
    errors.push({ field: 'registration_number', message: 'Registration number must be a non-empty string.' });
  }

  if (vehicle_name !== undefined && (typeof vehicle_name !== 'string' || vehicle_name.trim() === '')) {
    errors.push({ field: 'vehicle_name', message: 'Vehicle name must be a non-empty string.' });
  }

  if (vehicle_type !== undefined && (typeof vehicle_type !== 'string' || vehicle_type.trim() === '')) {
    errors.push({ field: 'vehicle_type', message: 'Vehicle type must be a non-empty string.' });
  }

  // Business validation: maximum_load_capacity > 0
  if (maximum_load_capacity !== undefined && (typeof maximum_load_capacity !== 'number' || maximum_load_capacity <= 0)) {
    errors.push({ field: 'maximum_load_capacity', message: 'Maximum load capacity must be a number greater than 0.' });
  }

  if (odometer !== undefined && (typeof odometer !== 'number' || odometer < 0)) {
    errors.push({ field: 'odometer', message: 'Odometer must be a non-negative number.' });
  }

  if (acquisition_cost !== undefined && (typeof acquisition_cost !== 'number' || acquisition_cost < 0)) {
    errors.push({ field: 'acquisition_cost', message: 'Acquisition cost must be a non-negative number.' });
  }

  // Allowed status values check
  const allowedStatuses = ['Available', 'On Trip', 'In Shop', 'Retired'];
  if (status !== undefined && !allowedStatuses.includes(status)) {
    errors.push({ field: 'status', message: `Status must be one of: ${allowedStatuses.join(', ')}.` });
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, errors });
  }

  next();
};

module.exports = {
  validateCreateVehicle,
  validateUpdateVehicle
};
