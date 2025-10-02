// backend/config/multer.config.js
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure upload directory exists
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)){
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure storage
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        // Files will be saved in 'uploads/' directory
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        // Generate a unique filename to prevent conflicts
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

// File filter to allow only specific types
const fileFilter = (req, file, cb) => {
    // Accept PDF, EPUB, TXT
    if (file.mimetype === 'application/pdf' ||
        file.mimetype === 'application/epub+zip' ||
        file.mimetype === 'text/plain') {
        cb(null, true);
    } else {
        // Reject file
        cb(new Error('Only .pdf, .epub, and .txt files are allowed!'), false);
    }
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 50 * 1024 * 1024 // 50MB limit
    }
});

module.exports = upload;