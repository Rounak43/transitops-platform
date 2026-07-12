/**
 * validators/driverValidator.js
 *
 * Responsibility: Input validation for Driver request bodies.
 *
 * Ensures data matches SQLite schema requirements and business validation rules.
 */

'use strict';

/**
 * Validates request body for creating a new driver.
 */
const validateCreateDriver = (req, res, next) => {
  const {
    name,
    license_number,
    license_category,
    license_expiry_date,
    contact_number,
    safety_score,
    status
  } = req.body;

  const errors = [];

  // Required checks
  if (name === undefined || typeof name !== 'string' || name.trim() === '') {
    errors.push({ field: 'name', message: 'Name is required and must be a non-empty string.' });
  }

  if (license_number === undefined || typeof license_number !== 'string' || license_number.trim() === '') {
    errors.push({ field: 'license_number', message: 'License number is required and must be a non-empty string.' });
  }

  if (license_category === undefined || typeof license_category !== 'string' || license_category.trim() === '') {
    errors.push({ field: 'license_category', message: 'License category is required and must be a non-empty string.' });
  }

  // Enforce contact_number is required
  if (contact_number === undefined || typeof contact_number !== 'string' || contact_number.trim() === '') {
    errors.push({ field: 'contact_number', message: 'Contact number is required and must be a non-empty string.' });
  }

  // Simple date validation for license_expiry_date
  if (license_expiry_date === undefined || typeof license_expiry_date !== 'string' || license_expiry_date.trim() === '' || isNaN(Date.parse(license_expiry_date))) {
    errors.push({ field: 'license_expiry_date', message: 'License expiry date is required and must be a valid date string (e.g. YYYY-MM-DD).' });
  }

  // Safety score: 0 to 100
  if (safety_score !== undefined && (typeof safety_score !== 'number' || safety_score < 0 || safety_score > 100)) {
    errors.push({ field: 'safety_score', message: 'Safety score must be a number between 0 and 100.' });
  }

  // Allowed status values check
  const allowedStatuses = ['Available', 'On Trip', 'Off Duty', 'Suspended'];
  if (status !== undefined && !allowedStatuses.includes(status)) {
    errors.push({ field: 'status', message: `Status must be one of: ${allowedStatuses.join(', ')}.` });
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, errors });
  }

  next();
};

/**
 * Validates request body for updating an existing driver.
 */
const validateUpdateDriver = (req, res, next) => {
  const {
    name,
    license_number,
    license_category,
    license_expiry_date,
    contact_number,
    safety_score,
    status
  } = req.body;

  const errors = [];

  // Conditional checks (validated if present in body)
  if (name !== undefined && (typeof name !== 'string' || name.trim() === '')) {
    errors.push({ field: 'name', message: 'Name must be a non-empty string.' });
  }

  if (license_number !== undefined && (typeof license_number !== 'string' || license_number.trim() === '')) {
    errors.push({ field: 'license_number', message: 'License number must be a non-empty string.' });
  }

  if (license_category !== undefined && (typeof license_category !== 'string' || license_category.trim() === '')) {
    errors.push({ field: 'license_category', message: 'License category must be a non-empty string.' });
  }

  if (contact_number !== undefined && (typeof contact_number !== 'string' || contact_number.trim() === '')) {
    errors.push({ field: 'contact_number', message: 'Contact number must be a non-empty string.' });
  }

  if (license_expiry_date !== undefined && (typeof license_expiry_date !== 'string' || license_expiry_date.trim() === '' || isNaN(Date.parse(license_expiry_date)))) {
    errors.push({ field: 'license_expiry_date', message: 'License expiry date must be a valid date string (e.g. YYYY-MM-DD).' });
  }

  // Safety score: 0 to 100
  if (safety_score !== undefined && (typeof safety_score !== 'number' || safety_score < 0 || safety_score > 100)) {
    errors.push({ field: 'safety_score', message: 'Safety score must be a number between 0 and 100.' });
  }

  // Allowed status values check
  const allowedStatuses = ['Available', 'On Trip', 'Off Duty', 'Suspended'];
  if (status !== undefined && !allowedStatuses.includes(status)) {
    errors.push({ field: 'status', message: `Status must be one of: ${allowedStatuses.join(', ')}.` });
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, errors });
  }

  next();
};

module.exports = {
  validateCreateDriver,
  validateUpdateDriver
};
