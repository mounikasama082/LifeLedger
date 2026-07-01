const mongoose = require('mongoose')

const nutritionLogSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    name: {
        type: String,
        required: [true, 'Please enter food name'],
        trim: true,
    },
    calories: {
        type: Number, // total for this logged portion
        required: true,
    },
    protein: {
        type: Number, // total for this logged portion
        required: true,
    },
    carbs: {
        type: Number, // total for this logged portion
        required: true,
    },
    fat: {
        type: Number, // total for this logged portion
        required: true,
    },
    amount: {
        type: Number, // in grams
        required: [true, 'Please enter amount in grams'],
    },
    date: {
        type: Date,
        default: Date.now,
    },
}, {
    timestamps: true,
})

module.exports = mongoose.model('NutritionLog', nutritionLogSchema)

