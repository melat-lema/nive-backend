// backend/controllers/Expense.controller.js
const expenseService = require('../services/Expense.service');

async function getExpenseStats(req, res) {
    try {
        const user_id = req.user.id;
        const stats = await expenseService.getExpenseStats(user_id);
        res.json({ data: stats });
    } catch (error) {
        console.error('Error fetching expense stats:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
}

async function getRecentTransactions(req, res) {
    try {
        const user_id = req.user.id;
        const transactions = await expenseService.getRecentTransactions(user_id);
        res.json({ data: transactions });
    } catch (error) {
        console.error('Error fetching recent transactions:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
}

async function createExpense(req, res) {
    try {
        const user_id = req.user.id;
        const expenseData = {
            title: req.body.title,
            amount: parseFloat(req.body.amount),
            category: req.body.category,
            subcategory: req.body.subcategory || null,
            description: req.body.description || null,
            occurred_on: req.body.occurred_on || new Date().toISOString().split('T')[0],
            is_recurring: req.body.is_recurring === 'true',
            recurrence_pattern: req.body.recurrence_pattern || null
        };

        const expense = await expenseService.createExpense(expenseData, user_id);
        res.status(201).json({ message: 'Expense added successfully', data: expense });
    } catch (error) {
        console.error('Error creating expense:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
}
async function setBudget(req, res) {
    try {
        const user_id = req.user.id;
        const { amount } = req.body;
        
        if (!amount || amount <= 0) {
            return res.status(400).json({ message: 'Budget amount must be greater than 0' });
        }

        const budget = await expenseService.setBudget(user_id, amount);
        res.json({ message: 'Budget updated successfully', data: budget });
    } catch (error) {
        console.error('Error setting budget:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
}
module.exports = {
    getExpenseStats,
    getRecentTransactions,
    createExpense,
    setBudget
};