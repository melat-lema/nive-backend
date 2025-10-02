const conn = require('../config/db.config');

async function createBook(bookData, userId) {
  const query = `
    INSERT INTO books (
      user_id, title, author, genre, started_at, finished_at,
      rating, current_page, total_pages, status, notes,
      file_path, mime_type
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
    RETURNING *
  `;

  const values = [
    userId,
    bookData.title,
    bookData.author,
    bookData.genre || null,
    bookData.started_at ? new Date(bookData.started_at) : null,
    bookData.finished_at ? new Date(bookData.finished_at) : null,
    bookData.rating ? parseInt(bookData.rating, 10) : null,
    parseInt(bookData.current_page, 10) || 0,
    parseInt(bookData.total_pages, 10) || null,
    bookData.status,
    bookData.notes || null,
    bookData.filePath,
    bookData.mimeType
  ];

  try {
    console.log("📥 Inserting book with values:", values);
    const rows = await conn.query(query, values);
    console.log("✅ Insert result:", rows);
    return rows[0];
  } catch (err) {
    console.error("💥 Error in createBook query:", err);
    throw err;
  }
}

async function getBooks(userId) {
  const rows = await conn.query(
    'SELECT * FROM books WHERE user_id = $1 ORDER BY created_at DESC',
    [userId]
  );
  return rows;
}

async function getBookStats(user_id) {
  try {
    // Count books that are NOT finished (reading, planned, etc.)
    const readingResult = await conn.query(
      `SELECT COUNT(*) as count FROM books WHERE user_id=$1 AND status != 'finished'`,
      [user_id]
    );
    const currentlyReading = parseInt(readingResult?.[0]?.count || 0, 10);

    // Count books finished this year
    const completedResult = await conn.query(
      `SELECT COUNT(*) as count FROM books 
       WHERE user_id=$1 AND status='finished' 
       AND EXTRACT(YEAR FROM finished_at)=EXTRACT(YEAR FROM NOW())`,
      [user_id]
    );
    const completedThisYear = parseInt(completedResult?.[0]?.count || 0, 10);

    const goalTarget = 12;
    const goalProgress = completedThisYear;
    const goalPercentage = Math.round((goalProgress / goalTarget) * 100);

    return {
      currently_reading: currentlyReading,
      completed_this_year: completedThisYear,
      reading_goal: {
        percentage: goalPercentage,
        progress: goalProgress,
        target: goalTarget
      }
    };
  } catch (err) {
    console.error('💥 Error in getBookStats:', err);
    return {
      currently_reading: 0,
      completed_this_year: 0,
      reading_goal: {
        percentage: 0,
        progress: 0,
        target: 1
      }
    };
  }
}
async function getBookById(bookId, userId) {
  const rows = await conn.query(
    'SELECT * FROM books WHERE id = $1 AND user_id = $2',
    [bookId, userId]
  );
  return rows[0];
}
async function updateProgress(bookId, userId, currentPage) {
  const [book] = await conn.query(
    `SELECT total_pages FROM books WHERE id=$1 AND user_id=$2`,
    [bookId, userId]
  );

  if (!book) {
    throw new Error('Book not found');
  }

  let status = 'reading';
  let finished_at = null;
  let clampedCurrentPage = Math.max(0, parseInt(currentPage, 10) || 0);

  // Clamp current_page to valid range [0, total_pages]
  if (book.total_pages !== null && book.total_pages > 0) {
    clampedCurrentPage = Math.min(clampedCurrentPage, book.total_pages);
    
    // Check if book should be marked as finished
    if (clampedCurrentPage >= book.total_pages) {
      status = 'finished';
      finished_at = new Date();
    }
  } else {
    // If total_pages is null/0, we can't determine finished status
    // Keep as reading, but clamp to reasonable max (e.g., 9999)
    clampedCurrentPage = Math.min(clampedCurrentPage, 9999);
  }

  const [updated] = await conn.query(
    `UPDATE books 
     SET current_page=$1, status=$2, finished_at=$3
     WHERE id=$4 AND user_id=$5
     RETURNING *`,
    [clampedCurrentPage, status, finished_at, bookId, userId]
  );

  return updated;
}

module.exports = {
  createBook,
  getBooks,
  getBookStats,
  getBookById,
  updateProgress
};