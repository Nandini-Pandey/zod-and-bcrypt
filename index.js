require('dotenv').config();
const express = require('express');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const bcrypt= require('bcrypt'); // for hashing the pwds before storing in db 
const {z}=require("zod");
const JWT_SECRET= process.env.JWT_SECRET;
const {UserModel, TodoModel}= require('./db.js');   // importing models from db.js
const app= express();
app.use(express.json()); // cannot parse json data by default, so we need to use this middleware to parse json data
mongoose.connect(process.env.MONGO_URI)


app.post("/signup", async function(req, res) {

    // zod object for input validation 
    const requiredBody=z.object({
        email : z.string().min(10).max(100).email(),
        password : z.string(),
        name : z.string().min(3).max(100)
    })

    const parseDataSuccess=requiredBody.safeParse(req.body);
    if(!parseDataSuccess.success){
        res.json({
            error : parseDataSuccess.error
        })
        return
    }
    const password= req.body.password;
    const name= req.body.name;
    const email= req.body.email;
    const hashedpwd= await bcrypt.hash(password, 10); // 10 is saltRounds more rounds => more security 
    await UserModel.create({
        email:email,
        password:hashedpwd,
        name:name
    })

    res.send("User signed up");
    
});


app.post("/signin", async function(req, res) {
    const email= req.body.email;
    const password= req.body.password;

    // find the user in the database
    const user= await UserModel.findOne({email:email});
    if (!user) {
        return res.status(403).json({
            message: "Incorrect creds"
        });
    }
    const passwordMatch= await bcrypt.compare(password, user.password);
    if(passwordMatch){
        const token= jwt.sign({id : user._id.toString()}, JWT_SECRET);
        res.send({token:token});
    }else{
        res.status(403).json({
            message: "Incorrect creds"
        })
    }

});


app.post("/todo", auth,async function(req, res) {
    const userId=req.user.id;
    const title=req.body.title;
    const done=req.body.done;
    await TodoModel.create({
        title:title,
        done:done,
        userId:userId
    })
    res.send("Todo created");

});


app.get("/todos", auth,function(req, res) {
    const userId=req.user.id;
    TodoModel.find({userId:userId}).then(function(todos){
        res.send(todos);
    }).catch(function(err){
        res.status(500).json({
            message: "Internal server error"
        })
    })

});

function auth(req, res, next) {
    const token= req.headers['authorization'];
    if(token){
        const user= jwt.verify(token, JWT_SECRET);
        req.user= user; // add user to request object
        next();
    }else{
        res.status(403).json({
            message: "Unauthorized"
        })
    }
}

app.listen(3000);