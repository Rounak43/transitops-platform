/**
 * services/expenseApi.js
 *
 * API functions for the Expense module.
 */

import api from './api';

/**
 * Fetch all expenses.
 */
export const getAllExpenses = () => {
  return api.get('/expenses');
};

/**
 * Fetch a single expense by ID.
 */
export const getExpenseById = (id) => {
  return api.get(`/expenses/${id}`);
};

/**
 * Create a new expense.
 */
export const createExpense = (expenseData) => {
  return api.post('/expenses', expenseData);
};

/**
 * Update an existing expense.
 */
export const updateExpense = (id, expenseData) => {
  return api.put(`/expenses/${id}`, expenseData);
};

/**
 * Delete an expense by ID.
 */
export const deleteExpense = (id) => {
  return api.delete(`/expenses/${id}`);
};
