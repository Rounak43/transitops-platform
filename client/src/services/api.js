/**
 * services/api.js
 *
 * Pre-configured Axios client for communication with the backend.
 * Uses interceptors to extract data payload directly and normalize error objects.
 */

import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 seconds
});

// ── Response Interceptor ──────────────────────────────────────────────────────
api.interceptors.response.use(
  (response) => {
    // Return the response data body directly (e.g. { success: true, data: ... })
    return response.data;
  },
  (error) => {
    // Normalize errors to return consistent error messages and validation fields
    const responseData = error.response?.data;
    const message = responseData?.message || error.message || 'API request failed';
    const validationErrors = responseData?.errors || null;

    const apiError = new Error(message);
    apiError.statusCode = error.response?.status || 500;
    apiError.errors = validationErrors;

    return Promise.reject(apiError);
  }
);

export default api;
