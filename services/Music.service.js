const conn = require('../config/db.config');

// Create or update track
async function createTrack(trackData) {
    // Check if track already exists today for the user
const existingRows = await conn.query(
    `SELECT * FROM music_tracks
     WHERE user_id = $1 AND track_name = $2 AND artist = $3 AND DATE(listened_at) = CURRENT_DATE
     LIMIT 1`,
    [trackData.user_id, trackData.track_name, trackData.artist]
);

if (existingRows.length > 0) {
    const updatedRows = await conn.query(
        `UPDATE music_tracks
         SET listened_at = NOW(), updated_at = NOW()
         WHERE id = $1
         RETURNING *`,
        [existingRows[0].id]
    );
    return updatedRows[0];
}


    // Insert new track
    const insertQuery = `
        INSERT INTO music_tracks (
            user_id, track_name, artist, album, listened_at, mood, genre, duration_minutes, created_at, updated_at
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,NOW(),NOW())
        RETURNING *
    `;
    const values = [
        trackData.user_id,
        trackData.track_name,
        trackData.artist,
        trackData.album,
        trackData.listened_at,
        trackData.mood,
        trackData.genre,
        trackData.duration_minutes
    ];

    const insertResult = await conn.query(insertQuery, values);
    return insertResult; // <-- always return first row
}

// Get last 20 tracks for user
async function getTracks(user_id) {
    const result = await conn.query(
        'SELECT * FROM music_tracks WHERE user_id = $1 ORDER BY listened_at DESC LIMIT 20',
        [user_id]
    );
    return result; // <-- must return array
}

// Get stats
// backend/services/Music.service.js
async function getStats(user_id) {
    const topArtistsQuery = `
        SELECT artist, COUNT(*) as count
        FROM music_tracks
        WHERE user_id = $1 AND artist IS NOT NULL
        GROUP BY artist
        ORDER BY count DESC
        LIMIT 5
    `;
    const topArtistsResult = await conn.query(topArtistsQuery, [user_id]);

    const moodQuery = `
        SELECT mood, COUNT(*) as count
        FROM music_tracks
        WHERE user_id = $1 AND mood IS NOT NULL
        GROUP BY mood
        ORDER BY count DESC
    `;
    const moodResult = await conn.query(moodQuery, [user_id]);

    // ✅ Fix: Use DATE() and format it properly
    const dailyQuery = `
        SELECT 
            DATE(listened_at) as date,
            COUNT(*) as count
        FROM music_tracks
        WHERE user_id = $1 AND listened_at >= NOW() - INTERVAL '7 days'
        GROUP BY DATE(listened_at)
        ORDER BY date
    `;
    const dailyResult = await conn.query(dailyQuery, [user_id]);

    return {
        top_artists: topArtistsResult.rows,
        mood_distribution: moodResult.rows,
        daily_listening: dailyResult.rows.map(row => ({
            ...row,
            // ✅ Convert to proper JavaScript Date object
            date: new Date(row.date).toLocaleDateString('en-US', { weekday: 'short' })
        }))
    };
}

module.exports = {
    createTrack,
    getTracks,
    getStats
};
