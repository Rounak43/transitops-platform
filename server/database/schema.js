/**
 * database/schema.js
 *
 * Responsibility: Define and create all TransitOps database tables and indexes.
 *
 * - Uses CREATE TABLE IF NOT EXISTS so it is safe to run on every startup.
 * - Applies PRIMARY KEY, FOREIGN KEY, UNIQUE, NOT NULL constraints.
 * - Enforces status values using CHECK constraints to match TransitOps requirements:
 *     - Vehicles: 'Available', 'On Trip', 'In Shop', 'Retired'
 *     - Drivers: 'Available', 'On Trip', 'Off Duty', 'Suspended'
 *     - Trips: 'Draft', 'Dispatched', 'Completed', 'Cancelled'
 *     - MaintenanceLogs: 'Active', 'Completed'
 * - Incorporates created_at and updated_at timestamps with DEFAULT CURRENT_TIMESTAMP.
 * - Enforces default values (Available status, Draft status, 100 Safety Score).
 * - Creates performance indexes on unique constraints, foreign keys, and search columns.
 * - Contains documentation comments explaining tables, foreign keys, and CHECK constraints.
 *
 * DO NOT put connection logic, seed data, or business logic here.
 */

'use strict';

const { db } = require('./db');

// ── Table Definitions ─────────────────────────────────────────────────────────

// 1. Roles Table
// Exists to define application roles for access control and system authorization.
const CREATE_ROLES = `
  CREATE TABLE IF NOT EXISTS Roles (
    id         INTEGER  PRIMARY KEY AUTOINCREMENT,
    name       TEXT     NOT NULL UNIQUE,                     -- Role name (e.g. 'Fleet Manager')
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`;

// 2. Users Table
// Exists to manage system users who log into and interact with TransitOps.
// FK constraint on role_id ensures every user has a valid authorization role.
const CREATE_USERS = `
  CREATE TABLE IF NOT EXISTS Users (
    id         INTEGER  PRIMARY KEY AUTOINCREMENT,
    name       TEXT     NOT NULL,
    email      TEXT     NOT NULL UNIQUE,                     -- Login identifier (must be unique)
    password   TEXT     NOT NULL,                            -- Secure bcrypt password hash
    role_id    INTEGER  NOT NULL,                            -- Links user to their authorization role
    status     TEXT     NOT NULL DEFAULT 'Active',
    last_login DATETIME,
    settings   TEXT,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (role_id) REFERENCES Roles (id) ON DELETE RESTRICT
  );
`;

// 3. Vehicles Table
// Exists to catalog and track the physical fleet vehicles of TransitOps.
// CHECK constraint on status guarantees only valid vehicle operational states.
const CREATE_VEHICLES = `
  CREATE TABLE IF NOT EXISTS Vehicles (
    id                    INTEGER  PRIMARY KEY AUTOINCREMENT,
    registration_number   TEXT     NOT NULL UNIQUE,          -- Vehicle plate number (must be unique)
    vehicle_name          TEXT     NOT NULL,                  -- Make/Model label
    vehicle_type          TEXT     NOT NULL,                  -- e.g. 'truck', 'van', 'bus'
    maximum_load_capacity REAL     NOT NULL DEFAULT 0,        -- Capacity in tonnes (positive numeric value)
    odometer              REAL     NOT NULL DEFAULT 0,        -- Total kilometers driven
    acquisition_cost      REAL     NOT NULL DEFAULT 0,        -- Cost of acquisition
    status                TEXT     NOT NULL DEFAULT 'Available'
                            CHECK (status IN ('Available', 'On Trip', 'In Shop', 'Retired')),
    created_at            DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at            DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`;

// 4. Drivers Table
// Exists to manage driver rosters, licenses, and safety metrics.
// CHECK constraint on status guarantees valid operational states.
// CHECK constraint on safety_score ensures safety rating remains between 0 and 100.
const CREATE_DRIVERS = `
  CREATE TABLE IF NOT EXISTS Drivers (
    id                   INTEGER  PRIMARY KEY AUTOINCREMENT,
    name                 TEXT     NOT NULL,
    license_number       TEXT     NOT NULL UNIQUE,            -- License ID (must be unique)
    license_category     TEXT     NOT NULL,                   -- e.g. 'LMV', 'HMV', 'EC'
    license_expiry_date  DATE     NOT NULL,                   -- Expiration check parameter
    contact_number       TEXT,
    safety_score         REAL     NOT NULL DEFAULT 100.0      -- Baseline safety rating (out of 100)
                            CHECK (safety_score >= 0 AND safety_score <= 100),
    status               TEXT     NOT NULL DEFAULT 'Available'
                            CHECK (status IN ('Available', 'On Trip', 'Off Duty', 'Suspended')),
    created_at           DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at           DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`;

