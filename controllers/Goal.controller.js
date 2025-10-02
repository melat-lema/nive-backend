
// backend/controllers/Goal.controller.js
const goalService = require('../services/Goal.service');

async function getGoalStats(req, res) {
    try {
        const user_id = req.user.id;
        const stats = await goalService.getGoalStats(user_id);
        res.json({ data: stats });
    } catch (error) {
        console.error('Error fetching goal stats:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
}

async function getAllGoals(req, res) {
    try {
        const user_id = req.user.id;
        const goals = await goalService.getAllGoals(user_id);
        res.json({ data: goals });
    } catch (error) {
        console.error('Error fetching goals:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
}

// backend/controllers/Goal.controller.js
async function createGoal(req, res) {
    console.log("🔍 req.body:", req.body);
    console.log("🔍 req.headers:", req.headers['content-type']);
    
    try {
        // ✅ Add safety check for req.body
        if (!req.body) {
            return res.status(400).json({ message: 'No data provided' });
        }
        
        const user_id = req.user.id;
        const goalData = {
            title: req.body.title || null,
            type: req.body.type || 'general',
            target: parseInt(req.body.target) || 0,
            progress: parseInt(req.body.progress) || 0,
            deadline: req.body.deadline || null,
            priority: req.body.priority || 'medium',
            status: req.body.status || 'active',
            description: req.body.description || null
        };

        // ✅ Add validation
        if (!goalData.title?.trim() && !goalData.description?.trim()) {
            return res.status(400).json({ message: 'Title or description is required' });
        }

        const goal = await goalService.createGoal(goalData, user_id);
        res.status(201).json({ message: 'Goal added successfully',  goal });
    } catch (error) {
        console.error('Error creating goal:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
}
async function updateGoalProgress(req, res) {
    try {
        const user_id = req.user.id;
        const { id } = req.params;
        const { progress } = req.body;
        
        const goal = await goalService.updateGoalProgress(id, progress);
        res.json({ data: goal });
    } catch (error) {
        console.error('Error updating goal progress:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
}
module.exports = {
    getGoalStats,
    getAllGoals,
    createGoal,
    updateGoalProgress
};