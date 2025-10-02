// backend/routes/note.routes.js
const express = require('express');
const router = express.Router();
const noteController = require('../controllers/Note.controller');
const { authenticateToken } = require('../middlewares/auth');

// Apply authentication middleware to all routes in this file
router.use(authenticateToken);

// GET /api/notes/stats - Get note statistics
router.get('/stats', noteController.getNoteStats);

// GET /api/notes - Get all notes
router.get('/', noteController.getAllNotes);

// POST /api/notes - Create a new note
router.post('/', noteController.createNote);

// PUT /api/notes/:id/toggle-starred - Toggle starred status
router.put('/:id/toggle-starred', noteController.toggleStarred);

module.exports = router;