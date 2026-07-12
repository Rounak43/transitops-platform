/**
 * services/maintenanceApi.js
 *
 * API functions for the Maintenance module.
 */

import api from './api';

/**
 * Fetch all maintenance records.
 */
export const getAllMaintenance = () => {
  return api.get('/maintenance');
};

/**
 * Fetch a single maintenance record by ID.
 */
export const getMaintenanceById = (id) => {
  return api.get(`/maintenance/${id}`);
};

/**
 * Create a new maintenance record.
 */
export const createMaintenance = (maintenanceData) => {
  return api.post('/maintenance', maintenanceData);
};

/**
 * Update an existing maintenance record.
 */
export const updateMaintenance = (id, maintenanceData) => {
  return api.put(`/maintenance/${id}`, maintenanceData);
};

/**
 * Delete a maintenance record by ID.
 */
export const deleteMaintenance = (id) => {
  return api.delete(`/maintenance/${id}`);
};
