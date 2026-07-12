/**
 * controllers/expenseController.js
 *
 * Responsibility: Parse incoming request inputs and return standard status/payload responses for Expenses.
 *
 * Delegates SQLite CRUD query executions to expenseService.
 */

'use strict';

const expenseService = require('../services/expenseService');

/**
 * GET /api/expenses
 * Retrieves a list of all expense records.
 */
const getAllExpenses = async (req, res) => {
  try {
    const expenses = await expenseService.getAllExpenses();
    res.status(200).json({
      success: true,
      count: expenses.length,
      data: expenses
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Internal Server Error'
    });
  }
};

/**
 * GET /api/expenses/:id
 * Retrieves a single expense record by ID.
 */
const getExpenseById = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid expense ID format.'
      });
    }

    const expense = await expenseService.getExpenseById(id);
    if (!expense) {
      return res.status(404).json({
        success: false,
        message: `Expense with ID ${id} not found.`
      });
    }

    res.status(200).json({
      success: true,
      data: expense
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Internal Server Error'
    });
  }
};

/**
 * POST /api/expenses
 * Creates and stores a new expense record.
 */
const createExpense = async (req, res) => {
  try {
    const newExpense = await expenseService.createExpense(req.body);
    res.status(201).json({
      success: true,
      message: 'Expense created successfully.',
      data: newExpense
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Internal Server Error'
    });
  }
};

/**
 * PUT /api/expenses/:id
 * Updates an existing expense record.
 */
const updateExpense = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid expense ID format.'
      });
    }

    const updatedExpense = await expenseService.updateExpense(id, req.body);
    res.status(200).json({
      success: true,
      message: 'Expense updated successfully.',
      data: updatedExpense
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Internal Server Error'
    });
  }
};

/**
 * DELETE /api/expenses/:id
 * Deletes an expense record by ID.
 */
const deleteExpense = async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid expense ID format.'
      });
    }

    await expenseService.deleteExpense(id);
    res.status(200).json({
      success: true,
      message: `Expense with ID ${id} deleted successfully.`
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Internal Server Error'
    });
  }
};

module.exports = {
  getAllExpenses,
  getExpenseById,
  createExpense,
  updateExpense,
  deleteExpense
};
