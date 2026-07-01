const mongoose = require('mongoose')

const weightRecordSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    weight: {
        type: Number,
        required: [true, 'Please enter your weight'],
    },
    height: {
        type: Number, // Stored to re-calculate BMI if needed
        required: [true, 'Please enter your height'],
    },
    bmi: {
        type: Number,
        required: true,
    },
    date: {
        type: Date,
        default: Date.now,
    },
}, {
    timestamps: true,
})

module.exports = mongoose.model('WeightRecord', weightRecordSchema)
