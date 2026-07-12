/**
 * services/vehicleApi.js
 *
 * API functions for the Vehicle module.
 */

import api from './api';

/**
 * Fetch all vehicles.
 */
export const getAllVehicles = () => {
  return api.get('/vehicles');
};

/**
 * Fetch a single vehicle by ID.
 */
export const getVehicleById = (id) => {
  return api.get(`/vehicles/${id}`);
};

/**
 * Create a new vehicle record.
 */
export const createVehicle = (vehicleData) => {
  return api.post('/vehicles', vehicleData);
};

/**
 * Update an existing vehicle record.
 */
export const updateVehicle = (id, vehicleData) => {
  return api.put(`/vehicles/${id}`, vehicleData);
};

/**
 * Delete a vehicle record by ID.
 */
export const deleteVehicle = (id) => {
  return api.delete(`/vehicles/${id}`);
};
