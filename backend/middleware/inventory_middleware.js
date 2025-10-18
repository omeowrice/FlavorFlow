const validateInventoryItem = (req,res,next)=>{
    const errors = []
    const { ingredientName, quantity, unit, category, purchaseDate, expirationDate, location, cost } = req.body

    if(!ingredientName || typeof ingredientName !== "string" || ingredientName.trim().length === 0 ){
        errors.push(`Invalid ingredient name: ingredient name should not be empty and should be a string datatype.`)
    }

    if(!quantity || typeof quantity !== "number" || quantity <= 0){
        errors.push("Please enter a positive number for quantity with at most two decimal places")
    }

    if(!unit || typeof unit !== "string" || unit.trim().length === 0){
        errors.push("Please enter a unit")
    }

    if(!category || typeof category !== "string" || category.trim().length === 0){
        errors.push("Please enter a category")
    }
    
    //check for format only
    const date_format = /^\d{4}-\d{2}-\d{2}$/
    if(!purchaseDate || typeof purchaseDate !== "string" || purchaseDate.trim().length === 0){
        errors.push("Please enter a valid purchase date")
    }
    if(purchaseDate && !date_format.test(purchaseDate.trim())){
        errors.push("Purchase Date must be in a valid format of DD/MM/YYYY")
    }
    if(purchaseDate && date_format.test(purchaseDate.trim())){
        const purchase = new Date(purchaseDate);
        const today = new Date();
        const purchaseDateStr = purchase.toISOString().split('T')[0];
        const todayDateStr = today.toISOString().split('T')[0];
        if(purchaseDateStr>todayDateStr){
            errors.push("Purchase Date must not be in the future");
        }
    }


    if(!expirationDate || typeof expirationDate !== "string" || expirationDate.trim().length === 0){
        errors.push("Please enter a valid expiration Date")
    }
    if(expirationDate && !date_format.test(expirationDate.trim())){
        errors.push("Expiration Date must be in a valid format of DD/MM/YYYY")
    }
    if(purchaseDate && expirationDate && date_format.test(purchaseDate.trim()) && date_format.test(expirationDate.trim())){
        const purchase = new Date(purchaseDate);
        const expiration = new Date(expirationDate);
        if(expiration <= purchase){
            errors.push("Expiration Date must be after Purchase Date");
        }
    }
   
    if(!location || typeof location !== "string" || location.trim().length === 0){
        errors.push("Please enter a location")
    }

   if(!cost || typeof cost !== "number" || cost <= 0){
        errors.push("Cost must be a valid price consisting of numbers only in two decimal places")
    }


    if (errors.length > 0){
        console.log("middleware")
        return res.status(400).json({
            error:"Validation Error",
            message:errors.join('\n')
        })
    }

    next();
}

module.exports = validateInventoryItem