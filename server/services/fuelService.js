/**
 * services/fuelService.js
 *
 * Responsibility: Execute SQL queries and coordinate business rules for Fuel Logs.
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
 * Helper to get the latest trip for a vehicle.
 * Used as a fallback if trip_id is omitted (since trip_id is NOT NULL in schema).
 */
const getLatestTripForVehicle = (vehicleId) => {
  return new Promise((resolve, reject) => {
    db.get(
      'SELECT id FROM Trips WHERE vehicle_id = ? ORDER BY created_at DESC LIMIT 1;',
      [vehicleId],
      (err, row) => {
        if (err) return reject(err);
        resolve(row || null);
      }
    );
  });
};

/**
 * Retrieves all fuel logs.
 *
 * @returns {Promise<Array>}
 */
const getAllFuelLogs = () => {
  return new Promise((resolve, reject) => {
    const sql = 'SELECT * FROM FuelLogs ORDER BY fuel_date DESC, created_at DESC;';
    db.all(sql, [], (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  });
};

/**
 * Retrieves a single fuel log by ID.
 *
 * @param {number} id - The log ID.
 * @returns {Promise<Object|null>}
 */
const getFuelLogById = (id) => {
  return new Promise((resolve, reject) => {
    const sql = 'SELECT * FROM FuelLogs WHERE id = ?;';
    db.get(sql, [id], (err, row) => {
      if (err) return reject(err);
      resolve(row || null);
    });
  });
};

/**
 * Creates and stores a new fuel log.
 *
 * Checks vehicle existence, trip existence, and resolves optional trip_ids.
 *
 * @param {Object} fuelData - The fuel details.
 * @returns {Promise<Object>} The newly created fuel log.
 */
const createFuelLog = async (fuelData) => {
  const {
    vehicle_id,
    trip_id,
    fuel_date,
    liters,
    cost
  } = fuelData;

  // 1. Verify vehicle exists
  const vehicle = await getVehicleDetails(vehicle_id);
  if (!vehicle) {
    const err = new Error(`Vehicle with ID ${vehicle_id} does not exist.`);
    err.statusCode = 404;
    throw err;
  }

  // 2. Resolve or verify trip_id (schema requires NOT NULL)
  let resolvedTripId = trip_id;
  if (resolvedTripId) {
    const trip = await getTripDetails(resolvedTripId);
    if (!trip) {
      const err = new Error(`Trip with ID ${resolvedTripId} does not exist.`);
      err.statusCode = 404;
      throw err;
    }
  } else {
    // If trip_id is omitted, fallback to the latest trip for this vehicle
    const latestTrip = await getLatestTripForVehicle(vehicle_id);
    if (!latestTrip) {
      const err = new Error(`A valid trip_id is required because no trips exist for vehicle ID ${vehicle_id}.`);
      err.statusCode = 400;
      throw err;
    }
    resolvedTripId = latestTrip.id;
  }

  return new Promise((resolve, reject) => {
    const sql = `
      INSERT INTO FuelLogs (
        trip_id,
        vehicle_id,
        fuel_liters,
        fuel_cost,
        fuel_date
      ) VALUES (?, ?, ?, ?, ?);
    `;

    const params = [
      resolvedTripId,
      vehicle_id,
      liters,
      cost,
      fuel_date
    ];

    db.run(sql, params, function (err) {
      if (err) return reject(err);

      getFuelLogById(this.lastID)
        .then(resolve)
        .catch(reject);
    });
  });
};

/**
 * Updates an existing fuel log dynamically.
 *
 * @param {number} id - The log ID.
 * @param {Object} updateData - Fields to update.
 * @returns {Promise<Object>} The updated fuel log record.
 */
const updateFuelLog = async (id, updateData) => {
  const existingLog = await getFuelLogById(id);
  if (!existingLog) {
    const err = new Error(`Fuel log with ID ${id} not found.`);
    err.statusCode = 404;
    throw err;
  }

  // Map input validation parameter keys to schema column names
  const mappedUpdate = { ...updateData };
  if (mappedUpdate.liters) {
    mappedUpdate.fuel_liters = mappedUpdate.liters;
    delete mappedUpdate.liters;
  }
  if (mappedUpdate.cost) {
    mappedUpdate.fuel_cost = mappedUpdate.cost;
    delete mappedUpdate.cost;
  }

  // Verify vehicle if updated
  if (mappedUpdate.vehicle_id) {
    const vehicle = await getVehicleDetails(mappedUpdate.vehicle_id);
    if (!vehicle) {
      const err = new Error(`Vehicle with ID ${mappedUpdate.vehicle_id} does not exist.`);
      err.statusCode = 404;
      throw err;
    }
  }

  // Verify trip if updated
  if (mappedUpdate.trip_id) {
    const trip = await getTripDetails(mappedUpdate.trip_id);
    if (!trip) {
      const err = new Error(`Trip with ID ${mappedUpdate.trip_id} does not exist.`);
      err.statusCode = 404;
      throw err;
    }
  }

  return new Promise((resolve, reject) => {
    const fields = [];
    const params = [];

    Object.keys(mappedUpdate).forEach((key) => {
      fields.push(`${key} = ?`);
      params.push(mappedUpdate[key]);
    });

    params.push(id);

    const sql = `UPDATE FuelLogs SET ${fields.join(', ')} WHERE id = ?;`;

    db.run(sql, params, function (err) {
      if (err) return reject(err);

      getFuelLogById(id)
        .then(resolve)
        .catch(reject);
    });
  });
};

/**
 * Deletes a fuel log by ID.
 *
 * @param {number} id - The log ID.
 * @returns {Promise<boolean>}
 */
const deleteFuelLog = async (id) => {
  const existingLog = await getFuelLogById(id);
  if (!existingLog) {
    const err = new Error(`Fuel log with ID ${id} not found.`);
    err.statusCode = 404;
    throw err;
  }

  return new Promise((resolve, reject) => {
    const sql = 'DELETE FROM FuelLogs WHERE id = ?;';
    db.run(sql, [id], function (err) {
      if (err) return reject(err);
      resolve(this.changes > 0);
    });
  });
};

module.exports = {
  getAllFuelLogs,
  getFuelLogById,
  createFuelLog,
  updateFuelLog,
  deleteFuelLog
};
