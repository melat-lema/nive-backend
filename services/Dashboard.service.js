// backend/services/Dashboard.service.js
const conn = require('../config/db.config');

async function getDashboardStats(user_id) {
  try {
    const [musicRes, booksRes, expensesRes, goalsRes] = await Promise.all([
      conn.query('SELECT COUNT(*) AS count FROM music_tracks WHERE user_id = $1', [user_id]),
      conn.query("SELECT COUNT(*) AS count FROM books WHERE user_id = $1 AND status = 'reading'", [user_id]),
      conn.query('SELECT COALESCE(SUM(amount), 0) AS total FROM expenses WHERE user_id = $1', [user_id]),
      conn.query(`
        SELECT 
          COUNT(*) FILTER (WHERE status='completed') AS completed_count,
          COUNT(*) AS total_count
        FROM goals
        WHERE user_id = $1
      `, [user_id])
    ]);

    const music_count = parseInt(musicRes?.[0]?.count ?? 0, 10);
    const books_count = parseInt(booksRes?.[0]?.count ?? 0, 10);
    const expenses_total = parseFloat(expensesRes?.[0]?.total ?? 0);

    const completed = parseInt(goalsRes?.[0]?.completed_count ?? 0, 10);
    const totalGoals = parseInt(goalsRes?.[0]?.total_count ?? 0, 10);
    const goals_completion_rate = totalGoals === 0 ? 0 : Math.round((completed / totalGoals) * 100);

    return { music_count, books_count, expenses_total, goals_completion_rate };

  } catch (err) {
    console.error('💥 Dashboard error:', err);
    return { music_count: 0, books_count: 0, expenses_total: 0, goals_completion_rate: 0 };
  }
}

// backend/services/Dashboard.service.js


async function getRecentActivity(user_id) {
  try {
    // Fetch last 2 books
    const books = await conn.query(
      'SELECT title AS description, created_at FROM books WHERE user_id = $1 ORDER BY created_at DESC LIMIT 2',
      [user_id]
    );

    // Fetch last 2 expenses
    const expenses = await conn.query(
      'SELECT title AS description, created_at FROM expenses WHERE user_id = $1 ORDER BY created_at DESC LIMIT 2',
      [user_id]
    );

    // Fetch last goal
    const goals = await conn.query(
      'SELECT description, created_at FROM goals WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1',
      [user_id]
    );

    // Merge and add type field
    const activities = [
      ...books.map(r => ({ type: 'books', ...r })),
      ...expenses.map(r => ({ type: 'expenses', ...r })),
      ...goals.map(r => ({ type: 'goals', ...r })),
    ];

    // Sort by created_at descending
    activities.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    // Return top 5 recent activities
    return activities.slice(0, 5);
  } catch (error) {
    console.error('Error in getRecentActivity:', error);
    throw error;
  }
}



module.exports = {
    getDashboardStats,
    getRecentActivity
};
