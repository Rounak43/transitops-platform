/**
 * services/driverApi.js
 *
 * API functions for the Driver module.
 */

import api from './api';

/**
 * Fetch all drivers.
 */
export const getAllDrivers = () => {
  return api.get('/drivers');
};

/**
 * Fetch a single driver by ID.
 */
export const getDriverById = (id) => {
  return api.get(`/drivers/${id}`);
};

/**
 * Create a new driver record.
 */
export const createDriver = (driverData) => {
  return api.post('/drivers', driverData);
};

/**
 * Update an existing driver record.
 */
export const updateDriver = (id, driverData) => {
  return api.put(`/drivers/${id}`, driverData);
};

/**
 * Delete a driver record by ID.
 */
export const deleteDriver = (id) => {
  return api.delete(`/drivers/${id}`);
};
