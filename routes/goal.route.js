// backend/routes/goal.routes.js
const express = require('express');
const router = express.Router();
const goalController = require('../controllers/Goal.controller');
const { authenticateToken } = require('../middlewares/auth');

// Apply authentication middleware to all routes in this file
router.use(authenticateToken);

// GET /api/goals/stats - Get goal statistics
router.get('/stats', goalController.getGoalStats);

// GET /api/goals - Get all goals
router.get('/', goalController.getAllGoals);

// POST /api/goals - Create a new goal
router.post('/', goalController.createGoal);
// PUT /api/goals/:id/progress - Update goal progress
router.put('/:id/progress', goalController.updateGoalProgress);
module.exports = router;