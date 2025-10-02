// backend/services/Insight.service.js
const conn = require('../config/db.config');
// backend/services/Insight.service.js
async function getInsightStats(user_id) {
    try {
        // Get actual activity score based on recent activity
        const activityResult = await conn.query(
            `SELECT 
                COUNT(*) as total_activities,
                COUNT(CASE WHEN created_at >= NOW() - INTERVAL '7 days' THEN 1 END) as weekly_activities
             FROM (
                SELECT created_at FROM music_tracks WHERE user_id = $1
                UNION ALL
                SELECT created_at FROM books WHERE user_id = $1  
                UNION ALL
                SELECT created_at FROM expenses WHERE user_id = $1
                UNION ALL
                SELECT created_at FROM notes WHERE user_id = $1
                UNION ALL
                SELECT created_at FROM goals WHERE user_id = $1
             ) as all_activities`,
            [user_id]
        );
        
        const totalActivities = parseInt(activityResult[0].total_activities || 0);
        const weeklyActivities = parseInt(activityResult[0].weekly_activities || 0);
        const activityScore = totalActivities > 0 ? Math.min(100, Math.round((weeklyActivities / 7) * 10)) : 0;
        const activityChange = weeklyActivities > 0 ? Math.round(((weeklyActivities - (totalActivities - weeklyActivities)) / (totalActivities - weeklyActivities || 1)) * 100) : 0;

        // Get most active day (simplified - you'd need more complex logic for this)
        const mostActiveDay = 'Tuesday'; // This requires more complex date analysis

        // Get current streak (simplified)
        const streakResult = await conn.query(
            `SELECT COUNT(DISTINCT DATE(created_at)) as streak_days
             FROM (
                SELECT created_at FROM music WHERE user_id = $1 AND created_at >= NOW() - INTERVAL '30 days'
                UNION
                SELECT created_at FROM books WHERE user_id = $1 AND created_at >= NOW() - INTERVAL '30 days'
                UNION  
                SELECT created_at FROM expenses WHERE user_id = $1 AND created_at >= NOW() - INTERVAL '30 days'
                UNION
                SELECT created_at FROM notes WHERE user_id = $1 AND created_at >= NOW() - INTERVAL '30 days'
             ) as recent_activities`,
            [user_id]
        );
        const streakDays = parseInt(streakResult[0].streak_days || 0);

        // Get productivity rate (goals completed / total goals)
        const goalsResult = await conn.query(
            `SELECT 
                COUNT(CASE WHEN status = 'completed' THEN 1 END) as completed,
                COUNT(*) as total
             FROM goals WHERE user_id = $1`,
            [user_id]
        );
        const completedGoals = parseInt(goalsResult[0].completed || 0);
        const totalGoals = parseInt(goalsResult[0].total || 1);
        const productivityRate = Math.round((completedGoals / totalGoals) * 100);

        // Get activity distribution percentages
        const musicCount = await conn.query('SELECT COUNT(*) as count FROM music WHERE user_id = $1', [user_id]);
        const booksCount = await conn.query('SELECT COUNT(*) as count FROM books WHERE user_id = $1', [user_id]);
        const expensesCount = await conn.query('SELECT COUNT(*) as count FROM expenses WHERE user_id = $1', [user_id]);
        const notesCount = await conn.query('SELECT COUNT(*) as count FROM notes WHERE user_id = $1', [user_id]);
        
        const music = parseInt(musicCount[0].count || 0);
        const books = parseInt(booksCount[0].count || 0);
        const expenses = parseInt(expensesCount[0].count || 0);
        const notes = parseInt(notesCount[0].count || 0);
        const total = music + books + expenses + notes;
        
        const musicPercentage = total > 0 ? Math.round((music / total) * 100) : 25;
        const booksPercentage = total > 0 ? Math.round((books / total) * 100) : 25;
        const expensesPercentage = total > 0 ? Math.round((expenses / total) * 100) : 25;
        const notesPercentage = total > 0 ? Math.round((notes / total) * 100) : 25;

        return {
            activity_score: activityScore,
            activity_change: activityChange,
            most_active_day: mostActiveDay,
            streak_days: streakDays,
            productivity_rate: productivityRate,
            music_percentage: musicPercentage,
            books_percentage: booksPercentage,
            expenses_percentage: expensesPercentage,
            notes_percentage: notesPercentage
        };
    } catch (err) {
        console.error('💥 Error in getInsightStats:', err);
        // Return zeros instead of mock data
        return {
            activity_score: 0,
            activity_change: 0,
            most_active_day: 'N/A',
            streak_days: 0,
            productivity_rate: 0,
            music_percentage: 0,
            books_percentage: 0,
            expenses_percentage: 0,
            notes_percentage: 0
        };
    }
}
async function getAllInsights(user_id) {
    // In a real app, this would query the database
    // For now, return mock data
    return [
        {
            id: 1,
            user_id: user_id,
            type: 'music',
            title: 'Music Discovery Pattern',
            description: 'You tend to log more music on weekends. Consider exploring new genres during weekdays to diversify your listening habits.',
            severity: 'info',
            generated_at: new Date().toISOString(),
            expires_at: null,
            is_read: false,
            metadata: {}
        },
        {
            id: 2,
            user_id: user_id,
            type: 'books',
            title: 'Reading Progress',
            description: 'Great progress on your reading goal! You\'re 80% complete. Keep up the momentum to finish 3 more books by year-end.',
            severity: 'success',
            generated_at: new Date().toISOString(),
            expires_at: null,
            is_read: false,
            metadata: {}
        },
        {
            id: 3,
            user_id: user_id,
            type: 'expenses',
            title: 'Budget Alert',
            description: 'You\'ve spent 83% of your monthly budget. Consider reviewing your grocery and entertainment expenses for the rest of the month.',
            severity: 'warning',
            generated_at: new Date().toISOString(),
            expires_at: null,
            is_read: false,
            metadata: {}
        },
        {
            id: 4,
            user_id: user_id,
            type: 'goals',
            title: 'Goal Achievement',
            description: 'You have 2 overdue goals. Consider breaking them into smaller tasks or adjusting deadlines to maintain momentum.',
            severity: 'warning',
            generated_at: new Date().toISOString(),
            expires_at: null,
            is_read: false,
            metadata: {}
        }
    ];
}

module.exports = {
    getInsightStats,
    getAllInsights
};