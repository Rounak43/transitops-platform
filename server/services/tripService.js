/**
 * services/tripService.js
 *
 * Responsibility: Execute SQL queries and coordinate business rules for Trips.
 *
 * Handles relational checks and coordinates multi-table transactional state updates.
 */

'use strict';

const { db } = require('../database/db');

/**
 * Helper to fetch a single vehicle details for business validation.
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
 * Helper to fetch a single driver details for business validation.
 */
const getDriverDetails = (id) => {
  return new Promise((resolve, reject) => {
    db.get('SELECT * FROM Drivers WHERE id = ?;', [id], (err, row) => {
      if (err) return reject(err);
      resolve(row || null);
    });
  });
};

/**
 * Retrieves all trips from the database.
 *
 * @returns {Promise<Array>}
 */
const getAllTrips = () => {
  return new Promise((resolve, reject) => {
    const sql = 'SELECT * FROM Trips ORDER BY created_at DESC;';
    db.all(sql, [], (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  });
};

/**
 * Retrieves a single trip by ID.
 *
 * @param {number} id - The trip ID.
 * @returns {Promise<Object|null>}
 */
const getTripById = (id) => {
  return new Promise((resolve, reject) => {
    const sql = 'SELECT * FROM Trips WHERE id = ?;';
    db.get(sql, [id], (err, row) => {
      if (err) return reject(err);
      resolve(row || null);
    });
  });
};

/**
 * Creates a new trip and updates driver & vehicle statuses transactionally.
 *
 * @param {Object} tripData - Details of the trip.
 * @returns {Promise<Object>} The newly created trip record.
 */
const createTrip = async (tripData) => {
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
  } = tripData;

  // 1. Verify vehicle exists and is Available
  const vehicle = await getVehicleDetails(vehicle_id);
  if (!vehicle) {
    const err = new Error(`Vehicle with ID ${vehicle_id} does not exist.`);
    err.statusCode = 404;
    throw err;
  }
  if (vehicle.status !== 'Available') {
    const err = new Error(`Vehicle is not Available (current status: ${vehicle.status}).`);
    err.statusCode = 400;
    throw err;
  }

  // 2. Verify driver exists, is Available, and license is not expired
  const driver = await getDriverDetails(driver_id);
  if (!driver) {
    const err = new Error(`Driver with ID ${driver_id} does not exist.`);
    err.statusCode = 404;
    throw err;
  }
  if (driver.status !== 'Available') {
    const err = new Error(`Driver is not Available (current status: ${driver.status}).`);
    err.statusCode = 400;
    throw err;
  }

  // Check driver license expiry date is greater than today's date
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const expiry = new Date(driver.license_expiry_date);
  if (expiry <= today) {
    const err = new Error(`Driver license is expired (Expiry date: ${driver.license_expiry_date}).`);
    err.statusCode = 400;
    throw err;
  }

  // 3. Verify cargo_weight does not exceed vehicle capacity
  if (cargo_weight > vehicle.maximum_load_capacity) {
    const err = new Error(`Cargo weight (${cargo_weight} tonnes) exceeds vehicle maximum capacity (${vehicle.maximum_load_capacity} tonnes).`);
    err.statusCode = 400;
    throw err;
  }

  // 4. Perform database insertion and status updates inside a transaction
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      db.run('BEGIN TRANSACTION;');

      const insertSql = `
        INSERT INTO Trips (
          vehicle_id,
          driver_id,
          source,
          destination,
          cargo_weight,
          planned_distance,
          trip_status,
          dispatch_time,
          completion_time
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);
      `;

      const insertParams = [
        vehicle_id,
        driver_id,
        source,
        destination,
        cargo_weight,
        planned_distance,
        trip_status || 'Draft',
        dispatch_time || null,
        completion_time || null
      ];

      db.run(insertSql, insertParams, function (err) {
        if (err) {
          db.run('ROLLBACK;');
          return reject(err);
        }

        const tripId = this.lastID;

        // Update vehicle status to "On Trip"
        db.run("UPDATE Vehicles SET status = 'On Trip' WHERE id = ?;", [vehicle_id], (err2) => {
          if (err2) {
            db.run('ROLLBACK;');
            return reject(err2);
          }

          // Update driver status to "On Trip"
          db.run("UPDATE Drivers SET status = 'On Trip' WHERE id = ?;", [driver_id], (err3) => {
            if (err3) {
              db.run('ROLLBACK;');
              return reject(err3);
            }

            db.run('COMMIT;', (commitErr) => {
              if (commitErr) {
                db.run('ROLLBACK;');
                return reject(commitErr);
              }

              // Retrieve and return the created trip record
              getTripById(tripId)
                .then(resolve)
                .catch(reject);
            });
          });
        });
      });
    });
  });
};

