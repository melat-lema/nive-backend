const conn= require('../config/db.config');
const bcrypt = require('bcrypt');
const signinService=require("./Signin.service");

async function logIn(userData) {
    try {
        console.log('🔍 Looking up user by email:', userData.email);
        const user = await signinService.getUsersByEmail(userData.email);
        
        console.log('📊 Database returned:', user); // 👈 You'll see what this is

        // ✅ Check if array is empty
        if (user.length === 0) {
            console.log('❌ No user found with this email');
            return {
                status: "fail",
                message: "User does not exist"
            };
        }

        // ✅ Check if user[0] exists and has password_hash
        if (!user[0] || !user[0].password_hash) {
            console.error('❌ Invalid user data:', user);
            return {
                status: "fail",
                message: "User data corrupted"
            };
        }

        console.log('🔐 Comparing password...');
        const passwordMatch = await bcrypt.compare(userData.password, user[0].password_hash);
        
        if (!passwordMatch) {
            console.log('❌ Password mismatch');
            return { 
                status: 'fail',
                message: 'Invalid password' 
            };
        }

        console.log('✅ Password matched');
        return {
            status: 'success',
            message: 'login success',
            data: user[0],
        };
    } catch (error) {
        console.error('💥 ERROR in login service:', error.message);
        console.error(error.stack);
        throw error;
    }

}module.exports={
    logIn
}