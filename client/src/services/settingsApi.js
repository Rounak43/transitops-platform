/**
 * services/settingsApi.js
 *
 * API functions for the Profile and Settings management.
 */

import api from './api';

export const getSettings = () => api.get('/settings');
export const updateSettings = (data) => api.put('/settings', data);
export const getProfile = () => api.get('/profile');
export const updateProfile = (data) => api.put('/profile', data);
export const changePassword = (data) => api.put('/change-password', data);
