/**
 * controllers/authController.js
 *
 * Handles authentication — login, profile retrieval.
 */

'use strict';

const bcrypt = require('bcryptjs');
const jwt    = require('jsonwebtoken');
const { db } = require('../database/db');

const JWT_SECRET  = process.env.JWT_SECRET  || 'transitops-jwt-secret-2024';
const JWT_EXPIRES = process.env.JWT_EXPIRES || '24h';

// ── Helper: DB get wrapped in Promise ─────────────────────────────────────────
function dbGet(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) return reject(err);
      resolve(row);
    });
  });
}

/**
 * POST /api/auth/login
 * Body: { email, password }
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.'
      });
    }

    // Fetch user with role name
    const user = await dbGet(
      `SELECT u.id, u.name, u.email, u.password, u.role_id, u.status,
              r.name AS role
       FROM Users u
       JOIN Roles r ON u.role_id = r.id
       WHERE u.email = ?`,
      [email.toLowerCase().trim()]
    );

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    // Check status
    if (user.status && user.status === 'Inactive') {
      return res.status(403).json({
        success: false,
        message: 'Your account is inactive. Contact Fleet Manager.'
      });
    }

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    // Sign JWT
    const payload = {
      id:      user.id,
      name:    user.name,
      email:   user.email,
      role:    user.role,
      role_id: user.role_id
    };
    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES });
 
    // Update last_login
    db.run("UPDATE Users SET last_login = datetime('now', 'localtime') WHERE id = ?;", [user.id], (err) => {
      if (err) console.error('[AUTH] Failed to update last_login:', err.message);
    });

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      user: {
        id:      user.id,
        name:    user.name,
        email:   user.email,
        role:    user.role,
        role_id: user.role_id
      }
    });
  } catch (err) {
    console.error('[AUTH] Login error:', err.message);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

/**
 * GET /api/auth/profile
 * Requires: authenticate middleware
 */
const getProfile = async (req, res) => {
  try {
    const user = await dbGet(
      `SELECT u.id, u.name, u.email, u.role_id, u.status, u.created_at,
              r.name AS role
       FROM Users u
       JOIN Roles r ON u.role_id = r.id
       WHERE u.id = ?`,
      [req.user.id]
    );

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    return res.status(200).json({ success: true, data: user });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

/**
 * POST /api/auth/logout
 * Client-side token removal is sufficient; this endpoint exists for completeness.
 */
const logout = (req, res) => {
  return res.status(200).json({ success: true, message: 'Logged out successfully.' });
};

module.exports = { login, getProfile, logout };
