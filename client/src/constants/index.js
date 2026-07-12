/**
 * constants/index.js
 *
 * Application-wide constants.
 *
 * Guidelines:
 *   - Add only values that are used in more than one place.
 *   - Keep environment-specific values in .env, not here.
 *   - Group related constants together with a comment header.
 */

// ── API ───────────────────────────────────────────────────────────────────────
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

// ── Pagination ────────────────────────────────────────────────────────────────
export const DEFAULT_PAGE_SIZE = 20;

// ── Date Formats ──────────────────────────────────────────────────────────────
export const DATE_FORMAT      = 'DD/MM/YYYY';
export const DATETIME_FORMAT  = 'DD/MM/YYYY HH:mm';

// ── Vehicle Status ────────────────────────────────────────────────────────────
export const VEHICLE_STATUS = {
  ACTIVE:      'active',
  INACTIVE:    'inactive',
  MAINTENANCE: 'maintenance',
};

// ── Trip Status ───────────────────────────────────────────────────────────────
export const TRIP_STATUS = {
  SCHEDULED:   'scheduled',
  IN_PROGRESS: 'in_progress',
  COMPLETED:   'completed',
  CANCELLED:   'cancelled',
};