// 5. Trips Table
// Exists to record route dispatches, driving tasks, cargo weight, and status.
// FK on vehicle_id ensures a trip has a valid vehicle.
// FK on driver_id ensures a trip has a valid driver.
// CHECK constraint on trip_status restricts states to the official lifecycle phases.
const CREATE_TRIPS = `
  CREATE TABLE IF NOT EXISTS Trips (
    id               INTEGER  PRIMARY KEY AUTOINCREMENT,
    vehicle_id       INTEGER  NOT NULL,
    driver_id        INTEGER  NOT NULL,
    source           TEXT     NOT NULL,
    destination      TEXT     NOT NULL,
    cargo_weight     REAL     NOT NULL DEFAULT 0,
    planned_distance REAL     NOT NULL DEFAULT 0,
    trip_status      TEXT     NOT NULL DEFAULT 'Draft'
                        CHECK (trip_status IN ('Draft', 'Dispatched', 'Completed', 'Cancelled')),
    dispatch_time    DATETIME,
    completion_time  DATETIME,
    created_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (vehicle_id) REFERENCES Vehicles (id) ON DELETE RESTRICT,
    FOREIGN KEY (driver_id)  REFERENCES Drivers  (id) ON DELETE RESTRICT
  );
`;

// 6. MaintenanceLogs Table
// Exists to document diagnostic repairs, services, and associated maintenance costs.
// FK on vehicle_id links log directly to the serviced vehicle.
// CHECK constraint on maintenance_status enforces valid lifecycle states.
// CHECK constraint on cost prevents negative dollar values.
const CREATE_MAINTENANCE_LOGS = `
  CREATE TABLE IF NOT EXISTS MaintenanceLogs (
    id                 INTEGER  PRIMARY KEY AUTOINCREMENT,
    vehicle_id         INTEGER  NOT NULL,
    service_type       TEXT     NOT NULL,
    description        TEXT,
    cost               REAL     NOT NULL DEFAULT 0 CHECK (cost >= 0),
    maintenance_status TEXT     NOT NULL DEFAULT 'Active'
                          CHECK (maintenance_status IN ('Active', 'Completed')),
    start_date         DATE     NOT NULL,
    end_date           DATE,
    created_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (vehicle_id) REFERENCES Vehicles (id) ON DELETE CASCADE
  );
`;

// 7. FuelLogs Table
// Exists to track fleet fuel fill-up logs, costs, and consumption rate metrics.
// FK on trip_id and vehicle_id links fuel logs to their respective run operations.
// CHECK constraints enforce strictly positive volume and non-negative costs.
const CREATE_FUEL_LOGS = `
  CREATE TABLE IF NOT EXISTS FuelLogs (
    id          INTEGER  PRIMARY KEY AUTOINCREMENT,
    trip_id     INTEGER  NOT NULL,
    vehicle_id  INTEGER  NOT NULL,
    fuel_liters REAL     NOT NULL CHECK (fuel_liters > 0),
    fuel_cost   REAL     NOT NULL CHECK (fuel_cost >= 0),
    fuel_date   DATE     NOT NULL,
    created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (trip_id)    REFERENCES Trips    (id) ON DELETE CASCADE,
    FOREIGN KEY (vehicle_id) REFERENCES Vehicles (id) ON DELETE RESTRICT
  );
`;

// 8. Expenses Table
// Exists to track operational tolls, permits, fines, and road costs incurred.
// FK on vehicle_id binds expenses to a specific asset.
// FK on trip_id links trip-specific expenses (nullable for general expenses).
// CHECK constraint prevents negative cost entries.
const CREATE_EXPENSES = `
  CREATE TABLE IF NOT EXISTS Expenses (
    id           INTEGER  PRIMARY KEY AUTOINCREMENT,
    vehicle_id   INTEGER  NOT NULL,
    trip_id      INTEGER,
    expense_type TEXT     NOT NULL,
    amount       REAL     NOT NULL CHECK (amount >= 0),
    expense_date DATE     NOT NULL,
    remarks      TEXT,
    created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (vehicle_id) REFERENCES Vehicles (id) ON DELETE RESTRICT,
    FOREIGN KEY (trip_id)    REFERENCES Trips    (id) ON DELETE SET NULL
  );
`;

