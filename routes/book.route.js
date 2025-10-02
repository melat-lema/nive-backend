// backend/routes/book.routes.js
const express = require('express');
const router = express.Router();
const bookController = require('../controllers/Book.controller');
const { authenticateToken } = require('../middlewares/auth'); // Ensure auth middleware exists
const upload = require('../config/multer.config'); // Import multer config

// Apply authentication middleware to all routes in this file
router.use(authenticateToken);

// GET /api/books - Get all books for the user
router.get('/', bookController.getBooks);

// GET /api/books/stats - Get book statistics for the user
router.get('/stats', bookController.getBookStats);

// POST /api/books - Upload a new book
// Use `upload.single('file')` middleware to handle the file upload
// It expects the file input field in the form to be named 'file'
router.post('/', upload.single('file'), bookController.createBook);
// Add this route
router.get('/:id', bookController.getBookById);
router.put("/:bookId/progress", bookController.updateBookProgress);

// Optional: Route to get the file content directly
// router.get('/:id/file', bookController.getBookFile);

module.exports = router;