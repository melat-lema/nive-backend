// backend/controllers/Note.controller.js
const noteService = require('../services/Note.service');

async function getNoteStats(req, res) {
    try {
        const user_id = req.user.id;
        const stats = await noteService.getNoteStats(user_id);
        res.json({ data: stats });
    } catch (error) {
        console.error('Error fetching note stats:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
}

async function getAllNotes(req, res) {
    try {
        const user_id = req.user.id;
        const notes = await noteService.getAllNotes(user_id);
        res.json({ data: notes });
    } catch (error) {
        console.error('Error fetching notes:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
}

// backend/controllers/Note.controller.js
// backend/controllers/Note.controller.js
async function createNote(req, res) {
    console.log("🔍 req.body:", req.body);
    console.log("🔍 req.headers:", req.headers['content-type']);
    
    try {
        // ✅ Add safety check
        if (!req.body) {
            return res.status(400).json({ message: 'No data provided' });
        }
        
        const user_id = req.user.id;
        const noteData = {
            title: req.body.title || null, // ← This should work now
            content: req.body.content || '',
            tags: Array.isArray(req.body.tags) ? req.body.tags : [],
            is_starred: Boolean(req.body.is_starred),
            is_archived: Boolean(req.body.is_archived)
        };

        // ✅ Add validation
        if (!noteData.content.trim()) {
            return res.status(400).json({ message: 'Content is required' });
        }

        const note = await noteService.createNote(noteData, user_id);
        res.status(201).json({ message: 'Note added successfully',  note });
    } catch (error) {
        console.error('Error creating note:', error);
        console.error('Full error stack:', error.stack);
        res.status(500).json({ message: 'Internal server error' });
    }
}

async function toggleStarred(req, res) {
    try {
        const user_id = req.user.id;
        const { id } = req.params;
        
        const note = await noteService.toggleStarred(id, user_id);
        res.json({ data: note });
    } catch (error) {
        console.error('Error toggling starred status:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
}

module.exports = {
    getNoteStats,
    getAllNotes,
    createNote,
    toggleStarred
};