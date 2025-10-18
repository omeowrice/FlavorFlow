const express = require("express")
const router = express.Router()
const Recipe = require("../models/Recipe");
const Counter = require("../models/Counter")
const User = require("../models/User")
const validateRecipe = require("../middleware/recipe_middleware")

//Gemini Configurations
const { GoogleGenAI } = require("@google/genai")
const ai = new GoogleGenAI({apiKey: "AIzaSyBLJ04c5dk--jd9QI33rl6J7v4KkVzxv44"})

//Translatioin Configurations
const {TranslationServiceClient} = require('@google-cloud/translate');
const translationClient = new TranslationServiceClient();


const projectId = 'fit2095-473303';
const location = 'global';

//Middleware validation
//ensure that only users with role "chef" can access the pages here
const isChef = async (req, res, next) => {
    const queryId = req.query.id
    const user = await User.findOne({isLoggedIn:true,userId:queryId})
    if (!user) {
        return res.status(401).json({
            error: "Unauthorized Error",
            message: "Please login first"
        });
    }

    if (user.role !== "chef") {
        return res.status(403).json({
            error: "Forbidden",
            message: "Only Chefs can access this resource"
        });
    }

    next();
};

// Get all recipes + filtering
router.get("/", isChef, async (req,res)=>{
    let search = req.query.search
    let min_prepTime = req.query.min_prepTime
    let max_prepTime = req.query.max_prepTime
    let filt_cuisineType = req.query.filt_cuisineType  
    let filt_difficulty = req.query.filt_difficulty
    let filt_chef = req.query.filt_chef //users or others
    let sorting = req.query.sorting

    try{
        let query = {}

        if(search){
            query.$or = [
                {title:{$regex:search,$options:"i"}},
                {chef:{$regex:search,$options:"i"}},
                {ingredients:{$elemMatch:{$regex:search,$options:"i"}}},
                {mealType:{$elemMatch:{$regex:search,$options:"i"}}}
            ]
        } 
        
        if(min_prepTime){
            query.prepTime = { $gte: parseInt(min_prepTime)}
        }

        if(max_prepTime){
            query.prepTime = { $lte: parseInt(max_prepTime)}
        }

        if(min_prepTime && max_prepTime){
           query.prepTime = {
                $gte: parseInt(min_prepTime),
                $lte: parseInt(max_prepTime)
            }
        }
        if(filt_cuisineType){
            query.cuisineType = {$regex: filt_cuisineType, $options:"i"}
        }
        if(filt_difficulty){
            query.difficulty = {$regex: filt_difficulty,$options:"i"}
        }
        if(filt_chef){
            query.userId= {$regex: filt_chef, $options:"i"}
        }

        let sortOption = {}
        
        switch(sorting){
            case"mealType":
                sortOption = {mealType:1}
                break
            case "difficulty":
                sortOption = {difficulty:1}
                break
            case "cuisineType":
                sortOption = {cuisineType:1}
                break
            case"prepTime":
                sortOption = {prepTime:1}
                break
            default: 
                sortOption = {}
        }
        
        const recipes = await Recipe.find(query).sort(sortOption)
        return res.status(200).json(recipes)
        
    }
    catch(error){
        console.log(error)
        return res.status(500).json({error:'Server Error',message:'An error occured'})
    }

})

//Get Recipe By ID
router.get("/:id", isChef, async(req,res)=>{
    let id = req.params.id
    try{
        const recipe = await Recipe.findOne({recipeId:id})
        if (recipe){
            return res.status(200).json({
                recipe: recipe
            })
        }
    }
    catch(error){
        res.status(404).json({
            error:"Recipe Not Found",
            message:" Recipe cannot be found within the database."
        })
    }
})

