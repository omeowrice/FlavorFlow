const mongoose = require("mongoose")

const counterSchema = new mongoose.Schema({
    model:{
        type:String,
        required:true,
        enum:{
            values:["R","I","U"]
        },
        unique:true
    },
    counter:{
        type:Number,
        default:0
    }
})

module.exports = mongoose.model("Counter",counterSchema)