/**
 * database/seed.js
 *
 * Responsibility: Insert realistic sample/demo data into the database.
 *
 * IMPORTANT RULES:
 * - Seed functions are NEVER called automatically.
 * - Run them manually via: node database/seed.js
 * - Each function is idempotent — it checks for existing data before inserting.
 * - Seed data is for development/testing only. Do NOT use in production.
 *
 * Demo Data Counts Enforced (matching problem statement):
 * - 4 Roles
 * - 4 Users (one per role)
 * - 4 Vehicles (Available, On Trip, In Shop, Retired)
 * - 4 Drivers (Available, On Trip, Off Duty, Suspended)
 * - 4 Trips (Draft, Dispatched, Completed, Cancelled)
 * - 1 Maintenance Record
 * - 1 Fuel Log
 * - 1 Expense
 *
 * DO NOT import this file in app.js or server.js.
 */

'use strict';

const { db, closeDb } = require('./db');
const { initializeDatabase } = require('./schema');

// ── Helper ────────────────────────────────────────────────────────────────────
/**
 * Wraps db.run() in a Promise for cleaner async/await usage.
 * @param {string} sql
 * @param {Array}  params
 * @returns {Promise<sqlite3.RunResult>}
 */
function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) return reject(err);
      resolve(this); // `this` contains lastID and changes
    });
  });
}

/**
 * Wraps db.get() in a Promise.
 * @param {string} sql
 * @param {Array}  params
 * @returns {Promise<Object|undefined>}
 */
function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) return reject(err);
      resolve(row);
    });
  });
}

// ── Seed Functions ────────────────────────────────────────────────────────────

/**
 * Seeds exactly 4 roles: Fleet Manager, Dispatcher, Safety Officer, Financial Analyst.
 */
async function seedRoles() {
  const existing = await get('SELECT COUNT(*) AS count FROM Roles;');
  if (existing.count > 0) {
    console.log('[SEED] Roles already seeded — skipping.');
    return;
  }

  const roles = [
    'Fleet Manager',
    'Dispatcher',
    'Safety Officer',
    'Financial Analyst'
  ];
  for (const name of roles) {
    await run('INSERT INTO Roles (name) VALUES (?);', [name]);
  }
  console.log(`[SEED] ✔ Inserted ${roles.length} roles.`);
}

/**
 * Seeds exactly 4 users (one per role).
 */
async function seedUsers() {
  const existing = await get('SELECT COUNT(*) AS count FROM Users;');
  if (existing.count > 0) {
    console.log('[SEED] Users already seeded — skipping.');
    return;
  }

  const managerRole = await get("SELECT id FROM Roles WHERE name = 'Fleet Manager';");
  const dispatcherRole = await get("SELECT id FROM Roles WHERE name = 'Dispatcher';");
  const safetyRole = await get("SELECT id FROM Roles WHERE name = 'Safety Officer';");
  const analystRole = await get("SELECT id FROM Roles WHERE name = 'Financial Analyst';");

  if (!managerRole || !dispatcherRole || !safetyRole || !analystRole) {
    throw new Error('[SEED] Roles not found — run seedRoles() first.');
  }

  const users = [
    ['Arjun Manager', 'arjun@transitops.com', '$2b$10$placeholderHashManager', managerRole.id],
    ['Priya Dispatcher', 'priya@transitops.com', '$2b$10$placeholderHashDispatcher', dispatcherRole.id],
    ['Sandeep Safety', 'sandeep@transitops.com', '$2b$10$placeholderHashSafety', safetyRole.id],
    ['Neha Analyst', 'neha@transitops.com', '$2b$10$placeholderHashAnalyst', analystRole.id]
  ];

  for (const [name, email, password, role_id] of users) {
    await run(
      'INSERT INTO Users (name, email, password, role_id) VALUES (?, ?, ?, ?);',
      [name, email, password, role_id]
    );
  }
  console.log(`[SEED] ✔ Inserted ${users.length} users.`);
}

/**
 * Seeds exactly 4 vehicles (one for each status value):
 * Available | On Trip | In Shop | Retired
 */