//translate
router.post("/translate", isChef, async (req,res)=>{
    try{
    const { text , targetLanguageCode } = req.body
    let translated;
    
    //validate input
     if (!text || typeof text !== "string" || !text.trim()) {
      return res.status(400).json({
        error: "Validation Error",
        message: "Text to translate cannot be empty.",
      });
    }

    if (!targetLanguageCode || typeof targetLanguageCode !== "string") {
      return res.status(400).json({
        error: "Validation Error",
        message: "Target language code is required.",
      });
    }

    // Construct request
    const request = {
        parent: `projects/${projectId}/locations/${location}`,
        contents: [text],
        mimeType: 'text/plain',
        sourceLanguageCode: 'en',
        targetLanguageCode: targetLanguageCode,
    };

    // Run request
    const [response] = await translationClient.translateText(request);

    for (const translation of response.translations) {
        translated = translation.translatedText
    }

    return res.status(200).json(translated)
    }catch(error){
        console.error("Translation API Error: ", error)
        return res.status(500).json({
            error:"Server Error",
            message:"An unexpected error occured while translating. Please try again later."
        })
    }
})

router.post("/nutrition-analysis", isChef,  async (req,res)=>{
    
    const { 
        title, 
        mealType, 
        ingredients ,
        instructions 
    } = req.body;
    
    if (!title || !mealType || !ingredients || !instructions) {
      return res.status(400).json({
        error: "Validation Error",
        message:
          "Title, meal type, ingredients, and instructions are required for analysis.",
      });
    }
    const inputAiquery = `You are a nutrition and health expert. Analyze the overall healthiness of the following recipe and provide constructive improvement suggestions.

    Recipe Details:
    - Title: ${title}
    - Meal Type: ${mealType}
    - Ingredients: ${ingredients}
    - Instructions: ${instructions}
    Your response must begin with a bolded health rating line in this exact format:
    Health Rating Score: X/10

    After that, structure your response clearly into these sections and do not bold the headings, just separate them line by line will do:
    1. Health Analysis: Describe key health concerns (e.g., sodium, saturated fat, sugar, portion size).
    2. Nutritional Positives: Mention any beneficial ingredients or aspects.
    3. Suggestions for Improvement: Offer realistic, healthier substitutions or preparation adjustments.
    4. Summary: Provide a 1–2 sentence summary on when and for whom this dish might be suitable.

    Keep the tone helpful, factual, and non-judgmental.
    `
    
    try{
        let response = await ai.models.generateContent({
        model:"gemini-2.5-flash",
        contents:inputAiquery
        })
        const result = response.text
        return res.status(200).json(result)
    }catch(error){
        console.log("Nutrition Analysis Error: ", error)
        if(error.name === "FetchError"){
            return res.status(503).json({
                error:"Service Unavailable",
                message:"Unable to reach AI service. Please check your connection."
            })
        }

        return res.status(500).json({
            error:"Server Error",
            message:"An unexpected error occured while analyzing nutrition information. Please try again"
        })
    }
    
})


//Delete Recipe By ID
router.delete("/delete/:recipeId", isChef, async (req,res)=>{
    const recipeid = req.params.recipeId.trim()
    try{
        const currentUser = await User.findOne({isLoggedIn:true})
        const recipe = await Recipe.findOne({recipeId:recipeid})
        if(!recipe){
            return res.status(404).json({
                error:"Recipe ID does not exist",
                message:"Please enter a valid recipeId with the format of 'R-XXXXX"
            })
        }

        const recipeName = recipe.title
        if(recipe.userId !== currentUser.userId){
            return res.status(403).json({
                error:"Forbidden",
                message:"You do not have permission to delete this recipe"
            })
        }

        await Recipe.deleteOne({recipeId:recipe.recipeId})  
        res.status(200).json({
            message:`${recipeName} has been deleted successfully!`
        })
    }catch(error){
        console.error(error)
        return res.status(500).json({error:'Server Error',message:'An error occured'})
    }
})

