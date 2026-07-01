const mongoose = require('mongoose')

const eventSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    title: {
        type: String,
        required: [true, 'Please enter event title'],
        trim: true,
    },
    type: {
        type: String,
        enum: ['event', 'appointment', 'birthday', 'reminder'],
        required: [true, 'Please select event type'],
    },
    member: {
        type: String,
        enum: ['Olivia', 'Ethan', 'Dad', 'Mom', 'General'],
        default: 'General',
    },
    date: {
        type: Date,
        required: [true, 'Please select date'],
    },
    time: {
        type: String, // Stored as "HH:MM" e.g., "14:30"
        default: '',
    },
    description: {
        type: String,
        default: '',
        trim: true,
    },
}, {
    timestamps: true,
})

module.exports = mongoose.model('Event', eventSchema)
