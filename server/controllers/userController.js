/**
 * controllers/userController.js
 *
 * Handles User management CRUD — only accessible by Fleet Manager.
 */

'use strict';

const bcrypt = require('bcryptjs');
const { db } = require('../database/db');

const SALT_ROUNDS = 10;

// ── DB Helpers ────────────────────────────────────────────────────────────────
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

// ── GET /api/users ─────────────────────────────────────────────────────────────
const getAllUsers = async (req, res) => {
  try {
    const { search, role, status } = req.query;

    let sql = `
      SELECT u.id, u.name, u.email, u.role_id, u.status, u.created_at, u.updated_at,
             r.name AS role
      FROM Users u
      JOIN Roles r ON u.role_id = r.id
      WHERE 1=1
    `;
    const params = [];

    if (search) {
      sql += ` AND (u.name LIKE ? OR u.email LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`);
    }
    if (role) {
      sql += ` AND r.name = ?`;
      params.push(role);
    }
    if (status) {
      sql += ` AND u.status = ?`;
      params.push(status);
    }

    sql += ` ORDER BY u.created_at DESC`;

    const users = await dbAll(sql, params);
    return res.status(200).json({ success: true, count: users.length, data: users });
  } catch (err) {
    console.error('[USERS] getAllUsers error:', err.message);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

// ── GET /api/users/:id ────────────────────────────────────────────────────────
const getUserById = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ success: false, message: 'Invalid user ID.' });

    const user = await dbGet(
      `SELECT u.id, u.name, u.email, u.role_id, u.status, u.created_at, u.updated_at,
              r.name AS role
       FROM Users u
       JOIN Roles r ON u.role_id = r.id
       WHERE u.id = ?`,
      [id]
    );

    if (!user) return res.status(404).json({ success: false, message: `User ${id} not found.` });
    return res.status(200).json({ success: true, data: user });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

