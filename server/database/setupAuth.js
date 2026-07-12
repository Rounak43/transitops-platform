/**
 * database/setupAuth.js
 *
 * One-time setup script:
 * 1. Adds 'status' column to Users table (if not present)
 * 2. Seeds the 4 required Roles (Fleet Manager, Driver, Safety Officer, Financial Analyst)
 * 3. Seeds a default Fleet Manager user with bcrypt-hashed password
 * 4. Seeds demo users for other roles
 *
 * Run: node database/setupAuth.js
 */

'use strict';

require('dotenv').config();
const bcrypt = require('bcryptjs');
const { db, closeDb } = require('./db');
const { initializeDatabase } = require('./schema');

const SALT_ROUNDS = 10;

function dbRun(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) return reject(err);
      resolve(this);
    });
  });
}

function dbGet(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) return reject(err);
      resolve(row);
    });
  });
}

function dbAll(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  });
}

async function addStatusColumn() {
  const cols = await dbAll("PRAGMA table_info(Users)", []);
  const hasStatus = cols.some(c => c.name === 'status');
  if (!hasStatus) {
    await dbRun("ALTER TABLE Users ADD COLUMN status TEXT NOT NULL DEFAULT 'Active'");
    console.log('[SETUP] ✔ Added status column to Users table.');
  } else {
    console.log('[SETUP] status column already exists — skipping.');
  }
}

async function setupRoles() {
  const existing = await dbGet('SELECT COUNT(*) AS count FROM Roles');
  if (existing.count > 0) {
    console.log('[SETUP] Roles already exist — checking for required roles...');
    
    // Ensure our 4 required roles exist (upsert)
    const requiredRoles = ['Fleet Manager', 'Driver', 'Safety Officer', 'Financial Analyst'];
    for (const roleName of requiredRoles) {
      const exists = await dbGet('SELECT id FROM Roles WHERE name = ?', [roleName]);
      if (!exists) {
        await dbRun('INSERT INTO Roles (name) VALUES (?)', [roleName]);
        console.log(`[SETUP] ✔ Inserted missing role: ${roleName}`);
      }
    }
    return;
  }

  const roles = ['Fleet Manager', 'Driver', 'Safety Officer', 'Financial Analyst'];
  for (const name of roles) {
    await dbRun('INSERT INTO Roles (name) VALUES (?)', [name]);
  }
  console.log('[SETUP] ✔ Inserted 4 roles.');
}

async function setupUsers() {
  const fleetManagerRole = await dbGet("SELECT id FROM Roles WHERE name = 'Fleet Manager'");
  const driverRole       = await dbGet("SELECT id FROM Roles WHERE name = 'Driver'");
  const safetyRole       = await dbGet("SELECT id FROM Roles WHERE name = 'Safety Officer'");
  const analystRole      = await dbGet("SELECT id FROM Roles WHERE name = 'Financial Analyst'");

  if (!fleetManagerRole) {
    throw new Error('[SETUP] Fleet Manager role not found. Run setupRoles first.');
  }

  const usersToSeed = [
    {
      name: 'Arjun Sharma',
      email: 'arjun@transitops.com',
      password: 'FleetManager@123',
      role_id: fleetManagerRole.id,
    },
    {
      name: 'Sandeep Verma',
      email: 'sandeep@transitops.com',
      password: 'Safety@123',
      role_id: safetyRole ? safetyRole.id : fleetManagerRole.id,
    },
    {
      name: 'Neha Mehta',
      email: 'neha@transitops.com',
      password: 'Analyst@123',
      role_id: analystRole ? analystRole.id : fleetManagerRole.id,
    },
    {
      name: 'Ramesh Kumar',
      email: 'ramesh@transitops.com',
      password: 'Driver@123',
      role_id: driverRole ? driverRole.id : fleetManagerRole.id,
    },
  ];

  for (const u of usersToSeed) {
    const exists = await dbGet('SELECT id FROM Users WHERE email = ?', [u.email]);
    if (exists) {
      // Update password to ensure it's a real bcrypt hash
      const hashed = await bcrypt.hash(u.password, SALT_ROUNDS);
      await dbRun(
        "UPDATE Users SET password = ?, name = ?, role_id = ?, status = 'Active', updated_at = CURRENT_TIMESTAMP WHERE email = ?",
        [hashed, u.name, u.role_id, u.email]
      );
      console.log(`[SETUP] ✔ Updated user: ${u.email} (password re-hashed)`);
    } else {
      const hashed = await bcrypt.hash(u.password, SALT_ROUNDS);
      await dbRun(
        "INSERT INTO Users (name, email, password, role_id, status) VALUES (?, ?, ?, ?, 'Active')",
        [u.name, u.email, hashed, u.role_id]
      );
      console.log(`[SETUP] ✔ Created user: ${u.email}`);
    }
  }
}

