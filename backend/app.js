const express = require("express")

//database import
const connect = require('./db/connection')
const User = require('./models/User')
const Recipe = require('./models/Recipe')
const UserInventory = require("./models/UserInventory")

const app = express()
app.use(express.json())
app.use(express.static("./dist/assignment-3/browser"))

//routes
const recipeRouter = require('./routes/recipe-router')
const inventoryRouter = require('./routes/inventory-router')
const userRouter = require('./routes/user-router')


/*      ADDED API TO THE ROUTES          */
app.use("/api/inventory/34898212",inventoryRouter)
app.use("/api/recipes/34898212",recipeRouter)
app.use("/api/user",userRouter)
/*                                         */

//socket.io Configuration
const { Server } = require('socket.io')
const { createServer } = require('http')
const server = createServer(app)

const io = new Server(server, {})

//Text to Speech Configurations
const textToSpeech = require("@google-cloud/text-to-speech")
const t2sClient = new textToSpeech.TextToSpeechClient()

//start server
async function startServer(){
    try{
        await connect()

        server.listen(8080, '0.0.0.0',()=>{
            console.log("Server is running")
        })
        

    } catch(error){
        console.error("Failed to start server.Error: ", error)
    }
}


startServer()

io.on("connection", socket => {
    console.log("new connection made from client with ID=", socket.id)

    socket.on("requestAudio", (data)=>{
        const { text } = data
        const request = {
            input: {text:text},
            voice : {languageCode:"en-US","name":"en-US-Chirp3-HD-Leda"},
            audioConfig: {audioEncoding: "MP3"}
        }

        t2sClient.synthesizeSpeech(request, (err,res)=>{
        if(err){
            console.error("Audio generation Error: ", err)
            socket.emit('audioFile', {error:true})
            return
        }
        socket.emit('audioFile', { audio: res.audioContent, error:false})
        })
    })

    socket.on('disconnect', ()=>{
        console.log('Client Disconnected: ', socket.id)
    })
})

//get currently logged in user
app.get('/api/user-34898212', async (req, res) => {
    try{
        const user = await User.findOne({isLoggedIn:true})
        if (!user) {
            return res.status(404).json({
                error: 'Not Found Error',
                message: 'No User Logged In Yet'
            });
        }

        return res.status(200).json({
            userId: user.userId,
            fullname: user.fullname,
            email: user.email,
            role: user.role,
            phone: user.phone
        });
    }catch(error){
        console.error("Server Error:", error)
        return res.status(500).json({error:'Server Error',message:'An error occured'})
    }
    
});

//logged in homepage stats
app.get('/api/home-34898212', async(req, res) => {
    //no one logged in ; return unauthorized
    const queryId = req.query.id
    if(!queryId){
        return res.status(401).json({
                error: 'Unauthorized Error',
                message: 'Please Login First'
            });
    }

    try{

        //query param present, but is not logged in
        const user = await User.findOne({isLoggedIn:true, userId : queryId})
        if (!user) {
            return res.status(401).json({
                error: 'Unauthorized Error',
                message: 'Please Login First'
            });
        }

        const role = user.role

        const allrecipes = await Recipe.countDocuments()
        const allitems = await UserInventory.countDocuments()
        const allusers = await User.countDocuments()

        if (role === "chef" || role === "admin" || role === "manager"){ 
            return res.status(200).json({
                r_total: allrecipes,
                i_total: allitems,
                u_total: allusers,
            })
        } else {
            return res.status(403).json({
                error:"Forbidden",
                message:"You do not have permission to access this page"
            })
        }
    }
    catch(error){
        console.error(error)
        return res.status(500).json({error:'Server Error',message:'An error occured'})
    }      
})

//login
app.post("/api/login-34898212",async (req,res)=>{
    const { email , password }= req.body
    const queryId = req.query.id

    try{
        //get currently logged in
        const current = await User.findOne({isLoggedIn:true})
        if(current){
            return res.status(409).json({
                error:"Conflict Error",
                message:"There is a user logged in already"
            })
        }
        if(queryId){
            //query param present, and is logged in
            const user = await User.findOne({isLoggedIn:true, userId : queryId})
            if (user) {
                //return status code to be directed to homepage
                return res.status(409).json({
                    error: 'Already Logged In',
                    message: 'You are already logged in. Please log out first if you want to login as a different user.'
                });
            }
        }
    
        if(!email || !password){
            return res.status(400).json({ 
                error: 'Validation Error',
                message: 'Email and password are required' 
            });
        }

        const user = await User.findOne({email:email})
        if(!user){
            //if email is invalid
            return res.status(404).json({ 
                error: 'Account Not Found',
                message: 'Account not found' 
            });
        }
        //email is valid and password is correct
        if(String(password) === String(user.password)){
            const loggedInuser = {
                userId: user.userId,
                fullname: user.fullname,
                email: user.email,
                role: user.role,
                phone: user.phone || ''
            };
            
            await User.findOneAndUpdate(
                {email:loggedInuser.email},
                {$set : {isLoggedIn:true}}
            )

            console.log('User logged in:', loggedInuser.email);

            return res.status(200).json({
                message: 'Login successful',
                user: user
            });
        } else {
            console.log("Error:Invalid Credentials")

            return res.status(400).json({ 
                error: 'Invalid Credentials',
                message: 'Invalid Credentials! Please try again' 
            });

    }
} catch(error){
        console.error(error)
        return res.status(500).json({error:'Server Error',message:'An error occured'})
    }
})

//logout
app.post("/api/logout-34898212",async (req,res)=>{
    const queryId = req.query.id
    console.log("queryId passed into api.logout",queryId)

    //there is no user logged in
    if(!queryId){
        return res.status(401).json({
            error: 'Unauthorized Error',
            message: 'You cannot logout without logging in. '
        });
    }

    try {
        const user = await User.findOne({isLoggedIn:true, userId : queryId})
        if(!user){
            return res.status(401).json({
                error: "Unauthorized Error",
                message: "There is no user currently logged in"
            });
        } else {
             await User.findOneAndUpdate(
                {userId:queryId},
                {$set: {isLoggedIn:false}}
            )

            
            console.log("Logout Successful")
            res.status(200).json({
                message:"Logout Successfully!"
            })
        }

    }catch(error){
        console.log("Logout Failed: ", error)
        return res.status(500).json({
            error:"Internal Server Error",
            message:"Something went wrong"
        })
    }
})
    
app.use((req, res) => {
    res.status(404).json({ 
        error: 'Not Found',
        message: 'Route not found' 
    });
})


