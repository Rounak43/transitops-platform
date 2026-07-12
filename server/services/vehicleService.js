/**
 * services/vehicleService.js
 *
 * Responsibility: Execute SQL queries and coordinate business rules for Vehicles.
 *
 * Interacts directly with the SQLite database connection.
 */

'use strict';

const { db } = require('../database/db');

/**
 * Checks if a vehicle registration number is already in use.
 *
 * @param {string} registrationNumber - The registration plate number.
 * @param {number|null} excludeId - Excludes this ID (used during updates).
 * @returns {Promise<boolean>}
 */
const isRegistrationExists = (registrationNumber, excludeId = null) => {
  return new Promise((resolve, reject) => {
    let sql = 'SELECT id FROM Vehicles WHERE registration_number = ?';
    const params = [registrationNumber];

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
 * Retrieves all vehicles from the database.
 *
 * @returns {Promise<Array>}
 */
const getAllVehicles = () => {
  return new Promise((resolve, reject) => {
    const sql = 'SELECT * FROM Vehicles ORDER BY created_at DESC;';
    db.all(sql, [], (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  });
};

/**
 * Retrieves a single vehicle by its ID.
 *
 * @param {number} id - The vehicle ID.
 * @returns {Promise<Object|null>}
 */
const getVehicleById = (id) => {
  return new Promise((resolve, reject) => {
    const sql = 'SELECT * FROM Vehicles WHERE id = ?;';
    db.get(sql, [id], (err, row) => {
      if (err) return reject(err);
      resolve(row || null);
    });
  });
};

/**
 * Creates and inserts a new vehicle record.
 *
 * @param {Object} vehicleData - The vehicle information.
 * @returns {Promise<Object>} The newly created vehicle.
 */
const createVehicle = async (vehicleData) => {
  const {
    registration_number,
    vehicle_name,
    vehicle_type,
    maximum_load_capacity,
    odometer,
    acquisition_cost,
    status
  } = vehicleData;

  // Enforce unique registration number check
  const exists = await isRegistrationExists(registration_number);
  if (exists) {
    const err = new Error(`Registration number '${registration_number}' is already in use.`);
    err.statusCode = 409;
    throw err;
  }

  return new Promise((resolve, reject) => {
    const sql = `
      INSERT INTO Vehicles (
        registration_number,
        vehicle_name,
        vehicle_type,
        maximum_load_capacity,
        odometer,
        acquisition_cost,
        status
      ) VALUES (?, ?, ?, ?, ?, ?, ?);
    `;

    const params = [
      registration_number,
      vehicle_name,
      vehicle_type,
      maximum_load_capacity,
      odometer || 0,
      acquisition_cost || 0,
      status || 'Available'
    ];

    db.run(sql, params, function (err) {
      if (err) return reject(err);

      // Fetch and return the newly inserted vehicle
      getVehicleById(this.lastID)
        .then(resolve)
        .catch(reject);
    });
  });
};

/**
 * Updates an existing vehicle record dynamically.
 *
 * @param {number} id - The vehicle ID.
 * @param {Object} updateData - Fields to update.
 * @returns {Promise<Object>} The updated vehicle.
 */
const updateVehicle = async (id, updateData) => {
  // Verify vehicle exists first
  const existingVehicle = await getVehicleById(id);
  if (!existingVehicle) {
    const err = new Error(`Vehicle with ID ${id} not found.`);
    err.statusCode = 404;
    throw err;
  }

  // If updating registration number, check for duplicates
  if (updateData.registration_number) {
    const exists = await isRegistrationExists(updateData.registration_number, id);
    if (exists) {
      const err = new Error(`Registration number '${updateData.registration_number}' is already in use.`);
      err.statusCode = 409;
      throw err;
    }
  }

  return new Promise((resolve, reject) => {
    const fields = [];
    const params = [];

    // Construct dynamic SQL statement
    Object.keys(updateData).forEach((key) => {
      fields.push(`${key} = ?`);
      params.push(updateData[key]);
    });

    // Explicitly update updated_at timestamp
    fields.push('updated_at = CURRENT_TIMESTAMP');

    // Add ID to params for WHERE clause
    params.push(id);

    const sql = `UPDATE Vehicles SET ${fields.join(', ')} WHERE id = ?;`;

    db.run(sql, params, function (err) {
      if (err) return reject(err);

      // Return the updated vehicle record
      getVehicleById(id)
        .then(resolve)
        .catch(reject);
    });
  });
};

/**
 * Deletes a vehicle by its ID.
 *
 * @param {number} id - The vehicle ID.
 * @returns {Promise<boolean>} Resolves to true if deleted.
 */
const deleteVehicle = async (id) => {
  // Verify vehicle exists first
  const existingVehicle = await getVehicleById(id);
  if (!existingVehicle) {
    const err = new Error(`Vehicle with ID ${id} not found.`);
    err.statusCode = 404;
    throw err;
  }

  return new Promise((resolve, reject) => {
    const sql = 'DELETE FROM Vehicles WHERE id = ?;';
    db.run(sql, [id], function (err) {
      if (err) return reject(err);
      resolve(this.changes > 0);
    });
  });
};

module.exports = {
  getAllVehicles,
  getVehicleById,
  createVehicle,
  updateVehicle,
  deleteVehicle,
  isRegistrationExists
};
