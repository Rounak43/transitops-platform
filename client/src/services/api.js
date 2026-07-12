/**
 * services/api.js
 *
 * Axios instance pre-configured for the TransitOps API.
 *
 * All API calls in the application should import this instance instead of
 * using axios directly — this ensures the base URL and common headers are
 * always applied consistently.
 *
 * Usage:
 *   import api from '@/services/api';
 *   const response = await api.get('/vehicles');
 */

import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 seconds
});

// ── Request Interceptor ───────────────────────────────────────────────────────
// Attach auth token to every request once authentication is implemented.
api.interceptors.request.use(
  (config) => {
    // TODO: Attach Bearer token when auth is ready
    // const token = localStorage.getItem('token');
    // if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error),
);

// ── Response Interceptor ──────────────────────────────────────────────────────
// Global error handling — log 401s, network errors, etc.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const { status } = error.response;

      // TODO: Handle 401 — redirect to login / clear auth state
      if (status === 401) {
        console.warn('[API] Unauthorised — redirect to login');
      }

      // TODO: Handle 500 — show global error toast
      if (status >= 500) {
        console.error('[API] Server error:', error.response.data);
      }
    } else if (error.request) {
      console.error('[API] Network error — no response received');
    }

    return Promise.reject(error);
  },
);

export default api;
