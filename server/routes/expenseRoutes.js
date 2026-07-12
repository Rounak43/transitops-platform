/**
 * routes/expenseRoutes.js
 *
 * Responsibility: Map URLs to expense controller actions and wire input validation middleware.
 */

'use strict';

const express = require('express');
const expenseController = require('../controllers/expenseController');
const expenseValidator = require('../validators/expenseValidator');

const router = express.Router();

// GET /api/expenses - List all expenses
router.get('/', expenseController.getAllExpenses);

// GET /api/expenses/:id - Fetch details of a single expense record
router.get('/:id', expenseController.getExpenseById);

// POST /api/expenses - Create new expense (checks vehicle & optional trip references)
router.post('/', expenseValidator.validateCreateExpense, expenseController.createExpense);

// PUT /api/expenses/:id - Update expense record
router.put('/:id', expenseValidator.validateUpdateExpense, expenseController.updateExpense);

// DELETE /api/expenses/:id - Remove expense record
router.delete('/:id', expenseController.deleteExpense);

module.exports = router;
