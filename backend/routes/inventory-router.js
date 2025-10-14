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
        
        console.log(inventory)
        return res.status(201).json({
            allitems: inventory
        })
            
    }
    catch(error){
        console.log(error)
        return res.status(500).json({error:'Server Error',message:'An error occured'})
    }
})

router.get("/dashboard",isLoggedIn,async(req,res)=>{
    try{
        const today = new Date()
        const afterThreeDays = new Date(today)
        afterThreeDays.setDate(today.getDate() + 3)

        const inventory = await UserInventory.countDocuments()
        let expiring = await UserInventory.find({
            expirationDate:{
                $gte:today,
                $lte:afterThreeDays
            }
        })

        let lowstock = await UserInventory.find({
            quantity : {
                $lt :  2
            }
        })
        let totalValue = await UserInventory.aggregate([
            {
                $group : {
                    _id: null,
                    totalValue: {$sum:"$cost"}
                }
            }
        ])

        if(totalValue.length !== 0){
            totalValue = totalValue[0].totalValue
        } else{
            totalValue = 0
        }

         const responseData = {
            lowstock: lowstock,
            totalValue: totalValue,
            items: inventory,
            expiring
        };
        
        return res.status(200).json(responseData);


    }catch(error){
        console.log(error)
    }
})
module.exports = router