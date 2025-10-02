// backend/services/Setting.service.js
const conn = require('../config/db.config');

async function getUserProfile(user_id) {
    const rows = await conn.query(
        `SELECT first_name, last_name, email, theme_preference, accent_color, timezone, language, 
                enable_email_notifications, enable_goal_reminders, enable_push_notifications, two_factor_enabled
         FROM users 
         WHERE id = $1`,
        [user_id]
    );
    return rows[0];
}

async function updateUserProfile(user_id, userData) {
    const query = `
        UPDATE users 
        SET first_name = $1, last_name = $2, email = $3, theme_preference = $4, 
            accent_color = $5, timezone = $6, language = $7, 
            enable_email_notifications = $8, enable_goal_reminders = $9, 
            enable_push_notifications = $10, two_factor_enabled = $11
        WHERE id = $12
        RETURNING *
    `;

    const values = [
        userData.first_name,
        userData.last_name,
        userData.email,
        userData.theme_preference,
        userData.accent_color,
        userData.timezone,
        userData.language,
        userData.enable_email_notifications,
        userData.enable_goal_reminders,
        userData.enable_push_notifications,
        userData.two_factor_enabled,
        user_id
    ];

    try {
        console.log("📥 Updating user profile with values:", values);
        const rows = await conn.query(query, values);
        console.log("✅ Update result:", rows);
        return rows[0];
    } catch (err) {
        console.error("💥 Error in updateUserProfile query:", err);
        throw err;
    }
}

module.exports = {
    getUserProfile,
    updateUserProfile
};