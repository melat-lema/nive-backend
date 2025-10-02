// backend/controllers/Dashboard.controller.js
const dashboardService = require('../services/Dashboard.service');

async function getDashboardStats(req, res) {
    try {
        const user_id = req.user.id;
        console.log("👤 Dashboard user_id:", req.user.id);
        const stats = await dashboardService.getDashboardStats(user_id);
        res.json({ data: stats });
    } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
}

async function getRecentActivity(req, res) {
    try {
        const user_id = req.user.id;
        console.log("👤 Dashboard user_id:", req.user.id);
        const activity = await dashboardService.getRecentActivity(user_id);
        res.json({ data: activity });
    } catch (error) {
        console.error('Error fetching recent activity:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
}

module.exports = {
    getDashboardStats,
    getRecentActivity
};