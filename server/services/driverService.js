/**
 * services/driverService.js
 *
 * Responsibility: Execute SQL queries and coordinate business rules for Drivers.
 *
 * Interacts directly with the SQLite database connection.
 */

'use strict';

const { db } = require('../database/db');

/**
 * Checks if a driver license number is already in use.
 *
 * @param {string} licenseNumber - The driver license number.
 * @param {number|null} excludeId - Excludes this ID (used during updates).
 * @returns {Promise<boolean>}
 */
const isLicenseExists = (licenseNumber, excludeId = null) => {
  return new Promise((resolve, reject) => {
    let sql = 'SELECT id FROM Drivers WHERE license_number = ?';
    const params = [licenseNumber];

    if (excludeId) {
      sql += ' AND id != ?';
      params.push(excludeId);
    }

    db.get(sql, params, (err, row) => {
      if (err) return reject(err);
      resolve(!!row);
    });
  });
};

/**
 * Retrieves all drivers from the database.
 *
 * @returns {Promise<Array>}
 */
const getAllDrivers = () => {
  return new Promise((resolve, reject) => {
    const sql = 'SELECT * FROM Drivers ORDER BY created_at DESC;';
    db.all(sql, [], (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  });
};

/**
 * Retrieves a single driver by ID.
 *
 * @param {number} id - The driver ID.
 * @returns {Promise<Object|null>}
 */
const getDriverById = (id) => {
  return new Promise((resolve, reject) => {
    const sql = 'SELECT * FROM Drivers WHERE id = ?;';
    db.get(sql, [id], (err, row) => {
      if (err) return reject(err);
      resolve(row || null);
    });
  });
};

/**
 * Creates and inserts a new driver record.
 *
 * @param {Object} driverData - The driver details.
 * @returns {Promise<Object>} The newly created driver.
 */
const createDriver = async (driverData) => {
  const {
    name,
    license_number,
    license_category,
    license_expiry_date,
    contact_number,
    safety_score,
    status
  } = driverData;

  // Enforce unique license number check
  const exists = await isLicenseExists(license_number);
  if (exists) {
    const err = new Error(`License number '${license_number}' is already in use.`);
    err.statusCode = 409;
    throw err;
  }

  return new Promise((resolve, reject) => {
    const sql = `
      INSERT INTO Drivers (
        name,
        license_number,
        license_category,
        license_expiry_date,
        contact_number,
        safety_score,
        status
      ) VALUES (?, ?, ?, ?, ?, ?, ?);
    `;

    const params = [
      name,
      license_number,
      license_category,
      license_expiry_date,
      contact_number,
      safety_score !== undefined ? safety_score : 100.0,
      status || 'Available'
    ];

    db.run(sql, params, function (err) {
      if (err) return reject(err);

      getDriverById(this.lastID)
        .then(resolve)
        .catch(reject);
    });
  });
};

/**
 * Updates an existing driver record dynamically.
 *
 * @param {number} id - The driver ID.
 * @param {Object} updateData - Fields to update.
 * @returns {Promise<Object>} The updated driver record.
 */
const updateDriver = async (id, updateData) => {
  // Verify driver exists
  const existingDriver = await getDriverById(id);
  if (!existingDriver) {
    const err = new Error(`Driver with ID ${id} not found.`);
    err.statusCode = 404;
    throw err;
  }

  // If updating license number, check for duplicates
  if (updateData.license_number) {
    const exists = await isLicenseExists(updateData.license_number, id);
    if (exists) {
      const err = new Error(`License number '${updateData.license_number}' is already in use.`);
      err.statusCode = 409;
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

    // Explicitly update updated_at timestamp
    fields.push('updated_at = CURRENT_TIMESTAMP');
    params.push(id);

    const sql = `UPDATE Drivers SET ${fields.join(', ')} WHERE id = ?;`;

    db.run(sql, params, function (err) {
      if (err) return reject(err);

      getDriverById(id)
        .then(resolve)
        .catch(reject);
    });
  });
};

/**
 * Deletes a driver by ID.
 *
 * @param {number} id - The driver ID.
 * @returns {Promise<boolean>}
 */
const deleteDriver = async (id) => {
  const existingDriver = await getDriverById(id);
  if (!existingDriver) {
    const err = new Error(`Driver with ID ${id} not found.`);
    err.statusCode = 404;
    throw err;
  }

  return new Promise((resolve, reject) => {
    const sql = 'DELETE FROM Drivers WHERE id = ?;';
    db.run(sql, [id], function (err) {
      if (err) return reject(err);
      resolve(this.changes > 0);
    });
  });
};

module.exports = {
  getAllDrivers,
  getDriverById,
  createDriver,
  updateDriver,
  deleteDriver,
  isLicenseExists
};
