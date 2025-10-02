// backend/services/Expense.service.js
const conn = require('../config/db.config');

async function getExpenseStats(user_id) {
    try {
        // Get current month's total spending
        const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM
        
        const thisMonthResult = await conn.query(
            `SELECT COALESCE(SUM(amount), 0) as total 
             FROM expenses 
             WHERE user_id = $1 AND EXTRACT(YEAR FROM occurred_on) = EXTRACT(YEAR FROM NOW()) 
             AND EXTRACT(MONTH FROM occurred_on) = EXTRACT(MONTH FROM NOW())`,
            [user_id]
        );
        const thisMonthTotal = parseFloat(thisMonthResult[0].total || 0);

        // Get last month's total spending
        const lastMonthResult = await conn.query(
            `SELECT COALESCE(SUM(amount), 0) as total 
             FROM expenses 
             WHERE user_id = $1 AND EXTRACT(YEAR FROM occurred_on) = EXTRACT(YEAR FROM NOW()) 
             AND EXTRACT(MONTH FROM occurred_on) = EXTRACT(MONTH FROM NOW()) - 1`,
            [user_id]
        );
        const lastMonthTotal = parseFloat(lastMonthResult[0].total || 0);

        // Calculate month change percentage
        let monthChangePercent = 0;
        if (lastMonthTotal > 0) {
            monthChangePercent = ((thisMonthTotal - lastMonthTotal) / lastMonthTotal) * 100;
        }

        // Get top category
        const topCategoryResult = await conn.query(
            `SELECT category, SUM(amount) as amount, 
                    ROUND((SUM(amount) * 100.0 / (SELECT COALESCE(SUM(amount), 1) FROM expenses WHERE user_id = $1 AND EXTRACT(YEAR FROM occurred_on) = EXTRACT(YEAR FROM NOW()) AND EXTRACT(MONTH FROM occurred_on) = EXTRACT(MONTH FROM NOW()))), 2) as percentage
             FROM expenses 
             WHERE user_id = $1 AND EXTRACT(YEAR FROM occurred_on) = EXTRACT(YEAR FROM NOW()) 
             AND EXTRACT(MONTH FROM occurred_on) = EXTRACT(MONTH FROM NOW())
             GROUP BY category 
             ORDER BY amount DESC 
             LIMIT 1`,
            [user_id]
        );
        const topCategory = topCategoryResult[0] ? {
            name: topCategoryResult[0].category,
            amount: parseFloat(topCategoryResult[0].amount),
            percentage: parseFloat(topCategoryResult[0].percentage)
        } : { name: 'N/A', amount: 0, percentage: 0 };

        // Get budget status
        const budgetResult = await conn.query(
            `SELECT amount as budget_amount 
             FROM budgets 
             WHERE user_id = $1 AND month = DATE_TRUNC('month', CURRENT_DATE)`,
            [user_id]
        );
        const budgetAmount = budgetResult[0] ? parseFloat(budgetResult[0].budget_amount) : 0;
        const budgetPercentage = budgetAmount > 0 ? (thisMonthTotal / budgetAmount) * 100 : 0;

        // Get total transactions this month
        const transactionsResult = await conn.query(
            `SELECT COUNT(*) as count 
             FROM expenses 
             WHERE user_id = $1 AND EXTRACT(YEAR FROM occurred_on) = EXTRACT(YEAR FROM NOW()) 
             AND EXTRACT(MONTH FROM occurred_on) = EXTRACT(MONTH FROM NOW())`,
            [user_id]
        );
        const totalTransactions = parseInt(transactionsResult[0].count || 0, 10);

        // Get spending by category
        const categoryBreakdownResult = await conn.query(
            `SELECT category, SUM(amount) as amount, 
                    ROUND((SUM(amount) * 100.0 / (SELECT COALESCE(SUM(amount), 1) FROM expenses WHERE user_id = $1 AND EXTRACT(YEAR FROM occurred_on) = EXTRACT(YEAR FROM NOW()) AND EXTRACT(MONTH FROM occurred_on) = EXTRACT(MONTH FROM NOW()))), 2) as percentage
             FROM expenses 
             WHERE user_id = $1 AND EXTRACT(YEAR FROM occurred_on) = EXTRACT(YEAR FROM NOW()) 
             AND EXTRACT(MONTH FROM occurred_on) = EXTRACT(MONTH FROM NOW())
             GROUP BY category 
             ORDER BY amount DESC`,
            [user_id]
        );
        const categoryBreakdown = categoryBreakdownResult.map(row => ({
            name: row.category,
            amount: parseFloat(row.amount),
            percentage: parseFloat(row.percentage)
        }));

        // Get monthly trend (last 3 months)
        const monthlyTrendResult = await conn.query(
            `WITH months AS (
                SELECT generate_series(
                    DATE_TRUNC('month', NOW()) - INTERVAL '2 months',
                    DATE_TRUNC('month', NOW()),
                    '1 month'::interval
                )::date as month_date
             )
             SELECT m.month_date, 
                    COALESCE(SUM(e.amount), 0) as amount,
                    ROUND((COALESCE(SUM(e.amount), 0) * 100.0 / GREATEST((SELECT COALESCE(SUM(amount), 1) FROM expenses WHERE user_id = $1 AND occurred_on >= DATE_TRUNC('month', NOW()) - INTERVAL '2 months'), 1)), 2) as percentage
             FROM months m
             LEFT JOIN expenses e ON e.user_id = $1 AND e.occurred_on >= m.month_date AND e.occurred_on < m.month_date + INTERVAL '1 month'
             GROUP BY m.month_date
             ORDER BY m.month_date DESC`,
            [user_id]
        );
        const monthlyTrend = monthlyTrendResult.map(row => ({
            name: new Date(row.month_date).toLocaleString('default', { month: 'long' }),
            amount: parseFloat(row.amount),
            percentage: parseFloat(row.percentage)
        }));

        return {
            this_month_total: thisMonthTotal,
            month_change_percent: monthChangePercent,
            top_category: topCategory,
            budget_amount: budgetAmount,
            budget_percentage: Math.round(budgetPercentage),
            total_transactions: totalTransactions,
            category_breakdown: categoryBreakdown,
            monthly_trend: monthlyTrend
        };
    } catch (err) {
        console.error('💥 Error in getExpenseStats:', err);
        return {
            this_month_total: 0,
            month_change_percent: 0,
            top_category: { name: 'N/A', amount: 0, percentage: 0 },
            budget_amount: 1500,
            budget_percentage: 0,
            total_transactions: 0,
            category_breakdown: [],
            monthly_trend: []
        };
    }
}

