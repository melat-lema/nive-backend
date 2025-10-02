const express = require('express');
const router=express.Router();
const path = require('path');
const installRoute=require('./install.route');
const signinRoute=require('../routes/Signin.route')
const loginRoute= require("../routes/Login.route")
const spotifyRoute=require('./spotify.routes');
const uploadDir = path.join(__dirname, 'uploads')
const musicRoute=require('./music.route');
router.use("/api/music",musicRoute);
router.use("/api/spotify",spotifyRoute);  
router.use('/uploads', express.static(uploadDir));
const bookRoute=require('./book.route');
const expenseRoute=require('./expense.route');
const noteRoute=require('./note.route');
const goalRoute=require('./goal.route');
const insightRoute=require('./insight.route');
const settingRoute=require('./setting.route');
const dashboardRoute=require('./dashboard.route');
router.use("/api/dashboard",dashboardRoute);
router.use("/api/settings",settingRoute);
router.use("/api/insights",insightRoute);
router.use("/api/goals",goalRoute);
router.use("/api/notes",noteRoute);
router.use("/api/expenses",expenseRoute);
router.use("/api/books",bookRoute);

router.use(installRoute);
router.use(signinRoute)
router.use(loginRoute)
module.exports=router;;