const express = require('express');
const router = express.Router();
const spotifyController = require('../controllers/spotify.controller');
const axios = require('axios');

router.post('/callback', spotifyController.callback);



router.get('/now-playing', async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'No token provided' });

    try {
        const response = await axios.get('https://api.spotify.com/v1/me/player/currently-playing', {
            headers: { Authorization: `Bearer ${token}` }
        });
        res.json(response.data);
    } catch (err) {
        console.error(err.response?.data || err.message);
        res.status(err.response?.status || 500).json({ error: 'Failed to fetch now playing' });
    }
});


module.exports = router;
