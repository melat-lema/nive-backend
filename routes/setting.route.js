// backend/routes/setting.routes.js
const express = require('express');
const router = express.Router();
const settingController = require('../controllers/Setting.controller');
const { authenticateToken } = require('../middlewares/auth');

// Apply authentication middleware to all routes in this file
router.use(authenticateToken);

// GET /api/settings/profile - Get user profile
router.get('/profile', settingController.getUserProfile);

// PUT /api/settings/profile - Update user profile
router.put('/profile', settingController.updateUserProfile);

module.exports = router;