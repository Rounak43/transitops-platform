/**
 * database/db.js
 *
 * Initialises and exports the SQLite connection using sql.js (pure JavaScript).
 * sql.js requires no native compilation and works on all platforms.
 *
 * No tables are created here — schema migrations live in database/migrations/ (to be added).
 *
 * NOTE: sql.js loads the full database into memory. For production workloads
 * with very large databases, consider migrating to better-sqlite3 (requires
 * Visual Studio C++ Build Tools on Windows) or @libsql/client.
 */

'use strict';

const path   = require('path');
const fs     = require('fs');
const initSqlJs = require('sql.js');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

// Resolve the database file path
const DB_PATH = process.env.DB_PATH
  ? path.resolve(__dirname, '..', process.env.DB_PATH)
  : path.join(__dirname, 'transitops.db');

/**
 * Singleton database instance promise.
 * Await this in any module that needs the db connection.
 *
 * Usage:
 *   const { getDb } = require('./database/db');
 *   const db = await getDb();
 *   const result = db.exec('SELECT 1');
 */
let _db = null;

async function getDb() {
  if (_db) return _db;

  const SQL = await initSqlJs();

  // Load existing database file if it exists, otherwise start fresh
  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    _db = new SQL.Database(fileBuffer);
    console.log(`[DB] SQLite loaded from ${DB_PATH}`);
  } else {
    _db = new SQL.Database();
    console.log(`[DB] SQLite created in-memory (will persist to ${DB_PATH} on save)`);
  }

  return _db;
}

/**
 * Persist the in-memory database back to disk.
 * Call this after any write operation to ensure data is not lost on restart.
 */
function saveDb() {
  if (!_db) return;
  const data = _db.export();
  const buffer = Buffer.from(data);
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  fs.writeFileSync(DB_PATH, buffer);
}

module.exports = { getDb, saveDb };
