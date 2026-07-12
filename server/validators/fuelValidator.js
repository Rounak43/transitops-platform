/**
 * validators/fuelValidator.js
 *
 * Responsibility: Validate input data for Fuel Log request bodies.
 */

'use strict';

/**
 * Validates request body for creating a new fuel log.
 */
const validateCreateFuelLog = (req, res, next) => {
  const {
    vehicle_id,
    trip_id,
    fuel_date,
    liters,
    cost
  } = req.body;

  const errors = [];

  // Required checks
  if (vehicle_id === undefined || typeof vehicle_id !== 'number') {
    errors.push({ field: 'vehicle_id', message: 'Vehicle ID is required and must be a number.' });
  }

  // trip_id is optional but must be a number if provided
  if (trip_id !== undefined && trip_id !== null && typeof trip_id !== 'number') {
    errors.push({ field: 'trip_id', message: 'Trip ID must be a number if provided.' });
  }

  // fuel_date is required
  if (fuel_date === undefined || typeof fuel_date !== 'string' || fuel_date.trim() === '' || isNaN(Date.parse(fuel_date))) {
    errors.push({ field: 'fuel_date', message: 'Fuel date is required and must be a valid date string (e.g. YYYY-MM-DD).' });
  }

  // liters must be greater than 0
  if (liters === undefined || typeof liters !== 'number' || liters <= 0) {
    errors.push({ field: 'liters', message: 'Liters is required and must be a number greater than 0.' });
  }

  // cost must be greater than 0
  if (cost === undefined || typeof cost !== 'number' || cost <= 0) {
    errors.push({ field: 'cost', message: 'Cost is required and must be a number greater than 0.' });
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, errors });
  }

  next();
};

/**
 * Validates request body for updating an existing fuel log.
 */
const validateUpdateFuelLog = (req, res, next) => {
  const {
    vehicle_id,
    trip_id,
    fuel_date,
    liters,
    cost
  } = req.body;

  const errors = [];

  if (vehicle_id !== undefined && typeof vehicle_id !== 'number') {
    errors.push({ field: 'vehicle_id', message: 'Vehicle ID must be a number.' });
  }

  if (trip_id !== undefined && trip_id !== null && typeof trip_id !== 'number') {
    errors.push({ field: 'trip_id', message: 'Trip ID must be a number.' });
  }

  if (fuel_date !== undefined && (typeof fuel_date !== 'string' || fuel_date.trim() === '' || isNaN(Date.parse(fuel_date)))) {
    errors.push({ field: 'fuel_date', message: 'Fuel date must be a valid date string (e.g. YYYY-MM-DD).' });
  }

  if (liters !== undefined && (typeof liters !== 'number' || liters <= 0)) {
    errors.push({ field: 'liters', message: 'Liters must be a number greater than 0.' });
  }

  if (cost !== undefined && (typeof cost !== 'number' || cost <= 0)) {
    errors.push({ field: 'cost', message: 'Cost must be a number greater than 0.' });
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, errors });
  }

  next();
};

module.exports = {
  validateCreateFuelLog,
  validateUpdateFuelLog
};
