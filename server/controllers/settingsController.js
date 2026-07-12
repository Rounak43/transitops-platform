/**
 * controllers/settingsController.js
 *
 * Handles user settings serialization and storage.
 */

'use strict';

const { db } = require('../database/db');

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

const DEFAULT_SETTINGS = {
  notifications: {
    email: true,
    maintenance: true,
    trip: true,
    fuel: false,
    expense: true
  },
  appPreferences: {
    currency: 'INR',
    dateFormat: 'DD/MM/YYYY',
    timezone: 'IST',
    autoRefresh: true,
    refreshInterval: 30
  }
};

// GET /api/settings
const getSettings = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRow = await dbGet('SELECT settings FROM Users WHERE id = ?', [userId]);

    if (!userRow) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    let settings = DEFAULT_SETTINGS;
    if (userRow.settings) {
      try {
        settings = JSON.parse(userRow.settings);
      } catch (e) {
        console.warn('[SETTINGS] Settings parsing failed, using defaults:', e.message);
      }
    }

    return res.status(200).json({
      success: true,
      data: settings
    });
  } catch (err) {
    console.error('[SETTINGS] getSettings error:', err.message);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

// PUT /api/settings
const updateSettings = async (req, res) => {
  try {
    const userId = req.user.id;
    const { notifications, appPreferences } = req.body;

    if (!notifications || !appPreferences) {
      return res.status(400).json({
        success: false,
        message: 'Notifications and appPreferences configurations are required.'
      });
    }

    const settingsObj = { notifications, appPreferences };
    const settingsStr = JSON.stringify(settingsObj);

    await dbRun('UPDATE Users SET settings = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [
      settingsStr,
      userId
    ]);

    return res.status(200).json({
      success: true,
      message: 'Settings updated successfully.',
      data: settingsObj
    });
  } catch (err) {
    console.error('[SETTINGS] updateSettings error:', err.message);
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

module.exports = {
  getSettings,
  updateSettings
};
