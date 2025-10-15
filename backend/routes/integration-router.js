const express = require("express")
const router = express.Router()
const User = require("../models/User")
const Counter = require("../models/Counter")
const UserInventory = require("../models/UserInventory")

router.get("/dashboard",async (req,res)=>{
    try{
        const inventoryCount = await UserInventory.countDocuments()

        let today = new Date()
        let afterThreeDays = new Date(today)
        afterThreeDays.setDate(today.getDate() + 3)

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

        return res.status(200).json({inventoryCount,expiring,lowstock,totalValue})
    }catch(error){
        console.log(error)
    }
})

module.exports = router