const mongoose = require('mongoose')

const inventorySchema = mongoose.Schema({
    inventoryId: {
        type:String,
        required: [true, "Inventory Id is required"],
        trim:true,
        uppercase:true,
        match: [/^I-\d{5}$/,"Inventory Id should be in the format of I-XXXXX"],
        unique:[true,"Inventory Id already exists. Please ensure that Inventory Id is unique."]
    },

    userId:{
        type:String,
        required:[true,"User Id is required"],
        trim:true,
        uppercase:true,
        match:[/^U-\d{5}$/,"User Id should be in the format of U-XXXXX"]
    },

    ingredientName: {
        type: String,
        required:[true,"Ingredient Name is required"],
        trim:true,
        match:[/^[a-zA-Z\s-]+$/,"Ingredient Name should not have numbers or special characters except spaces and hyphens"],
        minlength:[2,"Ingredient name must have a minimum 2 characters"],
        maxlength:[50, "Ingredient name should have at most 50 characters"]
    },

    quantity:{
        type:Number,
        required:[true,"Quantity is required"],
        max:[9999,"Quantity should have at most 9999"],
        validate:{
            validator:function(value){
                return value > 0
            },
            message:"Quantity should be a positive number greater than 0"
        }
        //number supports floats by default
    },

    unit:{
        type:String,
        required:[true,"Unit is required"],
        trim:true,
        lowercase:true,
        enum:{
            values:["pieces","kg","g","liters","ml","cups", "tbsp", "tsp", "dozen"],
            message:`Units should be within these values: "pieces","kg","g","liters","ml","cups", "tbsp", "tsp", "dozen"`
        }
    },

    category:{
        type:String,
        required:[true,"Category is required"],
        trim:true,  
        set: v => v.charAt(0).toUpperCase() + v.slice(1).toLowerCase(),
        enum:{
            values:["Vegetables", "Fruits", "Meat", "Dairy", "Grains", "Spices", "Beverages", "Frozen", "Canned", "Other"],
            message:`Category should be between these values: "Vegetables", "Fruits", "Meat", "Dairy", "Grains", "Spices", "Beverages", "Frozen", "Canned", "Other" `
        }
    },

    purchaseDate:{
        type:Date,
        required:[true,"Purchase Date is required"],
        validate:[
            {
                validator: function(value){
                    return value <= Date.now()
                    //cannot be in the future
                },
                message: "Purchase date cannot be in the future"
        
            }
        ]
    },

    expirationDate:{
        type:Date,
        required:[true,'Expiration date is required'],
        validate:[
            {
                validator: function(value){
                    if (!this.purchaseDate) return true; 
                    return value >= this.purchaseDate
                },
                message: "Expiration date must be after purchase date"
        
            },
        ]
    },

    location:{
        type:String,
        required:[true,"Location is required"],
        trim:true,
        set: v => v.charAt(0).toUpperCase() + v.slice(1).toLowerCase(),
        enum:{
            values:["Fridge", "Freezer", "Pantry", "Counter", "Cupboard"],
            message: `Location should be one of the following: "Fridge", "Freezer", "Pantry", "Counter", "Cupboard" `
        }
    },

    cost:{
        type:Number,
        required:[true,"Cost is required"],
        min:[0.01,"Minimum cost should be above $0.01"],
        max:[999.99,"Maximum cost is $999.99"],
        validate:{
            validator: function(value){
                //?: - grouping without capturing, where the optional part wont need to be extracted later on using match()
                return /^\d{1,3}(?:\.\d{1,2})?$/.test(value)
            },
            message:"Cost should be a positive number with maximum two decimal places."
        }
    },

    createdDate:{
        type:Date,
        required:[true,"Created Date is required"],
        validate:[
            {
                validator: function(value){
                    return value <= Date.now()
                    //cannot be in the future
                },
                message: "Created date cannot be in the future"
        
            },
             
        ]
    }
})

inventorySchema.index({expirationDate:1})
inventorySchema.index({category:1})
inventorySchema.index({location:1})
inventorySchema.index({quantity:1})
inventorySchema.index({purchaseDate:1})
inventorySchema.index({cost:1})
inventorySchema.index({ingredientName:1,expirationDate:1})
inventorySchema.index({purchaseDate:1,category:1})
module.exports = mongoose.model("UserInventory",inventorySchema)