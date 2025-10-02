const signinService = require('../services/Signin.service');

async function createUser(req, res) {
    console.log('📨 Received signup request body:', req.body); // 👈 ADD THIS

    try {
        const { email, first_name, last_name, password_hash } = req.body;

        console.log('🔍 Validating input fields...');

        if (!email || !first_name || !last_name || !password_hash) {
            console.log('❌ Validation failed: Missing fields');
            return res.status(400).json({
                error: 'All fields are required: email, first_name, last_name, password'
            });
        }

        console.log('📧 Checking if user exists...');
        const userExists = await signinService.checkIfUserExists(email);
        if (userExists) {
            console.log('❌ User already exists');
            return res.status(409).json({ 
                error: 'User already exists' 
            });
        }

        console.log('🆕 Creating new user...');
        const userData = req.body;
        const user = await signinService.createUser(userData);

        if (user && user.id) {
            console.log('✅ User created successfully');
            return res.status(201).json({
                message: 'User created successfully',
                userId: user.id
            });
        } else {
            console.log('❌ User creation failed - no ID returned');
            return res.status(500).json({
                error: 'User creation failed'
            });
        }

    } catch (error) {
        console.error('💥 CRASH in createUser controller:', error.message);
        console.error(error.stack); // 👈 Shows exact line number

        return res.status(500).json({
            error: 'Internal server error',
            // message: process.env.NODE_ENV === 'development' ? error.message : undefined // Uncomment for dev
        });
    }
}

module.exports = {
    createUser
};