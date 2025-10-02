const express=require('express');
const router = express.Router();
const loginController=require("../controllers/Login.controller");

router.post("/api/login", loginController.logIn);
module.exports=router;