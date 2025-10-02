const conn = require("../config/db.config");
const bcrypt = require("bcrypt");

async function checkIfUserExists(email) {
    const query = "SELECT 1 FROM users WHERE email = $1";
    const rows = await conn.query(query, [email]);
    return rows.length > 0;
}

async function createUser(user) {
    try {
        console.log('🔐 Hashing password for user:', user.email); // 👈 ADD THIS

        if (!user.password_hash) {
            throw new Error('Password is missing in user object');
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(user.password_hash, salt);

        console.log('✅ Password hashed successfully');

        const query = `
            INSERT INTO users (email, password_hash, first_name, last_name)
            VALUES ($1, $2, $3, $4)
            RETURNING id
        `;

        console.log('📥 Executing query with values:', [
            user.email,
            '[HASHED_SECRET]',
            user.first_name,
            user.last_name
        ]);

        const rows = await conn.query(query, [
            user.email,
            hashedPassword,
            user.first_name,
            user.last_name
        ]);

        if (rows.length === 0) {
            throw new Error('No rows returned from INSERT');
        }

        console.log('✅ User created with ID:', rows[0].id);
        return {
            id: rows[0].id
        };

    } catch (err) {
        console.error('💥 ERROR in createUser service:', err.message);
        console.error(err.stack); 
        throw err;
    }
}
async function getUsersByEmail(email) {
    try {
        const query = "SELECT * FROM users WHERE email = $1";
        const rows = await conn.query(query, [email]);
        console.log('🔍 getUsersByEmail returned:', rows); // 👈 ADD THIS
        return rows; // Returns array (possibly empty)
    } catch (err) {
        console.error('❌ Error in getUsersByEmail:', err);
        throw err;
    }
}

module.exports = { checkIfUserExists, createUser,getUsersByEmail };