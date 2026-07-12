/**
 * services/expenseService.js
 *
 * Responsibility: Execute SQL queries and coordinate business rules for Expenses.
 *
 * Interacts directly with the SQLite database connection.
 */

'use strict';

const { db } = require('../database/db');

/**
 * Helper to fetch a vehicle record for validation.
 */
const getVehicleDetails = (id) => {
  return new Promise((resolve, reject) => {
    db.get('SELECT * FROM Vehicles WHERE id = ?;', [id], (err, row) => {
      if (err) return reject(err);
      resolve(row || null);
    });
  });
};

/**
 * Helper to fetch a trip record for validation.
 */
const getTripDetails = (id) => {
  return new Promise((resolve, reject) => {
    db.get('SELECT * FROM Trips WHERE id = ?;', [id], (err, row) => {
      if (err) return reject(err);
      resolve(row || null);
    });
  });
};

/**
 * Retrieves all expense records.
 *
 * @returns {Promise<Array>}
 */
const getAllExpenses = () => {
  return new Promise((resolve, reject) => {
    const sql = 'SELECT * FROM Expenses ORDER BY expense_date DESC, created_at DESC;';
    db.all(sql, [], (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  });
};

/**
 * Retrieves a single expense record by ID.
 *
 * @param {number} id - The expense record ID.
 * @returns {Promise<Object|null>}
 */
const getExpenseById = (id) => {
  return new Promise((resolve, reject) => {
    const sql = 'SELECT * FROM Expenses WHERE id = ?;';
    db.get(sql, [id], (err, row) => {
      if (err) return reject(err);
      resolve(row || null);
    });
  });
};

/**
 * Creates and stores a new expense record.
 *
 * Checks vehicle existence and optional trip existence.
 *
 * @param {Object} expenseData - The expense details.
 * @returns {Promise<Object>} The newly created expense record.
 */
const createExpense = async (expenseData) => {
  const {
    vehicle_id,
    trip_id,
    expense_type,
    amount,
    expense_date,
    remarks
  } = expenseData;

  // 1. Verify referenced vehicle exists
  const vehicle = await getVehicleDetails(vehicle_id);
  if (!vehicle) {
    const err = new Error(`Vehicle with ID ${vehicle_id} does not exist.`);
    err.statusCode = 404;
    throw err;
  }

  // 2. Verify referenced trip exists if trip_id is provided
  if (trip_id) {
    const trip = await getTripDetails(trip_id);
    if (!trip) {
      const err = new Error(`Trip with ID ${trip_id} does not exist.`);
      err.statusCode = 404;
      throw err;
    }
  }

  return new Promise((resolve, reject) => {
    const sql = `
      INSERT INTO Expenses (
        vehicle_id,
        trip_id,
        expense_type,
        amount,
        expense_date,
        remarks
      ) VALUES (?, ?, ?, ?, ?, ?);
    `;

    const params = [
      vehicle_id,
      trip_id || null,
      expense_type,
      amount,
      expense_date,
      remarks || null
    ];

    db.run(sql, params, function (err) {
      if (err) return reject(err);

      getExpenseById(this.lastID)
        .then(resolve)
        .catch(reject);
    });
  });
};

/**
 * Updates an existing expense record dynamically.
 *
 * @param {number} id - The expense record ID.
 * @param {Object} updateData - Fields to update.
 * @returns {Promise<Object>} The updated expense record.
 */
const updateExpense = async (id, updateData) => {
  const existingExpense = await getExpenseById(id);
  if (!existingExpense) {
    const err = new Error(`Expense with ID ${id} not found.`);
    err.statusCode = 404;
    throw err;
  }

  // Verify vehicle if updated
  if (updateData.vehicle_id) {
    const vehicle = await getVehicleDetails(updateData.vehicle_id);
    if (!vehicle) {
      const err = new Error(`Vehicle with ID ${updateData.vehicle_id} does not exist.`);
      err.statusCode = 404;
      throw err;
    }
  }

  // Verify trip if updated
  if (updateData.trip_id) {
    const trip = await getTripDetails(updateData.trip_id);
    if (!trip) {
      const err = new Error(`Trip with ID ${updateData.trip_id} does not exist.`);
      err.statusCode = 404;
      throw err;
    }
  }

  return new Promise((resolve, reject) => {
    const fields = [];
    const params = [];

    Object.keys(updateData).forEach((key) => {
      fields.push(`${key} = ?`);
      params.push(updateData[key]);
    });

    params.push(id);

    const sql = `UPDATE Expenses SET ${fields.join(', ')} WHERE id = ?;`;

    db.run(sql, params, function (err) {
      if (err) return reject(err);

      getExpenseById(id)
        .then(resolve)
        .catch(reject);
    });
  });
};

/**
 * Deletes an expense record by ID.
 *
 * @param {number} id - The expense record ID.
 * @returns {Promise<boolean>}
 */
const deleteExpense = async (id) => {
  const existingExpense = await getExpenseById(id);
  if (!existingExpense) {
    const err = new Error(`Expense with ID ${id} not found.`);
    err.statusCode = 404;
    throw err;
  }

  return new Promise((resolve, reject) => {
    const sql = 'DELETE FROM Expenses WHERE id = ?;';
    db.run(sql, [id], function (err) {
      if (err) return reject(err);
      resolve(this.changes > 0);
    });
  });
};

module.exports = {
  getAllExpenses,
  getExpenseById,
  createExpense,
  updateExpense,
  deleteExpense
};
