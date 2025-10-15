const validateRecipe = (req, res, next) => {
    const { title, instructions, mealType, cuisineType, prepTime, difficulty, servings, quantity, unit, ingredientName } = req.body;
    const errors = [];
    const floatPattern = /^\d+(\.\d{1,2})?$/

    if (!title || typeof title !== "string" || title.trim().length < 3 || title.trim().length > 100) {
        errors.push("Recipe title is required, must be a string, and should have 3 to 100 characters.");
    }

    if (!mealType || typeof mealType !== "string" || mealType.trim().length === 0) {
        errors.push("Meal type is required and must be a non-empty string.");
    }
    const mealTypeOptions = ["Breakfast", "Lunch", "Dinner", "Snack"];
    if (mealType && typeof mealType === "string" && !mealTypeOptions.includes(mealType)) {
        errors.push("Meal type must be one of: Breakfast, Lunch, Dinner, or Snack.");
    }

    if (!cuisineType || typeof cuisineType !== "string" || cuisineType.trim().length === 0) {
        errors.push("Cuisine type is required and must be a non-empty string.");
    }
    const cuisineTypeOptions = ["Italian", "Asian", "Mexican", "American", "French", "Indian", "Mediterranean", "Other"];
    if (cuisineType && typeof cuisineType === "string" && !cuisineTypeOptions.includes(cuisineType)) {
        errors.push("Cuisine type must be one of: Italian, Asian, Mexican, American, French, Indian, Mediterranean, or Other.");
    }

    if (!prepTime || typeof prepTime !== "number" || prepTime < 1 || prepTime > 480 || !Number.isInteger(prepTime)) {
        errors.push("Prep time must be a string representing a positive integer between 1 and 480 minutes.");
    }

    if (!difficulty || typeof difficulty !== "string" || difficulty.trim().length === 0) {
        errors.push("Difficulty level is required");
    }
    const difficultyOptions = ["Easy", "Medium", "Hard"];
    if (difficulty && typeof difficulty === "string" && !difficultyOptions.includes(difficulty)) {
        errors.push("Difficulty must be one of: Easy, Medium, or Hard.");
    }

    if (!servings || typeof servings !== "number" || servings < 1 || servings > 20 || !Number.isInteger(servings)) {
        errors.push("Servings must be a positive integer between 1 and 20.");
    }

    if (!instructions || typeof instructions !== "string" || instructions.trim().length === 0) {
        errors.push("Instructions are required and must be a non-empty string.");
    }

    if(!quantity || !Array.isArray(quantity)){
        errors.push("Quantity can not be empty and must be an array")
    }
    else if (quantity && Array.isArray(quantity)){
        for (let i = 0; i < quantity.length ; i++){
            if(typeof quantity[i] !== "number" || quantity[i] <= 0){
                errors.push(`Quantity must be positive numbers only`)
            }
        }
    }
    
    const allunit = ["pieces","kg","g","liters","ml","cups", "tbsp", "tsp", "dozen"]
    if(!unit || !Array.isArray(unit)){
        errors.push("Unit cannot be empty and must be an array of strings")
    } else if(unit && Array.isArray(unit)){
        for (let i = 0; i < unit.length ; i++){
            if(!allunit.includes(unit[i]) || typeof allunit[i] !== "string" || allunit[i].trim().length === 0){
                errors.push(`Unit must be within the values: "pieces","kg","g","liters","ml","cups", "tbsp", "tsp", "dozen"`)
            }
        }
    }

    if(!ingredientName || !Array.isArray(ingredientName)){
        errors.push("There must be at least one ingredient")
    } else if ( ingredientName && Array.isArray(ingredientName)){
        for(let i= 0; i < ingredientName.length; i++){
            if(typeof ingredientName[i] !== "string" || ingredientName[i].trim().length === 0 || ingredientName[i].trim().length === 0){
                errors.push(`Ingredient Name cannot be empty`)
                break
            }
        }
    }

    if(
        ingredientName.length !== unit.length ||
        ingredientName.length !== quantity.length
    ){
        errors.push("Please ensure the quantity, unit and ingredients array have the same length . ")
    }

    if (errors.length > 0) {
        return res.status(400).json({
                error:"Validation Error",
                message: errors.join('\n')
            })
    }

    next();
};

module.exports = validateRecipe;
