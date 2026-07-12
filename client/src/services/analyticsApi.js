/**
 * services/analyticsApi.js
 *
 * API functions for the Analytics statistics.
 */

import api from './api';

/**
 * Fetch compiled business intelligence analytics metrics.
 */
export const getAnalyticsStats = () => {
  return api.get('/analytics');
};
