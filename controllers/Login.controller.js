const loginService= require("../services/Login.service");
const jwt= require("jsonwebtoken");
const jwtSecret = process.env.JWT_SECRET;
async function logIn(req, res) {
    try {
        console.log('📨 Login attempt:', req.body);
        const userData = req.body;

        if (!userData.email || !userData.password) {
            return res.status(400).json({
                message: 'Email and password are required'
            });
        }

        const user = await loginService.logIn(userData);

        if (user.status === "fail") {
            return res.status(403).json({
                message: user.message
            });
        }

        // ✅ Add logging here
        console.log('✅ Login service succeeded. User data:', user.data);

        if (!user.data || !user.data.id) {
            console.error('❌ user.data is missing or incomplete:', user);
            return res.status(500).json({
                error: 'User data corrupted'
            });
        }

        const payload = {
            id: user.data.id,
            email: user.data.email,
            first_name: user.data.first_name || 'User',
        };

        console.log('🔐 Preparing to sign JWT with payload:', payload);
        console.log('🔑 JWT Secret (first 10 chars):', process.env.JWT_SECRET?.substring(0, 10) || 'UNDEFINED');

        let token;
        try {
            token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '24h' });
            console.log('✅ JWT signed successfully');
        } catch (jwtError) {
            console.error('❌ JWT signing failed:', jwtError.message);
            return res.status(500).json({
                error: 'Authentication system error'
            });
        }

        const sendBack = {
            user_token: token,
            id: payload.id,
            first_name: payload.first_name,
            email: payload.email,
        };

        console.log('📤 Sending success response');
        return res.status(200).json({
            status: 'success',
            message: 'User logged in successfully',
            data: sendBack,
        });

    } catch (error) {
        console.error('💥 CRASH in login controller:', error.message);
        console.error('Stack:', error.stack);
        return res.status(500).json({
            error: 'Internal server error',
        });
    }
}async function logIn(req, res) {
    try {
        console.log('📨 Login attempt:', req.body);
        const userData = req.body;

        if (!userData.email || !userData.password) {
            return res.status(400).json({
                message: 'Email and password are required'
            });
        }

        const user = await loginService.logIn(userData);

        if (user.status === "fail") {
            return res.status(403).json({
                message: user.message
            });
        }

        // ✅ Add logging here
        console.log('✅ Login service succeeded. User data:', user.data);

        if (!user.data || !user.data.id) {
            console.error('❌ user.data is missing or incomplete:', user);
            return res.status(500).json({
                error: 'User data corrupted'
            });
        }

        const payload = {
            id: user.data.id,
            email: user.data.email,
            first_name: user.data.first_name || 'User',
             last_name: user.data.last_name || 'User',
        };

        console.log('🔐 Preparing to sign JWT with payload:', payload);
        console.log('🔑 JWT Secret (first 10 chars):', process.env.JWT_SECRET?.substring(0, 10) || 'UNDEFINED');

        let token;
        try {
            token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '24h' });
            console.log('✅ JWT signed successfully');
        } catch (jwtError) {
            console.error('❌ JWT signing failed:', jwtError.message);
            return res.status(500).json({
                error: 'Authentication system error'
            });
        }

        const sendBack = {
            user_token: token,
            id: payload.id,
            first_name: payload.first_name,
            last_name: payload.last_name,
            email: payload.email,
        };

        console.log('📤 Sending success response');
        return res.status(200).json({
            status: 'success',
            message: 'User logged in successfully',
            data: sendBack,
        });

    } catch (error) {
        console.error('💥 CRASH in login controller:', error.message);
        console.error('Stack:', error.stack);
        return res.status(500).json({
            error: 'Internal server error',
        });
    }
}
module.exports={
    logIn,
}