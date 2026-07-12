/**
 * services/authApi.js
 *
 * Authentication API calls.
 */

import api from './api';

export const authApi = {
  /**
   * POST /api/auth/login
   * @param {string} email
   * @param {string} password
   */
  login: (email, password) =>
    api.post('/auth/login', { email, password }),

  /**
   * GET /api/auth/profile
   * Returns the current authenticated user's profile.
   */
  getProfile: () =>
    api.get('/auth/profile'),

  /**
   * POST /api/auth/logout
   */
  logout: () =>
    api.post('/auth/logout'),
};

export default authApi;
