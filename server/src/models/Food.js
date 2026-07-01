const mongoose = require('mongoose')

const foodSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true,
        trim: true,
    },
    calories: {
        type: Number, // per 100g
        required: true,
    },
    protein: {
        type: Number, // per 100g
        required: true,
    },
    carbs: {
        type: Number, // per 100g
        required: true,
    },
    fat: {
        type: Number, // per 100g
        required: true,
    },
})

module.exports = mongoose.model('Food', foodSchema)
