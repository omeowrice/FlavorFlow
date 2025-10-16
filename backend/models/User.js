const mongoose = require('mongoose')

const userSchema = mongoose.Schema({
    userId:{
        type:String,
        required:[true, 'User ID is required'],
        trim:true,
        uppercase: true,
        match: [/^U-\d{5}$/,"User Id does not match the format of U-XXXXX"],
        unique:[true,'UserId already exists']
    },

    email:{
        type:String,
        required:[true, 'Email is required'],
        trim:true,
        lowercase:true,
        match:[/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, "Please enter a valid email address"],
        unique:[true,"Email is already registered. Please enter a unique email address"]
    },

    password:{
        type:String,
        required:[true, 'Password is required'],
        //minimum 8 characters
        minlength:[8,"Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one special character "],
        //must contain at least one uppercase letter, one lowercase letter, one number, and one special character
        validate : {
            validator: function(value){
                return /[A-Z]/.test(value) && /[a-z]/.test(value) && /[0-9]/.test(value) && /[^a-zA-Z0-9\s]/.test(value) 
            },
            message: "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character"
        }
       
    },

    fullname: {
        type:String,
        required : [true,"Full Name is required"],
        trim:true,
        minlength:[2, "Full Name must be at least 2 characters"],
        maxlength:[100, "Full Name cannot exceed 100 characters"],
        //no numbers or special characters except space hyphen and apostrophe
        validate:{
            validator: function(value){
                return /^[a-zA-Z\s'-]+$/.test(value)
            },
            message:"Full name can only contain letters, spaces hyphens, and apostrophes"
        }
    },

    role:{
        type:String,
        required: [true, "Please select a role"],
        trim:true,
        lowercase:true,
        enum:{
            values:["admin","chef","manager"],
            message: "Please select a valid role from admin, chef or manager"
        },
        
    },

    phone:{
        type:String,
        required:[true,"Phone Number is required"],
        trim:true,
        match: [/^\+61 \d{9}$/,"Phone number must be a valid phone number format, +61 XXXXXXXXX"]
    },

    isLoggedIn:{
        type:Boolean,
        default:false
    }
},
    {
        timestamps:true
    }
)


module.exports = mongoose.model("User",userSchema)