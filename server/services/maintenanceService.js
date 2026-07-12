/**
 * services/maintenanceService.js
 *
 * Responsibility: Execute SQL queries and coordinate business rules for Maintenance.
 *
 * Interacts directly with the SQLite database connection.
 */

'use strict';

const { db } = require('../database/db');

/**
 * Helper to fetch a single vehicle for validation.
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
 * Retrieves all maintenance records.
 *
 * @returns {Promise<Array>}
 */
const getAllMaintenance = () => {
  return new Promise((resolve, reject) => {
    const sql = 'SELECT * FROM MaintenanceLogs ORDER BY created_at DESC;';
    db.all(sql, [], (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  });
};

/**
 * Retrieves a single maintenance record by ID.
 *
 * @param {number} id - The record ID.
 * @returns {Promise<Object|null>}
 */
const getMaintenanceById = (id) => {
  return new Promise((resolve, reject) => {
    const sql = 'SELECT * FROM MaintenanceLogs WHERE id = ?;';
    db.get(sql, [id], (err, row) => {
      if (err) return reject(err);
      resolve(row || null);
    });
  });
};

/**
 * Creates a maintenance record and updates vehicle status to "In Shop" if active.
 *
 * @param {Object} maintenanceData - The record data.
 * @returns {Promise<Object>} The newly created maintenance log.
 */
const createMaintenance = async (maintenanceData) => {
  const {
    vehicle_id,
    service_type,
    description,
    cost,
    service_date,
    status
  } = maintenanceData;

  // 1. Verify the vehicle exists first
  const vehicle = await getVehicleDetails(vehicle_id);
  if (!vehicle) {
    const err = new Error(`Vehicle with ID ${vehicle_id} does not exist.`);
    err.statusCode = 404;
    throw err;
  }

  // 2. Perform transaction to insert maintenance and optionally update vehicle status
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      db.run('BEGIN TRANSACTION;');

      const insertSql = `
        INSERT INTO MaintenanceLogs (
          vehicle_id,
          service_type,
          description,
          cost,
          maintenance_status,
          start_date
        ) VALUES (?, ?, ?, ?, ?, ?);
      `;

      const insertParams = [
        vehicle_id,
        service_type,
        description || null,
        cost,
        status || 'Active',
        service_date
      ];

      db.run(insertSql, insertParams, function (err) {
        if (err) {
          db.run('ROLLBACK;');
          return reject(err);
        }

        const logId = this.lastID;

        // If status is "Active", update vehicle status to "In Shop"
        if (status === 'Active') {
          db.run("UPDATE Vehicles SET status = 'In Shop' WHERE id = ?;", [vehicle_id], (err2) => {
            if (err2) {
              db.run('ROLLBACK;');
              return reject(err2);
            }

            db.run('COMMIT;', (commitErr) => {
              if (commitErr) {
                db.run('ROLLBACK;');
                return reject(commitErr);
              }
              getMaintenanceById(logId).then(resolve).catch(reject);
            });
          });
        } else {
          // Status is Completed, keep vehicle as Available
          db.run('COMMIT;', (commitErr) => {
            if (commitErr) {
              db.run('ROLLBACK;');
              return reject(commitErr);
            }
            getMaintenanceById(logId).then(resolve).catch(reject);
          });
        }
      });
    });
  });
};

/**
 * Updates a maintenance record and handles vehicle release if status changes to Completed.
 *
 * @param {number} id - The record ID.
 * @param {Object} updateData - Fields to update.
 * @returns {Promise<Object>} The updated record.
 */
const updateMaintenance = async (id, updateData) => {
  const existingLog = await getMaintenanceById(id);
  if (!existingLog) {
    const err = new Error(`Maintenance record with ID ${id} not found.`);
    err.statusCode = 404;
    throw err;
  }

  // Map input validation parameter 'status' to column name 'maintenance_status'
  const mappedUpdate = { ...updateData };
  if (mappedUpdate.status) {
    mappedUpdate.maintenance_status = mappedUpdate.status;
    delete mappedUpdate.status;
  }
  if (mappedUpdate.service_date) {
    mappedUpdate.start_date = mappedUpdate.service_date;
    delete mappedUpdate.service_date;
  }

  const newStatus = mappedUpdate.maintenance_status;
  const isCompleting = newStatus === 'Completed' && existingLog.maintenance_status !== 'Completed';

  return new Promise((resolve, reject) => {
    db.serialize(() => {
      db.run('BEGIN TRANSACTION;');

      const fields = [];
      const params = [];

      Object.keys(mappedUpdate).forEach((key) => {
        fields.push(`${key} = ?`);
        params.push(mappedUpdate[key]);
      });

      // If completing, also record end_date as today's date YYYY-MM-DD
      if (isCompleting) {
        fields.push("end_date = date('now')");
      }

      fields.push('updated_at = CURRENT_TIMESTAMP');
      params.push(id);

      const sql = `UPDATE MaintenanceLogs SET ${fields.join(', ')} WHERE id = ?;`;

      db.run(sql, params, (err) => {
        if (err) {
          db.run('ROLLBACK;');
          return reject(err);
        }

        // If updated to "Completed", release vehicle status to "Available"
        if (isCompleting) {
          db.run("UPDATE Vehicles SET status = 'Available' WHERE id = ?;", [existingLog.vehicle_id], (err2) => {
            if (err2) {
              db.run('ROLLBACK;');
              return reject(err2);
            }

            db.run('COMMIT;', (commitErr) => {
              if (commitErr) {
                db.run('ROLLBACK;');
                return reject(commitErr);
              }
              getMaintenanceById(id).then(resolve).catch(reject);
            });
          });
        } else {
          db.run('COMMIT;', (commitErr) => {
            if (commitErr) {
              db.run('ROLLBACK;');
              return reject(commitErr);
            }
            getMaintenanceById(id).then(resolve).catch(reject);
          });
        }
      });
    });
  });
};

/**
 * Deletes a maintenance record by ID and frees the vehicle if it was in shop.
 *
 * @param {number} id - The record ID.
 * @returns {Promise<boolean>}
 */
const deleteMaintenance = async (id) => {
  const existingLog = await getMaintenanceById(id);
  if (!existingLog) {
    const err = new Error(`Maintenance record with ID ${id} not found.`);
    err.statusCode = 404;
    throw err;
  }

  return new Promise((resolve, reject) => {
    db.serialize(() => {
      db.run('BEGIN TRANSACTION;');

      db.run('DELETE FROM MaintenanceLogs WHERE id = ?;', [id], (err) => {
        if (err) {
          db.run('ROLLBACK;');
          return reject(err);
        }

        // Release vehicle back to Available
        db.run("UPDATE Vehicles SET status = 'Available' WHERE id = ?;", [existingLog.vehicle_id], (err2) => {
          if (err2) {
            db.run('ROLLBACK;');
            return reject(err2);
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
};

module.exports = {
  getAllMaintenance,
  getMaintenanceById,
  createMaintenance,
  updateMaintenance,
  deleteMaintenance
};
