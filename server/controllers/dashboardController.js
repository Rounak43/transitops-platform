/**
 * controllers/dashboardController.js
 *
 * Responsibility: Handle dashboard requests and return compiled statistics.
 *
 * Delegates database query compiling tasks to dashboardService.
 */

'use strict';

const dashboardService = require('../services/dashboardService');

/**
 * GET /api/dashboard
 * Compiles and returns all dashboard statistics.
 */
const getDashboardStats = async (req, res) => {
  try {
    const stats = await dashboardService.getDashboardStats();
    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Internal Server Error'
    });
  }
};

module.exports = {
  getDashboardStats
};
