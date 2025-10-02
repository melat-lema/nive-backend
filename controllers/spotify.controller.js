// controllers/Spotify.controller.js
const axios = require('axios');

async function callback(req, res) {
    const { code, redirect_uri } = req.body;
    console.log('🔑 Received code:', code);
    console.log('📍 Redirect URI:', redirect_uri);
    console.log('✅ Spotify callback endpoint hit'); // 👈 ADD THIS
    console.log('Body:', req.body);

    const clientId = process.env.SPOTIFY_CLIENT_ID;
    const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;

    console.log('🆔 Client ID:', clientId ? 'Loaded' : 'MISSING');
    console.log('🔑 Client Secret:', clientSecret ? 'Loaded' : 'MISSING');

    if (!clientId || !clientSecret) {
        return res.status(500).json({ error: 'Spotify credentials missing' });
    }

    try {
        const response = await axios.post('https://accounts.spotify.com/api/token', 
            new URLSearchParams({
                grant_type: 'authorization_code',
                code,
                redirect_uri,
                client_id: clientId,
                client_secret: clientSecret
            }),
            {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            }
        );

        console.log('✅ Token exchange successful');
        const { access_token } = response.data;

        res.json({
            access_token
        });
    } catch (error) {
        console.error('❌ Spotify token exchange error:', error.response?.data || error.message);
        console.error('❌ Full error:', error);

        if (error.response) {
            console.error('❌ Response data:', error.response.data);
            console.error('❌ Response status:', error.response.status);
        }

        res.status(500).json({ 
            error: 'Failed to authenticate with Spotify',
            details: error.response?.data || error.message
        });
    }
}

module.exports = {
    callback
};