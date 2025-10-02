const bookService = require('../services/Book.service');

async function getBooks(req, res) {
    try {
        const user_id = req.user.id;
        const books = await bookService.getBooks(user_id);
        res.json({ data: books });
    } catch (error) {
        console.error('Error fetching books:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
}

async function getBookStats(req, res) {
    try {
        const user_id = req.user.id;
        const stats = await bookService.getBookStats(user_id);
        res.json({ data: stats });
    } catch (error) {
        console.error('Error fetching book stats:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
}

async function createBook(req, res) {
    if (!req.file) {
        return res.status(400).json({ message: 'No file uploaded.' });
    }

    try {
        const user_id = req.user.id;
        const bookData = {
            title: req.body.title,
            author: req.body.author,
            genre: req.body.genre,
            status: req.body.status,
            started_at: req.body.started_at,
            finished_at: req.body.finished_at,
            rating: req.body.rating,
            current_page: req.body.current_page,
            total_pages: req.body.total_pages,
            notes: req.body.notes,
            filePath: `/uploads/${req.file.filename}`,
            mimeType: req.file.mimetype
        };

        const book = await bookService.createBook(bookData, user_id);
        res.status(201).json({ message: 'Book added successfully', data: book });
    } catch (error) {
        console.error('Error creating book:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
}

async function getBookById(req, res) {
    try {
        const { id } = req.params;
        const user_id = req.user.id;

        const book = await bookService.getBookById(id, user_id);
        if (!book) {
            return res.status(404).json({ message: 'Book not found or access denied' });
        }

        res.json({ data: book });
    } catch (error) {
        console.error('Error fetching book by ID:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
}

async function updateBookProgress(req, res) {
  try {
    const { bookId } = req.params;
    const { current_page } = req.body;
    const user_id = req.user.id;

    // Parse current_page as integer
    const currentPageInt = parseInt(current_page, 10);
    if (isNaN(currentPageInt)) {
      return res.status(400).json({ message: 'Invalid current_page value' });
    }

    const updatedBook = await bookService.updateProgress(bookId, user_id, currentPageInt);

    if (!updatedBook) {
      return res.status(404).json({ message: 'Book not found or access denied' });
    }

    res.json({ data: updatedBook });
  } catch (error) {
    console.error('Error updating book progress:', error);
    res.status(500).json({ message: 'Internal server error' });
  }

}




module.exports = {
    getBooks,
    getBookStats,
    createBook,
    getBookById,
    updateBookProgress

};