async function setupVehicles() {
  const count = await dbGet('SELECT COUNT(*) AS c FROM Vehicles');
  if (count.c > 0) { console.log('[SETUP] Vehicles already seeded.'); return; }

  const vehicles = [
    ['KA-01-AB-1234', 'Tata LPT 1109', 'truck', 9.0, 15200, 1850000, 'Available'],
    ['MH-12-CD-5678', 'Ashok Leyland', 'truck', 14.0, 8400, 2300000, 'On Trip'],
    ['DL-04-EF-9012', 'Mahindra Bolero', 'van', 1.5, 32100, 850000, 'In Shop'],
    ['HR-26-GH-3456', 'Force Traveler', 'bus', 3.5, 120500, 1400000, 'Retired'],
  ];
  for (const [reg, name, type, cap, odo, cost, status] of vehicles) {
    await dbRun(
      'INSERT INTO Vehicles (registration_number, vehicle_name, vehicle_type, maximum_load_capacity, odometer, acquisition_cost, status) VALUES (?,?,?,?,?,?,?)',
      [reg, name, type, cap, odo, cost, status]
    );
  }
  console.log('[SETUP] ✔ Seeded 4 vehicles.');
}

async function setupDrivers() {
  const count = await dbGet('SELECT COUNT(*) AS c FROM Drivers');
  if (count.c > 0) { console.log('[SETUP] Drivers already seeded.'); return; }

  const drivers = [
    ['Ramesh Kumar', 'DL-KA-2019-001', 'EC', '2027-06-30', '+91-9900001111', 92.5, 'Available'],
    ['Suresh Patel', 'DL-MH-2021-042', 'C', '2026-12-31', '+91-9800002222', 85.0, 'On Trip'],
    ['Vijay Sharma', 'DL-DL-2018-099', 'B', '2025-09-15', '+91-9700003333', 78.3, 'Off Duty'],
    ['Amit Mishra', 'DL-HR-2020-567', 'EC', '2028-03-20', '+91-9600004444', 55.0, 'Suspended'],
  ];
  for (const [name, lic, cat, exp, contact, score, status] of drivers) {
    await dbRun(
      'INSERT INTO Drivers (name, license_number, license_category, license_expiry_date, contact_number, safety_score, status) VALUES (?,?,?,?,?,?,?)',
      [name, lic, cat, exp, contact, score, status]
    );
  }
  console.log('[SETUP] ✔ Seeded 4 drivers.');
}

