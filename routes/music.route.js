// routes/music.routes.js
const express = require('express');
const router = express.Router();
const musicController = require('../controllers/Music.controller');
const { authenticateToken } = require('../middlewares/auth'); // Ensure you have this middleware

// Apply authentication middleware to all routes in this file
router.use(authenticateToken);

router.post('/', musicController.createTrack);
router.get('/', musicController.getTracks);
router.get('/stats', musicController.getStats);

module.exports = router;