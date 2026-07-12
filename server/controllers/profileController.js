/**
 * controllers/profileController.js
 *
 * Handles user profile queries, updates, and password changes.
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

// GET /api/profile
const getProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const profile = await dbGet(
      `SELECT u.id, u.name, u.email, u.status, u.last_login, u.created_at,
              r.name AS role
       FROM Users u
       JOIN Roles r ON u.role_id = r.id
       WHERE u.id = ?`,
      [userId]
    );

    if (!profile) {
      return res.status(404).json({ success: false, message: 'User profile not found.' });
    }

    return res.status(200).json({
      success: true,
      data: profile
    });
  } catch (err) {
    console.error('[PROFILE] getProfile error:', err.message);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

// PUT /api/profile
const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, email } = req.body;

    if (!name || !email) {
      return res.status(400).json({
        success: false,
        message: 'Name and email are required.'
      });
    }

    // Check email uniqueness
    const existing = await dbGet('SELECT id FROM Users WHERE email = ? AND id != ?', [
      email.toLowerCase().trim(),
      userId
    ]);
    if (existing) {
      return res.status(409).json({ success: false, message: 'Email already in use.' });
    }

    // Fetch user before update to get the old name
    const oldUser = await dbGet('SELECT name, role_id FROM Users WHERE id = ?', [userId]);
    if (!oldUser) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    // Update Users table
    await dbRun(
      'UPDATE Users SET name = ?, email = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [name.trim(), email.toLowerCase().trim(), userId]
    );

    // Sync name to Drivers table if role is Driver
    const roleRow = await dbGet('SELECT name FROM Roles WHERE id = ?', [oldUser.role_id]);
    if (roleRow && roleRow.name === 'Driver') {
      await dbRun('UPDATE Drivers SET name = ? WHERE name = ?', [
        name.trim(),
        oldUser.name
      ]);
    }

    const updated = await dbGet(
      `SELECT u.id, u.name, u.email, u.status, u.last_login, u.created_at,
              r.name AS role
       FROM Users u
       JOIN Roles r ON u.role_id = r.id
       WHERE u.id = ?`,
      [userId]
    );

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      data: updated
    });
  } catch (err) {
    console.error('[PROFILE] updateProfile error:', err.message);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

// PUT /api/change-password
const changePassword = async (req, res) => {
  try {
    const userId = req.user.id;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Current password and new password are required.'
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters long.'
      });
    }

    // Fetch current hashed password
    const user = await dbGet('SELECT password FROM Users WHERE id = ?', [userId]);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    // Verify current password
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Incorrect current password.'
      });
    }

    // Hash and save new password
    const hashedPassword = await bcrypt.hash(newPassword, SALT_ROUNDS);
    await dbRun('UPDATE Users SET password = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [
      hashedPassword,
      userId
    ]);

    return res.status(200).json({
      success: true,
      message: 'Password changed successfully.'
    });
  } catch (err) {
    console.error('[PROFILE] changePassword error:', err.message);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

module.exports = {
  getProfile,
  updateProfile,
  changePassword
};
