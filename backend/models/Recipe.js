const mongoose = require("mongoose")

const recipeSchema = mongoose.Schema({
    recipeId: {
        type:String,
        required:[true,"RecipeId is required"],
        trim:true,
        uppercase:true,
        match:[/^R-\d{5}$/,"RecipeId does not match the format of R-XXXXX"],
        unique:[true,"RecipeId already exists. Please ensure that RecipeId is unique. "]
    },

    userId:{
        type:String,
        required:[true,"User Id is required"],
        trim:true,
        uppercase:true,
        match:[/^U-\d{5}$/,"User Id should be in the format of U-XXXXX"]
    },

    title:{
        type:String,
        required:[true,"Title is required"],
        trim:true,
        minlength:[3, "Title should have at least 3 characters"],
        maxlength: [100, "Title should have at most 100 characters"],
        validate: {
            validator: async function(value){
                const existing = await mongoose.models.Recipe.findOne({
                    title:{$regex: new RegExp(`^${value}$`,"i")},
                    userId:this.userId,
                    _id:{$ne:this._id}
                })
                if(existing){
                    return false
                }
                return true
            },
            message:"You already have a recipe with this title"
        }
    },

    chef:{
        type:String,
        required:[true,"Chef is required"],
        trim:true,
        minlength : [2, "Chef shoudl have at least 2 characters"],
        maxlength: [50, "Chef should have at most 50 characters"],
        //no numbers or special characters except spaces, hyphens and apostrophes
        validate: {
            validator: function(value){
                return /^[a-zA-Z\s'-]+$/.test(value)
            },
            message:"Chef name can only contain letters, spaces, hyphens and apostrophes"
        }
    },

    ingredients:{
        type:[String],
        required:[true,"Ingredients is required"],
        //at least one ingredient
        minlength:[1,"Ingredients should have at least one ingredient"],
        //at most 20 ingredients
        maxlength: [20, "ingredients should only have a maximum of 20"],
        //each ingredients string minimum 3 characters
        validate: [
            { 
                validator: function(value){
                    return value.length >= 1
                },
                message: "Ingredients should have at least one ingredient"
            },
            {
                validator: function(value){
                    return value.length <= 20
                },
                message:"Ingredients should have at most 20 ingredients only"
            },
            {
                validator: function(value){
                    return value.every((ingredient) => ingredient && ingredient.trim().length >= 3)
                },
                message: "Each ingredient must be at least 3 characters long"
            }
        ]
    },

    instructions:{
        type:[String],
        required:[true,"Instructions are required"],
        validate: [
            {
                validator: function(value){
                    return value.length >= 1
                },
                message: "Instructions should have at least one instruction step"
            },
            {
                validator:function(value){
                    return value.length <= 15
                },
                message: "Instructions should have at most 15 instruction steps "
            },
            {
                validator: function(value){
                    return value.every((instruction_step) => instruction_step && instruction_step.trim().length >= 10 )
                },
                message: "Each instruction step should have at least 10 characters"
            }
        ]
    },

    mealType:{
        type:String,
        required: [true, "Please choose a Meal Type"],
        trim:true,
        set: v => v.charAt(0).toUpperCase() + v.slice(1).toLowerCase(),
        enum:{
            values:["Dinner","Breakfast","Lunch","Snack"],
            message:"Please select a valid Meal Type of Breakfast, Lunch, Dinner or Snack"
        },
        
    },

    cuisineType:{
        type:String,
        required:[true,"Please choose a Cuisine Type"],
        trim:true,
        set: v => v.charAt(0).toUpperCase() + v.slice(1).toLowerCase(),
        enum: {
            values:["Italian","Asian","Mexican","American","French","Indian","Mediterranean","Other"],
            message: "Please select a valid Cuisine Type from Italian, Asian, Mexican, American, French, Indian, Mediterranean or Other"
        },
        
    },

    prepTime:{
        type:Number,
        required:[true,"Prep Time is required"],
        validate:{
            validator: function(value){
                return Number.isInteger(value)
            },
            message:"Prep Time must be a positive integer"
        },
        min:[1,"Prep Time should be at least 1 minute"],
        max: [480, "Prep Time shoudl be at most 480 minutes"]
    },

    difficulty:{
        type:String,
        required:[true,"Difficulty is required"],
        trim:true,
        set: v => v.charAt(0).toUpperCase() + v.slice(1).toLowerCase(),
        enum:{
            values:["Easy","Medium","Hard"],
            message:"Please select a valid difficulty from Easy, Medium or Hard"
        },
        
    },

    servings:{
        type:Number,
        required:[true,"Servings is required"],
        validate:{
            validator: function(value){
                return Number.isInteger(value)
            },
            message:"Servings must be a positive integer"
        },
        min:[1,"Servings should be at least 1"],
        max: [20, "Servings should be at most 20"]
    },

    createdDate:{
        type:Date,
        required:[true,"created date is required"],
        validate:[
            {
                validator: function(value){
                    return value <= Date.now()
                },
                message: "Date should be not in the future"
            },
        ]
    },

    viewCount:{
        type:Number,
        default:0
    }
})

recipeSchema.index({userId:1})
recipeSchema.index({cuisineType:1})
recipeSchema.index({difficulty:1})
recipeSchema.index({mealType:1})
recipeSchema.index({prepTime:1})
recipeSchema.index({viewCount:-1})
module.exports = mongoose.model("Recipe",recipeSchema)