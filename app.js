const express =require('express');
const router = require('./routes');

require('dotenv').config();
const app = express();
const PORT = process.env.PORT
const db = require('./config/db.config');
const cors = require('cors');
app.use(cors({
  origin: [process.env.FRONTEND_URL,
   'https://9ef5365ffe27.ngrok-free.app'
  ],
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true,
}));
app.use(express.json());
const path = require('path');
const uploadDir = path.join(__dirname, 'uploads');
app.use('/uploads', express.static(uploadDir));

app.use(router);
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
 db.query('SELECT 1')
    .then(() => console.log('Database connected successfully'))
    .catch((err) => console.error('Database connection error:', err));

module.exports = app; // Export the app for testing or further usage
