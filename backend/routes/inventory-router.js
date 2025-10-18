const express = require("express")
const router = express.Router()
const UserInventory = require("../models/UserInventory")
const Counter = require("../models/Counter")
const validateInventoryItem = require("../middleware/inventory_middleware")
const User = require("../models/User")

const isLoggedIn = async (req, res, next) => {
    const user = await User.findOne({isLoggedIn:true})
    if (!user) {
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
    let sorting = req.query.sorting
    let direction = req.query.direction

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

        direction = parseInt(direction) === -1? -1 : 1

        sortingFields = [
            "ingredientName",
            "purchaseDate",
            "expirationDate",
            "location",
            "quantity",
            "category",
            "cost",
            "createdDate"
        ]

        const sortOption = sortingFields.includes(sorting) ? { [sorting]: direction } : {}

        const inventory = await UserInventory.find(pipeline).collation({locale: "en", strength: 2 }).sort(sortOption)
        
        //get total inventory Value
        const fullinventory = await UserInventory.find({})
        let totalValue = 0
        fullinventory.forEach((s)=>{totalValue = totalValue + s.cost})
        totalValue = totalValue.toFixed(2)
        
        return res.status(200).json({
            allitems: inventory,
            totalValue
        })
            
    }
    catch(error){
        console.log(error)
        return res.status(500).json({error:'Server Error',message:'An error occured'})
    }
})


router.post("/new", isLoggedIn, validateInventoryItem, async (req,res)=>{
    const { ingredientName, quantity, unit, category, purchaseDate, expirationDate, location, cost } = req.body
    const getLoggedInUser = await User.findOne({isLoggedIn:true})
    const currentUser = getLoggedInUser.userId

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
        return res.status(201).json({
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
                message: errors.join('\n')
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

router.delete("/delete/:id", isLoggedIn,  async (req,res)=>{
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