async function setupTrips() {
  const count = await dbGet('SELECT COUNT(*) AS c FROM Trips');
  if (count.c > 0) { console.log('[SETUP] Trips already seeded.'); return; }

  const v1 = await dbGet("SELECT id FROM Vehicles WHERE registration_number = 'KA-01-AB-1234'");
  const v2 = await dbGet("SELECT id FROM Vehicles WHERE registration_number = 'MH-12-CD-5678'");
  const d1 = await dbGet("SELECT id FROM Drivers WHERE license_number = 'DL-KA-2019-001'");
  const d2 = await dbGet("SELECT id FROM Drivers WHERE license_number = 'DL-MH-2021-042'");

  if (!v1 || !v2 || !d1 || !d2) { console.log('[SETUP] Missing vehicles/drivers for trips.'); return; }

  await dbRun("INSERT INTO Trips (vehicle_id,driver_id,source,destination,cargo_weight,planned_distance,trip_status,dispatch_time,completion_time) VALUES (?,?,?,?,?,?,?,?,?)",
    [v2.id, d2.id, 'Bangalore', 'Chennai', 8.5, 350, 'Completed', '2024-01-15 07:00:00', '2024-01-15 15:30:00']);
  await dbRun("INSERT INTO Trips (vehicle_id,driver_id,source,destination,cargo_weight,planned_distance,trip_status,dispatch_time) VALUES (?,?,?,?,?,?,?,?)",
    [v2.id, d2.id, 'Mumbai', 'Pune', 10.0, 150, 'Dispatched', '2024-01-16 09:00:00']);
  await dbRun("INSERT INTO Trips (vehicle_id,driver_id,source,destination,cargo_weight,planned_distance,trip_status) VALUES (?,?,?,?,?,?,?)",
    [v1.id, d1.id, 'Delhi', 'Jaipur', 6.0, 270, 'Draft']);
  await dbRun("INSERT INTO Trips (vehicle_id,driver_id,source,destination,cargo_weight,planned_distance,trip_status) VALUES (?,?,?,?,?,?,?)",
    [v1.id, d1.id, 'Hyderabad', 'Vijayawada', 4.0, 280, 'Cancelled']);
  console.log('[SETUP] ✔ Seeded 4 trips.');
}

async function setupFuelAndExpenses() {
  const fuelCount = await dbGet('SELECT COUNT(*) AS c FROM FuelLogs');
  if (fuelCount.c === 0) {
    const trip = await dbGet("SELECT id, vehicle_id FROM Trips WHERE trip_status = 'Completed' LIMIT 1");
    if (trip) {
      await dbRun('INSERT INTO FuelLogs (trip_id, vehicle_id, fuel_liters, fuel_cost, fuel_date) VALUES (?,?,?,?,?)',
        [trip.id, trip.vehicle_id, 85.0, 8925.0, '2024-01-15']);
      console.log('[SETUP] ✔ Seeded 1 fuel log.');
    }
  }

  const maintCount = await dbGet('SELECT COUNT(*) AS c FROM MaintenanceLogs');
  if (maintCount.c === 0) {
    const vehicle = await dbGet("SELECT id FROM Vehicles WHERE status = 'In Shop' LIMIT 1");
    if (vehicle) {
      await dbRun("INSERT INTO MaintenanceLogs (vehicle_id, service_type, description, cost, maintenance_status, start_date) VALUES (?,?,?,?,?,?)",
        [vehicle.id, 'Engine Overhaul', 'Full engine inspection and overhaul', 45000, 'Active', '2024-01-10']);
      console.log('[SETUP] ✔ Seeded 1 maintenance log.');
    }
  }

  const expCount = await dbGet('SELECT COUNT(*) AS c FROM Expenses');
  if (expCount.c === 0) {
    const vehicle = await dbGet('SELECT id FROM Vehicles LIMIT 1');
    const trip    = await dbGet("SELECT id FROM Trips WHERE trip_status = 'Completed' LIMIT 1");
    if (vehicle) {
      await dbRun("INSERT INTO Expenses (vehicle_id, trip_id, expense_type, amount, expense_date, remarks) VALUES (?,?,?,?,?,?)",
        [vehicle.id, trip ? trip.id : null, 'Toll', 320, '2024-01-15', 'NH-48 toll plaza']);
      console.log('[SETUP] ✔ Seeded 1 expense.');
    }
  }
}

async function main() {
  console.log('\n[SETUP] ══ TransitOps Auth Setup ══\n');
  try {
    await initializeDatabase();
    await addStatusColumn();
    await setupRoles();
    await setupUsers();
    await setupVehicles();
    await setupDrivers();
    await setupTrips();
    await setupFuelAndExpenses();
    console.log('\n[SETUP] ══ Setup complete! ══');
    console.log('\nLogin credentials:');
    console.log('  Fleet Manager  : arjun@transitops.com     / FleetManager@123');
    console.log('  Safety Officer : sandeep@transitops.com   / Safety@123');
    console.log('  Fin Analyst    : neha@transitops.com      / Analyst@123');
    console.log('  Driver         : ramesh@transitops.com    / Driver@123\n');
  } catch (err) {
    console.error('[SETUP] ✖ Error:', err.message);
    console.error(err.stack);
  } finally {
    await closeDb();
  }
}

main();
