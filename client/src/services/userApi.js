/**
 * services/userApi.js
 *
 * User management API calls (Fleet Manager only).
 */

import api from './api';

export const userApi = {
  /** GET /api/users?search=&role=&status= */
  getAll: (params = {}) => api.get('/users', { params }),

  /** GET /api/users/:id */
  getById: (id) => api.get(`/users/${id}`),

  /** POST /api/users */
  create: (data) => api.post('/users', data),

  /** PUT /api/users/:id */
  update: (id, data) => api.put(`/users/${id}`, data),

  /** DELETE /api/users/:id */
  delete: (id) => api.delete(`/users/${id}`),

  /** PUT /api/users/:id/reset-password */
  resetPassword: (id, newPassword) =>
    api.put(`/users/${id}/reset-password`, { newPassword }),

  /** GET /api/users/roles — list available roles for dropdowns */
  getRoles: () => api.get('/users/roles'),
};

export default userApi;
