// backend/services/Note.service.js
const conn = require('../config/db.config');

async function getNoteStats(user_id) {
    try {
        // Get total notes
        const totalNotesResult = await conn.query(
            `SELECT COUNT(*) as count FROM notes WHERE user_id = $1 AND is_archived = false`,
            [user_id]
        );
        const totalNotes = parseInt(totalNotesResult[0].count || 0, 10);

        // Get notes this week
        const notesThisWeekResult = await conn.query(
            `SELECT COUNT(*) as count FROM notes 
             WHERE user_id = $1 AND is_archived = false 
             AND created_at >= NOW() - INTERVAL '7 days'`,
            [user_id]
        );
        const notesThisWeek = parseInt(notesThisWeekResult[0].count || 0, 10);

        // Get starred notes
        const starredNotesResult = await conn.query(
            `SELECT COUNT(*) as count FROM notes WHERE user_id = $1 AND is_starred = true AND is_archived = false`,
            [user_id]
        );
        const starredNotes = parseInt(starredNotesResult[0].count || 0, 10);

        // Get most used tag
        const mostUsedTagResult = await conn.query(
            `SELECT unnest(tags) as tag, COUNT(*) as count 
             FROM notes 
             WHERE user_id = $1 AND is_archived = false AND tags IS NOT NULL
             GROUP BY tag 
             ORDER BY count DESC 
             LIMIT 1`,
            [user_id]
        );
        const mostUsedTag = mostUsedTagResult[0] ? {
            tag: mostUsedTagResult[0].tag,
            count: parseInt(mostUsedTagResult[0].count || 0, 10)
        } : { tag: 'N/A', count: 0 };

        return {
            total_notes: totalNotes,
            notes_this_week: notesThisWeek,
            starred_notes: starredNotes,
            most_used_tag: mostUsedTag
        };
    } catch (err) {
        console.error('💥 Error in getNoteStats:', err);
        return {
            total_notes: 0,
            notes_this_week: 0,
            starred_notes: 0,
            most_used_tag: { tag: 'N/A', count: 0 }
        };
    }
}

async function getAllNotes(user_id) {
    const rows = await conn.query(
        `SELECT id, title, content, tags, is_starred, is_archived, created_at 
         FROM notes 
         WHERE user_id = $1 AND is_archived = false 
         ORDER BY created_at DESC`,
        [user_id]
    );
    return rows;
}

// backend/services/Note.service.js
async function createNote(noteData, userId) {
    // ✅ Add validation
    if (!noteData || !noteData.content) {
        throw new Error('Invalid note data');
    }
    
    const query = `
        INSERT INTO notes (
            user_id, title, content, tags, is_starred, is_archived
        ) VALUES ($1,$2,$3,$4,$5,$6)
        RETURNING *
    `;

    const values = [
        userId,
        noteData.title || null,
        noteData.content,
        noteData.tags || [],
        noteData.is_starred || false,
        noteData.is_archived || false
    ];

    try {
        console.log("📥 Inserting note with values:", values);
        const rows = await conn.query(query, values);
        console.log("✅ Insert result:", rows);
        return rows[0];
    } catch (err) {
        console.error("💥 Error in createNote query:", err);
        throw err;
    }
}

async function toggleStarred(noteId, userId) {
    const [note] = await conn.query(
        `SELECT is_starred FROM notes WHERE id=$1 AND user_id=$2`,
        [noteId, userId]
    );

    if (!note) {
        throw new Error('Note not found');
    }

    const newStarredStatus = !note.is_starred;

    const [updated] = await conn.query(
        `UPDATE notes 
         SET is_starred=$1, updated_at=NOW()
         WHERE id=$2 AND user_id=$3
         RETURNING *`,
        [newStarredStatus, noteId, userId]
    );

    return updated;
}

module.exports = {
    getNoteStats,
    getAllNotes,
    createNote,
    toggleStarred
};