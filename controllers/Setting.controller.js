// backend/controllers/Setting.controller.js
const settingService = require('../services/Setting.service');

async function getUserProfile(req, res) {
    try {
        const user_id = req.user.id;
        const userProfile = await settingService.getUserProfile(user_id);
        res.json({ data: userProfile });
    } catch (error) {
        console.error('Error fetching user profile:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
}

async function updateUserProfile(req, res) {
    try {
        const user_id = req.user.id;
        const userData = {
            first_name: req.body.first_name,
            last_name: req.body.last_name,
            email: req.body.email,
            theme_preference: req.body.theme_preference,
            accent_color: req.body.accent_color,
            timezone: req.body.timezone,
            language: req.body.language,
            enable_email_notifications: req.body.enable_email_notifications,
            enable_goal_reminders: req.body.enable_goal_reminders,
            enable_push_notifications: req.body.enable_push_notifications,
            two_factor_enabled: req.body.two_factor_enabled
        };

        const updatedUser = await settingService.updateUserProfile(user_id, userData);
        res.json({ message: 'User profile updated successfully', data: updatedUser });
    } catch (error) {
        console.error('Error updating user profile:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
}

module.exports = {
    getUserProfile,
    updateUserProfile
};