// ── POST /api/users ───────────────────────────────────────────────────────────
const createUser = async (req, res) => {
  try {
    const { name, email, password, role_id, status = 'Active', driver } = req.body;

    // Validation
    if (!name || !email || !password || !role_id) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, password, and role are required.'
      });
    }

    // Check email uniqueness
    const existing = await dbGet('SELECT id FROM Users WHERE email = ?', [email.toLowerCase().trim()]);
    if (existing) {
      return res.status(409).json({ success: false, message: 'Email already in use.' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    // Resolve role name
    const roleRow = await dbGet('SELECT name FROM Roles WHERE id = ?', [role_id]);
    if (!roleRow) return res.status(400).json({ success: false, message: 'Invalid role.' });

    let newUserId;
    let newDriverId = null;

    // If role is Driver, optionally create or link driver profile in a transaction
    if (roleRow.name === 'Driver' && driver) {
      await new Promise((resolve, reject) => {
        db.serialize(() => {
          db.run('BEGIN TRANSACTION;');

          // Insert User
          db.run(
            `INSERT INTO Users (name, email, password, role_id, status) VALUES (?, ?, ?, ?, ?)`,
            [name.trim(), email.toLowerCase().trim(), hashedPassword, role_id, status],
            function (err) {
              if (err) { db.run('ROLLBACK;'); return reject(err); }
              newUserId = this.lastID;

              if (driver.action === 'create') {
                // Create new driver profile
                const { license_number, license_category, license_expiry_date, contact_number, safety_score = 100, driverStatus = 'Available' } = driver;
                db.run(
                  `INSERT INTO Drivers (name, license_number, license_category, license_expiry_date, contact_number, safety_score, status)
                   VALUES (?, ?, ?, ?, ?, ?, ?)`,
                  [name.trim(), license_number, license_category, license_expiry_date, contact_number || null, safety_score, driverStatus],
                  function (err2) {
                    if (err2) { db.run('ROLLBACK;'); return reject(err2); }
                    newDriverId = this.lastID;
                    db.run('COMMIT;', (err3) => {
                      if (err3) { db.run('ROLLBACK;'); return reject(err3); }
                      resolve();
                    });
                  }
                );
              } else {
                // Link to existing driver (driver.driver_id)
                newDriverId = driver.driver_id || null;
                db.run('COMMIT;', (err2) => {
                  if (err2) { db.run('ROLLBACK;'); return reject(err2); }
                  resolve();
                });
              }
            }
          );
        });
      });
    } else {
      // Regular user creation
      const result = await dbRun(
        `INSERT INTO Users (name, email, password, role_id, status) VALUES (?, ?, ?, ?, ?)`,
        [name.trim(), email.toLowerCase().trim(), hashedPassword, role_id, status]
      );
      newUserId = result.lastID;
    }

    const newUser = await dbGet(
      `SELECT u.id, u.name, u.email, u.role_id, u.status, u.created_at,
              r.name AS role
       FROM Users u JOIN Roles r ON u.role_id = r.id
       WHERE u.id = ?`,
      [newUserId]
    );

    return res.status(201).json({
      success: true,
      message: 'User created successfully.',
      data: newUser,
      driverId: newDriverId
    });
  } catch (err) {
    console.error('[USERS] createUser error:', err.message);
    if (err.message.includes('UNIQUE constraint')) {
      return res.status(409).json({ success: false, message: 'Email or license number already exists.' });
    }
    return res.status(500).json({ success: false, message: err.message || 'Internal server error.' });
  }
};

// ── PUT /api/users/:id ────────────────────────────────────────────────────────
const updateUser = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ success: false, message: 'Invalid user ID.' });

    const { name, email, role_id, status } = req.body;

    if (!name && !email && !role_id && !status) {
      return res.status(400).json({ success: false, message: 'No fields provided to update.' });
    }

    const existing = await dbGet('SELECT id FROM Users WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ success: false, message: 'User not found.' });

    const fields = [];
    const params = [];

    if (name)    { fields.push('name = ?');    params.push(name.trim()); }
    if (email)   { fields.push('email = ?');   params.push(email.toLowerCase().trim()); }
    if (role_id) { fields.push('role_id = ?'); params.push(role_id); }
    if (status)  { fields.push('status = ?');  params.push(status); }

    fields.push('updated_at = CURRENT_TIMESTAMP');
    params.push(id);

    await dbRun(`UPDATE Users SET ${fields.join(', ')} WHERE id = ?`, params);

    const updated = await dbGet(
      `SELECT u.id, u.name, u.email, u.role_id, u.status, u.created_at, u.updated_at,
              r.name AS role
       FROM Users u JOIN Roles r ON u.role_id = r.id WHERE u.id = ?`,
      [id]
    );

    return res.status(200).json({ success: true, message: 'User updated successfully.', data: updated });
  } catch (err) {
    if (err.message.includes('UNIQUE constraint')) {
      return res.status(409).json({ success: false, message: 'Email already in use.' });
    }
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

// ── DELETE /api/users/:id ─────────────────────────────────────────────────────
const deleteUser = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ success: false, message: 'Invalid user ID.' });

    // Prevent self-deletion
    if (req.user && req.user.id === id) {
      return res.status(400).json({ success: false, message: 'Cannot delete your own account.' });
    }

    const existing = await dbGet('SELECT id FROM Users WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ success: false, message: 'User not found.' });

    await dbRun('DELETE FROM Users WHERE id = ?', [id]);
    return res.status(200).json({ success: true, message: `User ${id} deleted successfully.` });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

// ── PUT /api/users/:id/reset-password ─────────────────────────────────────────
const resetPassword = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ success: false, message: 'Invalid user ID.' });

    const { newPassword } = req.body;
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
    }

    const existing = await dbGet('SELECT id FROM Users WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ success: false, message: 'User not found.' });

    const hashed = await bcrypt.hash(newPassword, SALT_ROUNDS);
    await dbRun('UPDATE Users SET password = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [hashed, id]);

    return res.status(200).json({ success: true, message: 'Password reset successfully.' });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

// ── GET /api/users/roles ──────────────────────────────────────────────────────
const getRoles = async (req, res) => {
  try {
    const roles = await dbAll('SELECT id, name FROM Roles ORDER BY name', []);
    return res.status(200).json({ success: true, data: roles });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

module.exports = { getAllUsers, getUserById, createUser, updateUser, deleteUser, resetPassword, getRoles };
