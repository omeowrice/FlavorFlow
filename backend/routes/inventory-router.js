const express = require("express")
const router = express.Router()
const UserInventory = require("../models/UserInventory")
const Counter = require("../models/Counter")
const Recipe = require('../models/Recipe')
const validateInventoryItem = require("../middleware/inventory_middleware")

const isLoggedIn = (req, res, next) => {
    if (!req.app.get("userCredentials")) {
        return res.status(401).json({
            error: "Unauthorized Error",
            message: "Please login first"
        });
    }
    next();
};

router.get("/dashboard",isLoggedIn, async(req,res)=>{
    console.log("uh")
})

//get inventory by id
router.get("/:id", isLoggedIn, async(req,res)=>{
    const id = req.params.id
    try{
        const getItem = await UserInventory.findOne({inventoryId:id})
        if (getItem){
            return res.json({
                item:getItem
            })
        }

    }catch(error){
        res.status(404).json({
            error:"Item Not Found",
            message:" Inventory Item cannot be found within the database."
        })
    }

})

//get all inventory
router.get("/",isLoggedIn,async (req,res)=>{
    let query = req.query.search
    let filt_location = req.query.filt_location
    let filt_category = req.query.filt_category

    try{
        let pipeline =  {}

        if(query){
            pipeline.$or = [
                {ingredientName:{$regex:query,$options:"i"}},
                {inventoryId:{$regex:query,$options:"i"}},
                {userId:{$regex:query,$options:"i"}}
            ]
        }

        if(filt_location){
            pipeline.location = {$regex: filt_location,$options:"i"}
        }
        if(filt_category){
            pipeline.category = {$regex:filt_category,$options:"i"}
        }

        const inventory = await UserInventory.find(pipeline)
        
        return res.status(201).json({
            allitems: inventory
        })
            
    }
    catch(error){
        console.log(error)
        return res.status(500).json({error:'Server Error',message:'An error occured'})
    }
})

router.get("/dash-stats",isLoggedIn,async(req,res)=>{
    try{
        const inventory = await UserInventory.countDocuments()
        console.log(inventory)
        return res.status(200).json(inventory)

    }catch(error){
        console.log(error)
    }
})

// router.get("/dashboard",isLoggedIn,async(req,res)=>{
//     try{
//         console.log("FINALLY IN ROUTER")
//         const today = new Date()
//         const afterThreeDays = new Date(today)
//         afterThreeDays.setDate(today.getDate() + 3)

//         const inventory = await UserInventory.countDocuments()
//         let expiring = await UserInventory.find({
//             expirationDate:{
//                 $gte:today,
//                 $lte:afterThreeDays
//             }
//         })

//         let lowstock = await UserInventory.find({
//             quantity : {
//                 $lt :  2
//             }
//         })
//         let totalValue = await UserInventory.aggregate([
//             {
//                 $group : {
//                     _id: null,
//                     totalValue: {$sum:"$cost"}
//                 }
//             }
//         ])

//         if(totalValue.length !== 0){
//             totalValue = totalValue[0].totalValue
//         } else{
//             totalValue = 0
//         }

//          const responseData = {
//             lowstock: lowstock,
//             totalValue: totalValue,
//             items: inventory,
//             expiring
//         };
        
//         return res.status(200).json(responseData);


//     }catch(error){
//         console.log(error)
//     }
// })


router.post("/new", isLoggedIn, validateInventoryItem, async (req,res)=>{
    const { ingredientName, quantity, unit, category, purchaseDate, expirationDate, location, cost } = req.body
    const currentUser = req.app.get("userCredentials").userId

    try{
        //inv id
        let newInventoryId;
        let i_counter = await Counter.findOne({model:"I"})
        if (!i_counter){
            i_counter = await Counter.create({model:"I"})
        }
        let id = parseInt(i_counter.counter)
        id++
        newInventoryId = `I-${id.toString().padStart(5,'0')}`

        const newInventory = new UserInventory({
            inventoryId: newInventoryId,
            userId:currentUser,
            ingredientName: ingredientName,
            quantity:Number(quantity),
            unit:unit,
            category:category,
            purchaseDate: purchaseDate,
            expirationDate: expirationDate,
            location:location,
            cost: Number(cost),
            createdDate: new Date()
        })

        await newInventory.save()
        await Counter.findOneAndUpdate(
            {model: "I"},
            { $inc: {counter : 1}},
            { new :true, upsert: true}
        )
        console.log("New Inventory Added")
        return res.status(200).json({
            message: `${ingredientName} addedd successfully!`
        })
    }
    catch(error){
        if (error.name === 'ValidationError'){
            const errors = Object.values(error.errors).map(err => err.message)
            return res.status(400).json({
                error:"Validation Error",
                message: errors
            })
        }

        if (error.code === 11000) {
            const field = Object.keys(error.keyPattern)[0] 
            const value = error.keyValue[field];
            const errors = `${field.charAt(0).toUpperCase() + field.slice(1)} already exists`
            return res.status(409).json({
                error:"Duplicate Error",
                message: errors
            })
        }

        console.log(error)
        return res.status(500).json({error:'Server Error',message:'An error occured'})
        
    }

})


router.put("/edit/:id", isLoggedIn, validateInventoryItem, async (req,res)=>{
    const id = req.params.id.trim()
    const { ingredientName , quantity, unit, category , purchaseDate, expirationDate, location, cost } = req.body
    try{

        const getInventory = await UserInventory.findOne({inventoryId:id})

        if (!getInventory){
            return res.status(404).json({
                error:"Not Found",
                message: "Item not found"
            })
        }   

       const updated = await UserInventory.findOneAndUpdate(
            {inventoryId:id},
            {$set:
                {
                    ingredientName: ingredientName,
                    quantity: parseFloat(quantity),
                    unit:unit,
                    category:category,
                    purchaseDate: purchaseDate,
                    expirationDate: expirationDate,
                    location:location,
                    cost:parseFloat(cost)
                }
            },
            {
                new:true,
                runValidators:true
            }
        )

        if(updated){
        
            console.log("Inventory Updated")
            res.status(200).json({
                message:"Recipe updated successfully"
            })
        }
            
    }catch(error){
        console.error(error)

        if (error.name === 'ValidationError') {
            const errors = Object.values(error.errors).map(err => err.message);
            console.log(errors)
            return res.status(400).json({
                error:"Validation Error",
                message: errors.join(' ')
            })
        }

        if (error.code === 11000) {
            const field = Object.keys(error.keyPattern)[0] 
            const errors = `${field.charAt(0).toUpperCase() + field.slice(1)} already exists`
            return res.status(409).json({
                error:"Duplicate Eror",
                message: errors
            })
        } 
        
       return res.status(500).json({error:'Server Error',message:'An error occured'})
    }
})

router.delete("/delete/:id", async (req,res)=>{
    let id = req.params.id.trim()
    try{
        const inventory = await UserInventory.findOne({inventoryId:id})
        if(!inventory){
            return res.status(404).json({
                error:"Inventory Not Found",
                message: "Inventory Item not Found."
            })
        }

        const itemName = inventory.ingredientName
        await UserInventory.deleteOne({inventoryId:id})
        res.status(200).json({
            message:`${itemName} deleted successfully!`
        })
    }
    catch(error){
        console.error(error)
    }

})

module.exports = router