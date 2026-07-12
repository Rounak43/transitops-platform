/**
 * validators/expenseValidator.js
 *
 * Responsibility: Validate input data for Expense request bodies.
 */

'use strict';

/**
 * Validates request body for creating a new expense.
 */
const validateCreateExpense = (req, res, next) => {
  const {
    vehicle_id,
    trip_id,
    expense_type,
    amount,
    expense_date,
    remarks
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

  // expense_type check (Toll, Parking, Repair, Miscellaneous, Fine, Other)
  const allowedTypes = ['Toll', 'Parking', 'Repair', 'Miscellaneous', 'Fine', 'Other'];
  if (expense_type === undefined || !allowedTypes.includes(expense_type)) {
    errors.push({ field: 'expense_type', message: `Expense type is required and must be one of: ${allowedTypes.join(', ')}.` });
  }

  // amount must be greater than 0
  if (amount === undefined || typeof amount !== 'number' || amount <= 0) {
    errors.push({ field: 'amount', message: 'Amount is required and must be a number greater than 0.' });
  }

  // expense_date is required
  if (expense_date === undefined || typeof expense_date !== 'string' || expense_date.trim() === '' || isNaN(Date.parse(expense_date))) {
    errors.push({ field: 'expense_date', message: 'Expense date is required and must be a valid date string (e.g. YYYY-MM-DD).' });
  }

  // optional remarks check
  if (remarks !== undefined && remarks !== null && typeof remarks !== 'string') {
    errors.push({ field: 'remarks', message: 'Remarks must be a string.' });
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, errors });
  }

  next();
};

/**
 * Validates request body for updating an existing expense.
 */
const validateUpdateExpense = (req, res, next) => {
  const {
    vehicle_id,
    trip_id,
    expense_type,
    amount,
    expense_date,
    remarks
  } = req.body;

  const errors = [];

  if (vehicle_id !== undefined && typeof vehicle_id !== 'number') {
    errors.push({ field: 'vehicle_id', message: 'Vehicle ID must be a number.' });
  }

  if (trip_id !== undefined && trip_id !== null && typeof trip_id !== 'number') {
    errors.push({ field: 'trip_id', message: 'Trip ID must be a number.' });
  }

  const allowedTypes = ['Toll', 'Parking', 'Repair', 'Miscellaneous', 'Fine', 'Other'];
  if (expense_type !== undefined && !allowedTypes.includes(expense_type)) {
    errors.push({ field: 'expense_type', message: `Expense type must be one of: ${allowedTypes.join(', ')}.` });
  }

  if (amount !== undefined && (typeof amount !== 'number' || amount <= 0)) {
    errors.push({ field: 'amount', message: 'Amount must be a number greater than 0.' });
  }

  if (expense_date !== undefined && (typeof expense_date !== 'string' || expense_date.trim() === '' || isNaN(Date.parse(expense_date)))) {
    errors.push({ field: 'expense_date', message: 'Expense date must be a valid date string (e.g. YYYY-MM-DD).' });
  }

  if (remarks !== undefined && remarks !== null && typeof remarks !== 'string') {
    errors.push({ field: 'remarks', message: 'Remarks must be a string.' });
  }

  if (errors.length > 0) {
    return res.status(400).json({ success: false, errors });
  }

  next();
};

module.exports = {
  validateCreateExpense,
  validateUpdateExpense
};