async function seedVehicles() {
  const existing = await get('SELECT COUNT(*) AS count FROM Vehicles;');
  if (existing.count > 0) {
    console.log('[SEED] Vehicles already seeded — skipping.');
    return;
  }

  const vehicles = [
    ['KA-01-AB-1234', 'Tata LPT 1109', 'truck', 9.0, 15200, 1850000, 'Available'],
    ['MH-12-CD-5678', 'Ashok Leyland', 'truck', 14.0, 8400, 2300000, 'On Trip'],
    ['DL-04-EF-9012', 'Mahindra Bolero', 'van', 1.5, 32100, 850000, 'In Shop'],
    ['HR-26-GH-3456', 'Force Traveler', 'bus', 3.5, 120500, 1400000, 'Retired']
  ];

  for (const [reg, name, type, capacity, odometer, cost, status] of vehicles) {
    await run(
      `INSERT INTO Vehicles
         (registration_number, vehicle_name, vehicle_type, maximum_load_capacity,
          odometer, acquisition_cost, status)
       VALUES (?, ?, ?, ?, ?, ?, ?);`,
      [reg, name, type, capacity, odometer, cost, status]
    );
  }
  console.log(`[SEED] ✔ Inserted ${vehicles.length} vehicles.`);
}

/**
 * Seeds exactly 4 drivers (one for each status value):
 * Available | On Trip | Off Duty | Suspended
 */
async function seedDrivers() {
  const existing = await get('SELECT COUNT(*) AS count FROM Drivers;');
  if (existing.count > 0) {
    console.log('[SEED] Drivers already seeded — skipping.');
    return;
  }

  const drivers = [
    ['Ramesh Kumar', 'DL-KA-2019-001', 'EC', '2027-06-30', '+91-9900001111', 92.5, 'Available'],
    ['Suresh Patel', 'DL-MH-2021-042', 'C', '2026-12-31', '+91-9800002222', 85.0, 'On Trip'],
    ['Vijay Sharma', 'DL-DL-2018-099', 'B', '2025-09-15', '+91-9700003333', 78.3, 'Off Duty'],
    ['Amit Mishra', 'DL-HR-2020-567', 'EC', '2024-03-20', '+91-9600004444', 55.0, 'Suspended']
  ];

  for (const [name, license, category, expiry, contact, score, status] of drivers) {
    await run(
      `INSERT INTO Drivers
         (name, license_number, license_category, license_expiry_date,
          contact_number, safety_score, status)
       VALUES (?, ?, ?, ?, ?, ?, ?);`,
      [name, license, category, expiry, contact, score, status]
    );
  }
  console.log(`[SEED] ✔ Inserted ${drivers.length} drivers.`);
}

/**
 * Seeds exactly 4 trips (one for each status value):
 * Draft | Dispatched | Completed | Cancelled
 */
async function seedTrips() {
  const existing = await get('SELECT COUNT(*) AS count FROM Trips;');
  if (existing.count > 0) {
    console.log('[SEED] Trips already seeded — skipping.');
    return;
  }

  // Fetch the created vehicles and drivers
  const vAvailable = await get("SELECT id FROM Vehicles WHERE registration_number = 'KA-01-AB-1234';");
  const vOnTrip = await get("SELECT id FROM Vehicles WHERE registration_number = 'MH-12-CD-5678';");
  const dAvailable = await get("SELECT id FROM Drivers WHERE license_number = 'DL-KA-2019-001';");
  const dOnTrip = await get("SELECT id FROM Drivers WHERE license_number = 'DL-MH-2021-042';");

  if (!vAvailable || !vOnTrip || !dAvailable || !dOnTrip) {
    throw new Error('[SEED] Vehicles/Drivers not found — seed them first.');
  }

  // Trip 1: Completed
  await run(
    `INSERT INTO Trips
       (vehicle_id, driver_id, source, destination, cargo_weight,
        planned_distance, trip_status, dispatch_time, completion_time)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);`,
    [vOnTrip.id, dOnTrip.id, 'Bangalore', 'Chennai', 8.5, 350, 'Completed', '2024-01-15 07:00:00', '2024-01-15 15:30:00']
  );

  // Trip 2: Dispatched
  await run(
    `INSERT INTO Trips
       (vehicle_id, driver_id, source, destination, cargo_weight,
        planned_distance, trip_status, dispatch_time)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?);`,
    [vOnTrip.id, dOnTrip.id, 'Mumbai', 'Pune', 10.0, 150, 'Dispatched', '2024-01-16 09:00:00']
  );

  // Trip 3: Draft
  await run(
    `INSERT INTO Trips
       (vehicle_id, driver_id, source, destination, cargo_weight,
        planned_distance, trip_status)
     VALUES (?, ?, ?, ?, ?, ?, ?);`,
    [vAvailable.id, dAvailable.id, 'Delhi', 'Jaipur', 6.0, 270, 'Draft']
  );

  // Trip 4: Cancelled
  await run(
    `INSERT INTO Trips
       (vehicle_id, driver_id, source, destination, cargo_weight,
        planned_distance, trip_status)
     VALUES (?, ?, ?, ?, ?, ?, ?);`,
    [vAvailable.id, dAvailable.id, 'Hyderabad', 'Vijayawada', 4.0, 280, 'Cancelled']
  );

  console.log('[SEED] ✔ Inserted 4 trips.');
}

