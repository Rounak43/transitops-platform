/**
 * utils/index.js
 *
 * Pure utility functions shared across the React application.
 * Keep these functions side-effect free and well-named.
 *
 * Add domain-specific utils in separate files as the project grows:
 *   utils/dateUtils.js
 *   utils/formatUtils.js
 *   utils/validationUtils.js
 */

/**
 * Capitalise the first letter of a string.
 * @param {string} str
 * @returns {string}
 */
export const capitalise = (str = '') =>
  str.charAt(0).toUpperCase() + str.slice(1);

/**
 * Format a number as a currency string.
 * @param {number} amount
 * @param {string} currency  ISO 4217 currency code (default 'USD')
 * @returns {string}
 */
export const formatCurrency = (amount, currency = 'USD') =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount);

/**
 * Truncate a string to a maximum length and append ellipsis.
 * @param {string} str
 * @param {number} maxLength
 * @returns {string}
 */
export const truncate = (str = '', maxLength = 50) =>
  str.length > maxLength ? `${str.slice(0, maxLength)}…` : str;
