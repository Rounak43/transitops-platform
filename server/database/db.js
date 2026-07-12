/**
 * database/db.js
 *
 * Responsibility: SQLite database connection ONLY.
 *
 * - Opens (or creates) transitops.db at the path defined in .env (DB_PATH).
 * - Enables WAL journal mode for better concurrent read performance.
 * - Enforces foreign-key constraints.
 * - Exports a single, reusable `db` instance to be imported across the app.
 *
 * DO NOT put schema, seed, or query logic here.
 */

'use strict';

const sqlite3 = require('sqlite3').verbose();
const path    = require('path');
const fs      = require('fs');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

// ── Resolve DB file path ──────────────────────────────────────────────────────
// Reads DB_PATH from .env; falls back to ./database/transitops.db
const DB_PATH = process.env.DB_PATH
  ? path.resolve(__dirname, '..', process.env.DB_PATH)
  : path.join(__dirname, 'transitops.db');

// Ensure the target directory exists before sqlite3 tries to open the file
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

// ── Open connection ───────────────────────────────────────────────────────────
// sqlite3.Database automatically creates the file if it does not exist.
const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('[DB] ✖ Failed to connect to SQLite:', err.message);
    process.exit(1);
  }
  console.log(`[DB] ✔ Connected → ${DB_PATH}`);
});

// ── Pragmas ───────────────────────────────────────────────────────────────────
// Run as serialized so they execute before any other queries
db.serialize(() => {
  // WAL mode: dramatically improves concurrent read performance
  db.run('PRAGMA journal_mode = WAL;');
  // Enforce foreign-key relationships (SQLite disables these by default)
  db.run('PRAGMA foreign_keys = ON;');
});

// ── Graceful close helper ─────────────────────────────────────────────────────
/**
 * Closes the database connection cleanly.
 * Call this during server shutdown (SIGTERM/SIGINT) to avoid data corruption.
 */
function closeDb() {
  return new Promise((resolve, reject) => {
    db.close((err) => {
      if (err) {
        console.error('[DB] ✖ Error closing database:', err.message);
        return reject(err);
      }
      console.log('[DB] Connection closed.');
      resolve();
    });
  });
}

module.exports = { db, closeDb };
