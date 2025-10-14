const mongoose = require('mongoose')
const url = "mongodb://localhost:27017/fit2095-assg2-34898212"

async function connect(){
    try{
        await mongoose.connect(url)
        console.log(`Connected to MongoDB via Mongoose`)
    }
    catch(error){
        console.log(`Error: `, error)
        throw error
    }
}

module.exports = connect


