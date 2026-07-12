/**
 * services/dashboardApi.js
 *
 * API functions for the Dashboard statistics.
 */

import api from './api';

/**
 * Fetch compiled dashboard metrics.
 */
export const getDashboardStats = () => {
  return api.get('/dashboard');
};