// ── Index Definitions ─────────────────────────────────────────────────────────

const INDEXES = [
  // Unique Search Columns (Users, Vehicles, Drivers)
  'CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email       ON Users    (email);',
  'CREATE UNIQUE INDEX IF NOT EXISTS idx_vehicles_reg_num  ON Vehicles (registration_number);',
  'CREATE UNIQUE INDEX IF NOT EXISTS idx_drivers_lic_num   ON Drivers  (license_number);',

  // Foreign Keys (Users, Trips, MaintenanceLogs, FuelLogs, Expenses)
  'CREATE INDEX IF NOT EXISTS idx_users_role_id     ON Users           (role_id);',
  'CREATE INDEX IF NOT EXISTS idx_trips_vehicle_id  ON Trips           (vehicle_id);',
  'CREATE INDEX IF NOT EXISTS idx_trips_driver_id   ON Trips           (driver_id);',
  'CREATE INDEX IF NOT EXISTS idx_maint_vehicle_id  ON MaintenanceLogs (vehicle_id);',
  'CREATE INDEX IF NOT EXISTS idx_fuel_trip_id      ON FuelLogs        (trip_id);',
  'CREATE INDEX IF NOT EXISTS idx_fuel_vehicle_id   ON FuelLogs        (vehicle_id);',
  'CREATE INDEX IF NOT EXISTS idx_exp_vehicle_id    ON Expenses        (vehicle_id);',
  'CREATE INDEX IF NOT EXISTS idx_exp_trip_id       ON Expenses        (trip_id);',

  // High-traffic status filters
  'CREATE INDEX IF NOT EXISTS idx_vehicles_status   ON Vehicles        (status);',
  'CREATE INDEX IF NOT EXISTS idx_drivers_status    ON Drivers         (status);',
  'CREATE INDEX IF NOT EXISTS idx_trips_status      ON Trips           (trip_status);',
];

// ── initializeDatabase ────────────────────────────────────────────────────────
/**
 * Creates all database tables and indexes in the correct dependency order.
 * Safe to call multiple times — IF NOT EXISTS prevents duplication.
 *
 * @returns {Promise<void>} Resolves when all tables and indexes are ready.
 */
function initializeDatabase() {
  return new Promise((resolve, reject) => {
    const tables = [
      CREATE_ROLES,
      CREATE_USERS,
      CREATE_VEHICLES,
      CREATE_DRIVERS,
      CREATE_TRIPS,
      CREATE_MAINTENANCE_LOGS,
      CREATE_FUEL_LOGS,
      CREATE_EXPENSES,
    ];

    const statements = [...tables, ...INDEXES];

    db.serialize(() => {
      db.run('BEGIN TRANSACTION;');

      statements.forEach((sql) => {
        db.run(sql, (err) => {
          if (err) {
            console.error('[SCHEMA] ✖ Error executing statement:\n', sql, '\n', err.message);
          }
        });
      });

      db.run('COMMIT;', (err) => {
        if (err) {
          console.error('[SCHEMA] ✖ Failed to commit schema transaction:', err.message);
          return reject(err);
        }
        console.log('[SCHEMA] ✔ All tables and indexes are ready.');
        
        db.all("PRAGMA table_info(Users);", [], (err2, cols) => {
          if (err2) {
            console.error('[SCHEMA] ✖ Error getting table info for Users:', err2.message);
            return resolve();
          }
          const hasStatus = cols.some(c => c.name === 'status');
          const hasSettings = cols.some(c => c.name === 'settings');
          const hasLastLogin = cols.some(c => c.name === 'last_login');
          
          db.serialize(() => {
            if (!hasStatus) {
              db.run("ALTER TABLE Users ADD COLUMN status TEXT NOT NULL DEFAULT 'Active';", (err3) => {
                if (err3) console.error('[SCHEMA] ✖ Error adding status to Users:', err3.message);
              });
            }
            if (!hasSettings) {
              db.run("ALTER TABLE Users ADD COLUMN settings TEXT;", (err3) => {
                if (err3) console.error('[SCHEMA] ✖ Error adding settings to Users:', err3.message);
              });
            }
            if (!hasLastLogin) {
              db.run("ALTER TABLE Users ADD COLUMN last_login DATETIME;", (err3) => {
                if (err3) console.error('[SCHEMA] ✖ Error adding last_login to Users:', err3.message);
              });
            }
            resolve();
          });
        });
      });
    });
  });
}

module.exports = { initializeDatabase };
