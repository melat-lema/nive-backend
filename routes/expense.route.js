// backend/routes/expense.routes.js
const express = require('express');
const router = express.Router();
const expenseController = require('../controllers/Expense.controller');
const { authenticateToken } = require('../middlewares/auth');

// Apply authentication middleware to all routes in this file
router.use(authenticateToken);

// GET /api/expenses/stats - Get expense statistics
router.get('/stats', expenseController.getExpenseStats);

// GET /api/expenses/recent - Get recent transactions
router.get('/recent', expenseController.getRecentTransactions);

// POST /api/expenses/budget - Set user budget
router.post('/budget', expenseController.setBudget);
// POST /api/expenses - Create a new expense
router.post('/', expenseController.createExpense);

module.exports = router;