/**
 * Seeds exactly 1 fuel log associated with the completed trip and vehicle.
 */
async function seedFuelLogs() {
  const existing = await get('SELECT COUNT(*) AS count FROM FuelLogs;');
  if (existing.count > 0) {
    console.log('[SEED] FuelLogs already seeded — skipping.');
    return;
  }

  const trip = await get("SELECT id, vehicle_id FROM Trips WHERE trip_status = 'Completed' LIMIT 1;");
  if (!trip) throw new Error('[SEED] Completed trip not found — seed trips first.');

  await run(
    'INSERT INTO FuelLogs (trip_id, vehicle_id, fuel_liters, fuel_cost, fuel_date) VALUES (?, ?, ?, ?, ?);',
    [trip.id, trip.vehicle_id, 85.0, 8925.0, '2024-01-15']
  );
  console.log('[SEED] ✔ Inserted 1 fuel log.');
}

/**
 * Seeds exactly 1 maintenance log associated with a vehicle in the shop.
 * Maintenance Status: Active | Completed
 */
async function seedMaintenanceLogs() {
  const existing = await get('SELECT COUNT(*) AS count FROM MaintenanceLogs;');
  if (existing.count > 0) {
    console.log('[SEED] MaintenanceLogs already seeded — skipping.');
    return;
  }

  const vehicle = await get("SELECT id FROM Vehicles WHERE status = 'In Shop' LIMIT 1;");
  if (!vehicle) throw new Error('[SEED] No vehicle with "In Shop" status found.');

  await run(
    `INSERT INTO MaintenanceLogs
       (vehicle_id, service_type, description, cost, maintenance_status, start_date, end_date)
     VALUES (?, ?, ?, ?, ?, ?, ?);`,
    [vehicle.id, 'Engine Overhaul', 'Full engine inspection and overhaul', 45000, 'Active', '2024-01-10', null]
  );
  console.log('[SEED] ✔ Inserted 1 maintenance log.');
}

/**
 * Seeds exactly 1 expense record.
 */
async function seedExpenses() {
  const existing = await get('SELECT COUNT(*) AS count FROM Expenses;');
  if (existing.count > 0) {
    console.log('[SEED] Expenses already seeded — skipping.');
    return;
  }

  const vehicle = await get('SELECT id FROM Vehicles LIMIT 1;');
  const trip = await get("SELECT id FROM Trips WHERE trip_status = 'Completed' LIMIT 1;");
  if (!vehicle) throw new Error('[SEED] Vehicles not found — seed them first.');

  await run(
    `INSERT INTO Expenses (vehicle_id, trip_id, expense_type, amount, expense_date, remarks)
     VALUES (?, ?, ?, ?, ?, ?);`,
    [vehicle.id, trip ? trip.id : null, 'Toll', 320, '2024-01-15', 'NH-48 toll plaza']
  );
  console.log('[SEED] ✔ Inserted 1 expense.');
}

// ── Master seed runner ────────────────────────────────────────────────────────
/**
 * Runs all seed functions in dependency order.
 * Only called when this file is executed directly: node database/seed.js
 */
async function seedAll() {
  console.log('\n[SEED] ══ Starting database seed ══\n');
  try {
    // Ensure tables exist before seeding
    await initializeDatabase();

    await seedRoles();
    await seedUsers();
    await seedVehicles();
    await seedDrivers();
    await seedTrips();
    await seedFuelLogs();
    await seedMaintenanceLogs();
    await seedExpenses();

    console.log('\n[SEED] ══ Seed complete ══\n');
  } catch (err) {
    console.error('\n[SEED] ✖ Seed failed:', err.message);
  } finally {
    await closeDb();
  }
}

// Run only when executed directly, not when imported as a module
if (require.main === module) {
  seedAll();
}

module.exports = {
  seedRoles,
  seedUsers,
  seedVehicles,
  seedDrivers,
  seedTrips,
  seedFuelLogs,
  seedMaintenanceLogs,
  seedExpenses,
  seedAll,
};
