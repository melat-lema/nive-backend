const express= require("express");
const router=express.Router();
const signinController= require("../controllers/Signin.controller");

router.post("/api/signin", signinController.createUser);
module.exports=router;