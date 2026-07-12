/**
 * services/fuelApi.js
 *
 * API functions for the Fuel module.
 */

import api from './api';

/**
 * Fetch all fuel logs.
 */
export const getAllFuelLogs = () => {
  return api.get('/fuel');
};

/**
 * Fetch a single fuel log by ID.
 */
export const getFuelLogById = (id) => {
  return api.get(`/fuel/${id}`);
};

/**
 * Create a new fuel log.
 */
export const createFuelLog = (fuelData) => {
  return api.post('/fuel', fuelData);
};

/**
 * Update an existing fuel log.
 */
export const updateFuelLog = (id, fuelData) => {
  return api.put(`/fuel/${id}`, fuelData);
};

/**
 * Delete a fuel log by ID.
 */
export const deleteFuelLog = (id) => {
  return api.delete(`/fuel/${id}`);
};