/**
 * Updates an existing trip record dynamically and frees drivers/vehicles upon completion/cancellation.
 *
 * @param {number} id - The trip ID.
 * @param {Object} updateData - Fields to update.
 * @returns {Promise<Object>} The updated trip record.
 */
const updateTrip = async (id, updateData) => {
  const existingTrip = await getTripById(id);
  if (!existingTrip) {
    const err = new Error(`Trip with ID ${id} not found.`);
    err.statusCode = 404;
    throw err;
  }

  // If status is being updated to Completed or Cancelled, release driver & vehicle
  const targetStatus = updateData.trip_status;
  const isCompletingOrCancelling = targetStatus === 'Completed' || targetStatus === 'Cancelled';

  return new Promise((resolve, reject) => {
    db.serialize(() => {
      db.run('BEGIN TRANSACTION;');

      const fields = [];
      const params = [];

      Object.keys(updateData).forEach((key) => {
        fields.push(`${key} = ?`);
        params.push(updateData[key]);
      });

      // Set updated_at timestamp explicitly
      fields.push('updated_at = CURRENT_TIMESTAMP');
      params.push(id);

      const sql = `UPDATE Trips SET ${fields.join(', ')} WHERE id = ?;`;

      db.run(sql, params, (err) => {
        if (err) {
          db.run('ROLLBACK;');
          return reject(err);
        }

        if (isCompletingOrCancelling) {
          // Release vehicle status to Available
          db.run("UPDATE Vehicles SET status = 'Available' WHERE id = ?;", [existingTrip.vehicle_id], (err2) => {
            if (err2) {
              db.run('ROLLBACK;');
              return reject(err2);
            }

            // Release driver status to Available
            db.run("UPDATE Drivers SET status = 'Available' WHERE id = ?;", [existingTrip.driver_id], (err3) => {
              if (err3) {
                db.run('ROLLBACK;');
                return reject(err3);
              }

              db.run('COMMIT;', (commitErr) => {
                if (commitErr) {
                  db.run('ROLLBACK;');
                  return reject(commitErr);
                }
                getTripById(id).then(resolve).catch(reject);
              });
            });
          });
        } else {
          // Normal update without state transitions
          db.run('COMMIT;', (commitErr) => {
            if (commitErr) {
              db.run('ROLLBACK;');
              return reject(commitErr);
            }
            getTripById(id).then(resolve).catch(reject);
          });
        }
      });
    });
  });
};

/**
 * Deletes a trip record by ID.
 * If trip is deleted, releases its vehicle and driver back to Available.
 *
 * @param {number} id - The trip ID.
 * @returns {Promise<boolean>}
 */
const deleteTrip = async (id) => {
  const existingTrip = await getTripById(id);
  if (!existingTrip) {
    const err = new Error(`Trip with ID ${id} not found.`);
    err.statusCode = 404;
    throw err;
  }

  return new Promise((resolve, reject) => {
    db.serialize(() => {
      db.run('BEGIN TRANSACTION;');

      db.run('DELETE FROM Trips WHERE id = ?;', [id], function (err) {
        if (err) {
          db.run('ROLLBACK;');
          return reject(err);
        }

        // Release vehicle and driver back to Available
        db.run("UPDATE Vehicles SET status = 'Available' WHERE id = ?;", [existingTrip.vehicle_id], (err2) => {
          if (err2) {
            db.run('ROLLBACK;');
            return reject(err2);
          }

          db.run("UPDATE Drivers SET status = 'Available' WHERE id = ?;", [existingTrip.driver_id], (err3) => {
            if (err3) {
              db.run('ROLLBACK;');
              return reject(err3);
            }

            db.run('COMMIT;', (commitErr) => {
              if (commitErr) {
                db.run('ROLLBACK;');
                return reject(commitErr);
              }
              resolve(true);
            });
          });
        });
      });
    });
  });
};

module.exports = {
  getAllTrips,
  getTripById,
  createTrip,
  updateTrip,
  deleteTrip
};
