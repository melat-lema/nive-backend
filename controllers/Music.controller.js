
// controllers/Music.controller.js
const musicService = require('../services/Music.service');

async function createTrack(req, res) {
    try {
        const { track_name, artist, album, mood, genre, duration_minutes, listened_at } = req.body;
        const user_id = req.user.id; // From JWT middleware

        if (!track_name) {
            return res.status(400).json({ message: 'Track name is required' });
        }

        const trackData = {
            user_id,
            track_name,
            artist: artist || null,
            album: album || null,
            mood: mood || null,
            genre: genre || null,
            duration_minutes: duration_minutes || 0,
            listened_at: listened_at || new Date()
        };

        const track = await musicService.createTrack(trackData);
        res.status(201).json({
            message: 'Track logged successfully',
            data: track
        });
    } catch (error) {
        console.error('Error creating track:', error);
        res.status(500).json({
            message: 'Internal server error'
        });
    }
}

async function getTracks(req, res) {
    try {
        const user_id = req.user.id;
        // Optional: Add pagination, filters later
        const tracks = await musicService.getTracks(user_id);
        res.json({
            data: tracks
        });
    } catch (error) {
        console.error('Error fetching tracks:', error);
        res.status(500).json({
            message: 'Internal server error'
        });
    }
}

async function getStats(req, res) {
    try {
        const user_id = req.user.id;

        // Get all tracks for the last 7 days
        const today = new Date();
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(today.getDate() - 6); // last 7 days including today

        const tracks = await musicService.getTracks(user_id, { from: sevenDaysAgo });

        // Aggregate daily listening counts
        const daily_listening = [];
        for (let i = 0; i < 7; i++) {
            const day = new Date();
            day.setDate(today.getDate() - i);
            const dayStr = day.toISOString().split('T')[0]; // YYYY-MM-DD

            const count = tracks.filter(
                t => t.listened_at.toISOString().startsWith(dayStr)
            ).length;

            daily_listening.unshift({ day: dayStr.slice(5), count }); // MM-DD
        }

        // Example top artists (replace with real aggregation if desired)
        const artistCount = {};
        tracks.forEach(t => {
            if (t.artist) artistCount[t.artist] = (artistCount[t.artist] || 0) + 1;
        });
        const top_artists = Object.entries(artistCount)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3)
            .map(([artist, count]) => ({ artist, count }));

        // Example genre stats (optional)
        const genreCount = {};
        tracks.forEach(t => {
            if (t.genre) genreCount[t.genre] = (genreCount[t.genre] || 0) + 1;
        });
        const top_genres = Object.entries(genreCount)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3)
            .map(([genre, count]) => ({ genre, count }));

        res.json({
            data: {
                daily_listening,
                top_artists,
                top_genres,
                total_tracks: tracks.length
            }
        });
    } catch (error) {
        console.error('Error fetching stats:', error);
        res.status(500).json({
            message: 'Internal server error'
        });
    }
}


module.exports = {
    createTrack,
    getTracks,
    getStats
};