router.post("/new", isChef, validateRecipe, async(req,res)=>{
    const { 
        title, 
        mealType, 
        cuisineType, 
        prepTime, 
        difficulty, 
        servings, 
        quantity,          
        unit,              
        ingredientName,   
        instructions 
    } = req.body;

    try{
         //recipeId
        let newRecipeId;
        let r_counter = await Counter.findOne({model:"R"})
        if (!r_counter){
            r_counter = await Counter.create({model:"R"})
        }
        let id = parseInt(r_counter.counter)
        id++

        newRecipeId = `R-${id.toString().padStart(5, '0')}`;


        const final_ingredients = []
        for (let i = 0; i < ingredientName.length; i++){
            const q = quantity[i]
            const u = (unit[i] || ''). trim()
            const n = (ingredientName[i] || '').trim()

            const ing_string = [q, u].filter(Boolean).join(' ') + (q || u ? ' ' : '') + n;
            final_ingredients.push(ing_string.trim())
        }

        //instructions
        const arr_instructions = instructions.split('\n')
        .map(i => i.trim())
        .filter(i => i.length >0)

        //getloggedin user
        const user = await User.findOne({isLoggedIn:true})

        //add New Recipe
        const newRecipe = new Recipe({
            recipeId: newRecipeId,
            userId: user.userId,
            title: title,
            chef: user.fullname,
            ingredients: final_ingredients,
            instructions: arr_instructions,
            mealType: mealType,
            cuisineType: cuisineType,
            prepTime: prepTime,
            difficulty: difficulty,
            servings: servings,
            createdDate: new Date()
        });

        await newRecipe.save();
        await Counter.findOneAndUpdate(
            { model: "R" },
            { $inc: { counter: 1 } },
            { new: true, upsert: true }
        );

        return res.status(201).json({
            message: "New recipe created successfully!",
        });
        
    }
    catch(error){
        console.log(error)
        if (error.name === 'ValidationError') {
            const errors = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({
                error:"Validation Error",
                message: errors
            })
        }
        // Handle Duplicate Key Errors
        if (error.code === 11000) {
            const field = Object.keys(error.keyPattern)[0];
            const value = error.keyValue[field];

            return res.status(409).json({
                error: "Duplicate Key Error",
                message: `A record with the same ${field} (${value}) already exists. Please use a different value.`
            });
        }       
        // Generic error handling
        return res.status(500).json({error:'Server Error',message:'An error occured'})

    }
})

//EDIT RECIPE
router.put("/edit/:recipeId", isChef, validateRecipe, async (req,res) => {
    const id = req.params.recipeId
    const { title, mealType, cuisineType, prepTime, difficulty, servings, quantity, unit, ingredientName, instructions } = req.body
    try {
        let recipe = await Recipe.findOne({recipeId:id})
        if (!recipe){
            return res.status(404).json({
                error:"Not Found",
                message:"Recipe not found"
            })
        }

        const user = await User.findOne({isLoggedIn:true})
        if(recipe.userId !== user.userId ){
            return res.status(403).json({
                error:"Forbidden",
                message:"You do not have permission to edit this recipe"
            })
        }

        const final_ingredients = []
        for (let i = 0; i < ingredientName.length; i++){
            const q = Number(quantity[i])
            const u = (unit[i] || ''). trim()
            const n = (ingredientName[i] || '').trim()

            const ing_string = [q, u].filter(Boolean).join(' ') + (q || u ? ' ' : '') + n;
            final_ingredients.push(ing_string.trim())
        }

        const arr_instructions = instructions.split('\n')
        .map(i => i.trim())
        .filter(i => i.length >0)

        recipe.title = title;
        recipe.ingredients = final_ingredients;
        recipe.instructions = arr_instructions;
        recipe.mealType = mealType;
        recipe.cuisineType = cuisineType;
        recipe.prepTime = parseInt(prepTime);
        recipe.difficulty = difficulty;
        recipe.servings = parseInt(servings);
        
        await recipe.save()
        
        console.log("Recipe Updated")
        res.status(200).json({
            message:"Recipe updated successfully"
        })
        

    } catch(error){
        console.log(error)
        const parsedIngredients = [];
        for (let i = 0; i < Math.max(quantity.length, unit.length, ingredientName.length); i++) {
            parsedIngredients.push({
                quantity: quantity[i] || '',
                unit: unit[i] || '',
                name: ingredientName[i] || ''
            });
        }
        
        // Handle Mongoose validation errors
        if (error.name === 'ValidationError') {
            const errors = Object.values(error.errors).map(err => err.message);
            console.log(errors)
            return res.status(400).json({
                error:"Validation Error",
                message: errors.join('\n')
            })
        }
        
        // Handle duplicate key errors
        if (error.code === 11000) {
            const field = Object.keys(error.keyPattern)[0] 
            const errors = `${field.charAt(0).toUpperCase() + field.slice(1)} already exists`
            return res.status(409).json({
                error:"Duplicate Eror",
                message: errors
            })
        } 
        
        return res.status(500).json({
            error:"Server Error",
            message: error.message
        })
    }
})

module.exports = router