async function getRecentTransactions(user_id) {
    const rows = await conn.query(
        `SELECT id, title, amount, category, description, occurred_on 
         FROM expenses 
         WHERE user_id = $1 
         ORDER BY occurred_on DESC, created_at DESC 
         LIMIT 10`,
        [user_id]
    );
    return rows;
}

async function createExpense(expenseData, userId) {
    const query = `
        INSERT INTO expenses (
            user_id, title, amount, category, subcategory, description, occurred_on, 
            is_recurring, recurrence_pattern
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
        RETURNING *
    `;

    const values = [
        userId,
        expenseData.title,
        expenseData.amount,
        expenseData.category,
        expenseData.subcategory || null,
        expenseData.description || null,
        expenseData.occurred_on,
        expenseData.is_recurring,
        expenseData.recurrence_pattern || null
    ];

    try {
        console.log("📥 Inserting expense with values:", values);
        const rows = await conn.query(query, values);
        console.log("✅ Insert result:", rows);
        return rows[0];
    } catch (err) {
        console.error("💥 Error in createExpense query:", err);
        throw err;
    }
}
async function setBudget(user_id, amount) {
    const query = `
        INSERT INTO budgets (user_id, category, amount, month)
        VALUES ($1, 'total', $2, DATE_TRUNC('month', CURRENT_DATE))
        ON CONFLICT (user_id, category, month) 
        DO UPDATE SET amount = $2, updated_at = NOW()
        RETURNING *
    `;
    
    const values = [user_id, amount];
    
    try {
        const rows = await conn.query(query, values);
        return rows[0];
    } catch (err) {
        console.error("💥 Error in setBudget query:", err);
        throw err;
    }
}
module.exports = {
    getExpenseStats,
    getRecentTransactions,
    createExpense,
    setBudget
};