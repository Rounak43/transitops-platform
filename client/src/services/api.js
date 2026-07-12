/**
 * services/api.js
 *
 * Pre-configured Axios client for communication with the backend.
 * - Automatically attaches JWT token from localStorage to every request.
 * - Normalizes error objects for consistent handling.
 * - Auto-redirects to /login on 401 Unauthorized.
 */

import axios from 'axios';

const TOKEN_KEY = 'transitops_token';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 seconds
});

// ── Request Interceptor — attach JWT ──────────────────────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response Interceptor ──────────────────────────────────────────────────────
api.interceptors.response.use(
  (response) => {
    // Return the response data body directly (e.g. { success: true, data: ... })
    return response.data;
  },
  (error) => {
    // Handle 401 — clear token and redirect to login
    if (error.response?.status === 401) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem('transitops_user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }

    // Normalize errors to return consistent error messages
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
