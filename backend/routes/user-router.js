const express = require("express")
const router = express.Router()
const User = require("../models/User")
const Counter = require("../models/Counter")


router.post("/register",async (req,res)=>{
    const { fullname, email, password, phone, role } = req.body
    try{
        let newUid;
        let u_counter = await Counter.findOne({model:"U"})
        if (!u_counter) {
            u_counter = await Counter.create({model:"U"})
        }
        let id = parseInt(u_counter.counter)
        id++
        newUid =  `U-${id.toString().padStart(5,'0')}`

        const newUser = new User({
            userId: newUid,
            email:email,
            password:password,
            fullname:fullname,
            role:role,
            phone: phone
        })

        await newUser.save()
        await Counter.findOneAndUpdate(
            {model:"U"},
            {$inc:{counter:1}},
            {new:true,upsert:true}
        )
        console.log("New User Saved")
        return res.status(201).json({
            message:"Login Successful"
        })
    }
    catch(error){

        if( error.name === 'ValidationError'){
            const errors = Object.values(error.errors).map(err => err.message)
            return res.status(400).json({
                error:"Validation Error",
                message: errors.join("\n")
            })
        }

        //Handle Duplicate Key Errors
        if (error.name ==="MongooseError" && error.cause && error.cause.code === 11000){
            const field = Object.keys(error.cause.keyValue)[0]
            const value = error.cause.keyValue[field]

            return res.status(409).json({
                error:"Duplicate Key Error",
                message: `Email: ${value} already exists`
            })
        }

        return res.status(500).json({error:'Server Error',message:'An error occured'})

    }

})


//logout
router.post("/logout",async (req,res)=>{
    const updateLoginStatus = await User.findOne(
        {isLoggedIn:true}
    )
    if(!updateLoginStatus){
        res.status(400).json({
            error:'Not Found',
            message:"There is currently no users logged in!"
        })
    }
    
    const update = await User.findOneAndUpdate(
        {email:updateLoginStatus.email},
        {$set: {isLoggedIn:false}}, 
        { returnDocument: 'after', upsert: false }
    )
    console.log("Logout Successful")
    res.status(200).json({
        message:"Logout Successfully!"
    })
})
    
module.exports = router