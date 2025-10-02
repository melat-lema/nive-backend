// backend/controllers/Insight.controller.js
const insightService = require('../services/Insight.service');

async function getInsightStats(req, res) {
    try {
        const user_id = req.user.id;
        const stats = await insightService.getInsightStats(user_id);
        res.json({ data: stats });
    } catch (error) {
        console.error('Error fetching insight stats:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
}

async function getAllInsights(req, res) {
    try {
        const user_id = req.user.id;
        const insights = await insightService.getAllInsights(user_id);
        res.json({ data: insights });
    } catch (error) {
        console.error('Error fetching insights:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
}

module.exports = {
    getInsightStats,
    getAllInsights
};