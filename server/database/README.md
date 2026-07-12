# TransitOps — Database Layer

This folder contains the entire database layer for the TransitOps backend.
It is intentionally isolated from routes, controllers, and business logic.

---

## File Structure

```
database/
├── db.js        → SQLite connection (import this everywhere you need the DB)
├── schema.js    → Table definitions + initializeDatabase()
├── seed.js      → Optional sample data (never runs automatically)
└── README.md    → This file
```

---

## How SQLite Is Initialized

`db.js` uses the **`sqlite3`** npm package to open (or create) the database file.

```js
const { db } = require('./database/db');
```

### What happens on first import:
1. Reads `DB_PATH` from `.env` (falls back to `./database/transitops.db`).
2. Ensures the target directory exists (`fs.mkdirSync`).
3. Opens the SQLite file — **creates it automatically if it does not exist**.
4. Runs two PRAGMAs:
   - `journal_mode = WAL` — faster concurrent reads.
   - `foreign_keys = ON` — enforces relational integrity.

### Environment variable (server/.env)
```
DB_PATH=./database/transitops.db
```

---

## Schema Overview

`schema.js` defines **8 tables** in FK-dependency order:

| # | Table            | Description                              |
|---|------------------|------------------------------------------|
| 1 | `Roles`          | Application roles (admin, dispatcher…)  |
| 2 | `Users`          | App users — references `Roles`           |
| 3 | `Vehicles`       | Fleet vehicles                           |
| 4 | `Drivers`        | Licensed drivers                         |
| 5 | `Trips`          | Route assignments → `Vehicles`, `Drivers`|
| 6 | `MaintenanceLogs`| Service history → `Vehicles`             |
| 7 | `FuelLogs`       | Fuel fill-ups → `Trips`, `Vehicles`      |
| 8 | `Expenses`       | Operational costs → `Vehicles`, `Trips`  |

### Key constraints applied
- `PRIMARY KEY AUTOINCREMENT` on every `id`.
- `UNIQUE` on `email`, `registration_number`, `license_number`.
- `NOT NULL` on all required fields.
- `FOREIGN KEY … ON DELETE` rules set per table (RESTRICT / CASCADE / SET NULL).
- `CHECK` constraints on `status`, `trip_status`, `safety_score`, `amount`, etc.

### Performance indexes
11 indexes are created on high-traffic FK and filter columns:
`role_id`, `email`, `vehicle_id`, `driver_id`, `trip_status`, `maintenance_status`, etc.

---

## How to Create Tables

### Option A — Called from server startup (recommended)

In `server.js`, call `initializeDatabase()` before the server starts listening:

```js
const { initializeDatabase } = require('./database/schema');

async function start() {
  await initializeDatabase();   // creates all tables if they don't exist
  // ... app.listen(...)
}
```

### Option B — Run once from the terminal

```bash
cd server
node -e "require('./database/schema').initializeDatabase()"
```

`CREATE TABLE IF NOT EXISTS` is used throughout — **safe to call multiple times**.

---

## How to Run Seed Data

Seed functions are **completely separate** from schema creation and are **never
called automatically**.

### Run all seed functions at once

```bash
cd server
node database/seed.js
```

### Run individual seed functions selectively

```js
const { seedVehicles, seedDrivers } = require('./database/seed');

seedVehicles().then(() => seedDrivers());
```

### Seed dependency order

Seeding must follow FK order — run in this sequence if done individually:

```
seedRoles → seedUsers → seedVehicles → seedDrivers
         → seedTrips → seedFuelLogs → seedMaintenanceLogs → seedExpenses
```

### Idempotent behaviour

Each function checks for existing rows before inserting. Running seeds a second
time prints `already seeded — skipping.` and does nothing destructive.

---

## Importing the DB in Controllers / Services

```js
// In any controller or service file:
const { db } = require('../database/db');

// Async query example
db.all('SELECT * FROM Vehicles WHERE status = ?', ['active'], (err, rows) => {
  if (err) return next(err);
  res.json(rows);
});
```

---

## Resetting the Database (Development Only)

To start completely fresh, delete the database file and re-run schema + seed:

```bash
cd server
rm database/transitops.db          # Windows: del database\transitops.db
node -e "require('./database/schema').initializeDatabase()"
node database/seed.js
```

> **Warning:** This deletes all data permanently. Never do this in production.
