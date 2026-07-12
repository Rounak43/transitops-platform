/**
 * validators/tripValidator.js
 *
 * Responsibility: Validate input data for Trip request bodies.
 */

'use strict';

/**
 * Validates request body for creating a new trip.
 */
const validateCreateTrip = (req, res, next) => {
  const {
    vehicle_id,
    driver_id,
    source,
    destination,
    cargo_weight,
    planned_distance,
    trip_status,
    dispatch_time,
    completion_time
  } = req.body;

  const errors = [];

  // Required checks
  if (vehicle_id === undefined || typeof vehicle_id !== 'number') {
    errors.push({ field: 'vehicle_id', message: 'Vehicle ID is required and must be a number.' });
  }

  if (driver_id === undefined || typeof driver_id !== 'number') {
    errors.push({ field: 'driver_id', message: 'Driver ID is required and must be a number.' });
  }

  if (source === undefined || typeof source !== 'string' || source.trim() === '') {
    errors.push({ field: 'source', message: 'Source location is required and must be a non-empty string.' });
  }

  if (destination === undefined || typeof destination !== 'string' || destination.trim() === '') {
    errors.push({ field: 'destination', message: 'Destination is required and must be a non-empty string.' });
  }

  if (cargo_weight === undefined || typeof cargo_weight !== 'number' || cargo_weight < 0) {
    errors.push({ field: 'cargo_weight', message: 'Cargo weight is required and must be a non-negative number.' });
  }

  if (planned_distance === undefined || typeof planned_distance !== 'number' || planned_distance < 0) {
    errors.push({ field: 'planned_distance', message: 'Planned distance is required and must be a non-negative number.' });
  }

  // Allowed status check
  const allowedStatuses = ['Draft', 'Dispatched', 'Completed', 'Cancelled'];
  if (trip_status !== undefined && !allowedStatuses.includes(trip_status)) {
    errors.push({ field: 'trip_status', message: `Trip status must be one of: ${allowedStatuses.join(', ')}.` });
  }

  if (dispatch_time !== undefined && dispatch_time !== null && isNaN(Date.parse(dispatch_time))) {
    errors.push({ field: 'dispatch_time', message: 'Dispatch time must be a valid date string.' });
  }

  if (completion_time !== undefined && completion_time !== null && isNaN(Date.parse(completion_time))) {
    errors.push({ field: 'completion_time', message: 'Completion time must be a valid date string.' });
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, errors });
  }

  next();
};

/**
 * Validates request body for updating a trip.
 */
const validateUpdateTrip = (req, res, next) => {
  const {
    vehicle_id,
    driver_id,
    source,
    destination,
    cargo_weight,
    planned_distance,
    trip_status,
    dispatch_time,
    completion_time
  } = req.body;

  const errors = [];

  if (vehicle_id !== undefined && typeof vehicle_id !== 'number') {
    errors.push({ field: 'vehicle_id', message: 'Vehicle ID must be a number.' });
  }

  if (driver_id !== undefined && typeof driver_id !== 'number') {
    errors.push({ field: 'driver_id', message: 'Driver ID must be a number.' });
  }

  if (source !== undefined && (typeof source !== 'string' || source.trim() === '')) {
    errors.push({ field: 'source', message: 'Source must be a non-empty string.' });
  }

  if (destination !== undefined && (typeof destination !== 'string' || destination.trim() === '')) {
    errors.push({ field: 'destination', message: 'Destination must be a non-empty string.' });
  }

  if (cargo_weight !== undefined && (typeof cargo_weight !== 'number' || cargo_weight < 0)) {
    errors.push({ field: 'cargo_weight', message: 'Cargo weight must be a non-negative number.' });
  }

  if (planned_distance !== undefined && (typeof planned_distance !== 'number' || planned_distance < 0)) {
    errors.push({ field: 'planned_distance', message: 'Planned distance must be a non-negative number.' });
  }

  const allowedStatuses = ['Draft', 'Dispatched', 'Completed', 'Cancelled'];
  if (trip_status !== undefined && !allowedStatuses.includes(trip_status)) {
    errors.push({ field: 'trip_status', message: `Trip status must be one of: ${allowedStatuses.join(', ')}.` });
  }

  if (dispatch_time !== undefined && dispatch_time !== null && isNaN(Date.parse(dispatch_time))) {
    errors.push({ field: 'dispatch_time', message: 'Dispatch time must be a valid date string.' });
  }

  if (completion_time !== undefined && completion_time !== null && isNaN(Date.parse(completion_time))) {
    errors.push({ field: 'completion_time', message: 'Completion time must be a valid date string.' });
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, errors });
  }

  next();
};

module.exports = {
  validateCreateTrip,
  validateUpdateTrip
};
