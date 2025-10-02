// backend/services/Goal.service.js
const conn = require('../config/db.config');

async function getGoalStats(user_id) {
    try {
        // Get active goals
        const activeGoalsResult = await conn.query(
            `SELECT COUNT(*) as count FROM goals WHERE user_id = $1 AND status = 'active'`,
            [user_id]
        );
        const activeGoals = parseInt(activeGoalsResult[0].count || 0, 10);

        // Get completed goals
        const completedGoalsResult = await conn.query(
            `SELECT COUNT(*) as count FROM goals WHERE user_id = $1 AND status = 'completed'`,
            [user_id]
        );
        const completedGoals = parseInt(completedGoalsResult[0].count || 0, 10);

        // Get overdue goals
        const overdueGoalsResult = await conn.query(
            `SELECT COUNT(*) as count FROM goals WHERE user_id = $1 AND status = 'overdue'`,
            [user_id]
        );
        const overdueGoals = parseInt(overdueGoalsResult[0].count || 0, 10);

        // Get success rate
        const totalGoalsResult = await conn.query(
            `SELECT COUNT(*) as count FROM goals WHERE user_id = $1`,
            [user_id]
        );
        const totalGoals = parseInt(totalGoalsResult[0].count || 0, 10);
        const successRate = totalGoals > 0 ? Math.round((completedGoals / totalGoals) * 100) : 0;

        return {
            active_goals: activeGoals,
            completed_goals: completedGoals,
            overdue_goals: overdueGoals,
            success_rate: successRate
        };
    } catch (err) {
        console.error('💥 Error in getGoalStats:', err);
        return {
            active_goals: 0,
            completed_goals: 0,
            overdue_goals: 0,
            success_rate: 0
        };
    }
}

async function getAllGoals(user_id) {
    const rows = await conn.query(
        `SELECT id, title, type, target, progress, deadline, priority, status, description, created_at 
         FROM goals 
         WHERE user_id = $1 
         ORDER BY status DESC, priority DESC, created_at DESC`,
        [user_id]
    );
    return rows;
}

async function createGoal(goalData, userId) {
    if (!goalData) {
        throw new Error('Invalid goal data');
    }
    const query = `
        INSERT INTO goals (
            user_id, title, type, target, progress, deadline, priority, status, description
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
        RETURNING *
    `;

    const values = [
        userId,
        goalData.title,
        goalData.type,
        goalData.target,
        goalData.progress,
        goalData.deadline || null,
        goalData.priority,
        goalData.status,
        goalData.description || null
    ];

    try {
        console.log("📥 Inserting goal with values:", values);
        const rows = await conn.query(query, values);
        console.log("✅ Insert result:", rows);
        return rows[0];
    } catch (err) {
        console.error("💥 Error in createGoal query:", err);
        throw err;
    }
}
async function updateGoalProgress(goalId, progress) {
    const query = `
        UPDATE goals 
        SET progress = $1, 
            status = CASE 
                WHEN $1 >= target THEN 'completed' 
                ELSE 'active' 
            END,
            updated_at = NOW()
        WHERE id = $2
        RETURNING *
    `;
    
    const values = [progress, goalId];
    
    try {
        const rows = await conn.query(query, values);
        return rows[0];
    } catch (err) {
        console.error("💥 Error in updateGoalProgress query:", err);
        throw err;
    }
}
module.exports = {
    getGoalStats,
    getAllGoals,
    createGoal,
    updateGoalProgress
};