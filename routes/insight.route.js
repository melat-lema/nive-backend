// backend/routes/insight.routes.js
const express = require('express');
const router = express.Router();
const insightController = require('../controllers/Insight.controller');
const { authenticateToken } = require('../middlewares/auth');

// Apply authentication middleware to all routes in this file
router.use(authenticateToken);

// GET /api/insights/stats - Get insight statistics
router.get('/stats', insightController.getInsightStats);

// GET /api/insights - Get all insights
router.get('/', insightController.getAllInsights);

module.exports = router;