const conn = require('../config/db.config');
const fs = require('fs').promises;
const path = require('path');

async function install() {
    // ✅ Use path.join for cross-platform safety
        const queryFile=__dirname + '/sql/post.sql';


    let finalMessage = {
        message: '',
        status: 200
    };

    try {
        // Read file
        const sqlContent = await fs.readFile(queryFile, 'utf8');
        console.log('✅ SQL file loaded. Size:', sqlContent.length, 'bytes');

        // Split by semicolon and clean
        const rawStatements = sqlContent.split(';');
        const queries = rawStatements
            .map(stmt => stmt.trim())
            .filter(stmt => stmt.length > 0); // Keep ANY non-empty statement

        console.log('📄 Found', queries.length, 'queries to execute');

        if (queries.length === 0) {
            throw new Error('No SQL statements found. Check your post.sql file content.');
        }

        // Start transaction
        await conn.query('BEGIN');

        // Execute each query
        for (let i = 0; i < queries.length; i++) {
            const query = queries[i];
            console.log(`\n▶️ [${i + 1}/${queries.length}] Executing:`);
            console.log(query);

            try {
                await conn.query(query);
                console.log(`✅ Success`);
            } catch (err) {
                console.error(`❌ FAILED:`, err.message);
                throw new Error(`Query ${i + 1} failed: ${err.message}`);
            }
        }

        // Commit all changes
        await conn.query('COMMIT');
        finalMessage.message = `✅ Successfully executed ${queries.length} queries`;
        finalMessage.status = 200;

    } catch (error) {
        console.error('🚨 ROLLING BACK due to error...');

        // Try to rollback
        try {
            await conn.query('ROLLBACK');
        } catch (rbErr) {
            console.error('⚠️ Rollback failed:', rbErr.message);
        }

        finalMessage.message = `❌ Installation failed: ${error.message}`;
        finalMessage.status = 500;
    }

    return finalMessage;
}

module.exports = { install };