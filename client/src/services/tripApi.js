/**
 * services/tripApi.js
 *
 * API functions for the Trip module.
 */

import api from './api';

/**
 * Fetch all trips.
 */
export const getAllTrips = () => {
  return api.get('/trips');
};

/**
 * Fetch a single trip by ID.
 */
export const getTripById = (id) => {
  return api.get(`/trips/${id}`);
};

/**
 * Create a new trip.
 */
export const createTrip = (tripData) => {
  return api.post('/trips', tripData);
};

/**
 * Update an existing trip.
 */
export const updateTrip = (id, tripData) => {
  return api.put(`/trips/${id}`, tripData);
};

/**
 * Delete a trip by ID.
 */
export const deleteTrip = (id) => {
  return api.delete(`/trips/${id}`);
};
