const express = require('express'); 
const installController = require('../controllers/install.controller');
const router = express.Router();
router.get('/install', installController.install);
module.exports = router;