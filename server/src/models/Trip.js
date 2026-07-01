const mongoose = require('mongoose')

const flightSchema = new mongoose.Schema({
    airline: { type: String, default: '' },
    flightNumber: { type: String, default: '' },
    departureAirport: { type: String, default: '' },
    arrivalAirport: { type: String, default: '' },
    departureTime: { type: String, default: '' },
    arrivalTime: { type: String, default: '' }
})

const hotelSchema = new mongoose.Schema({
    name: { type: String, default: '' },
    address: { type: String, default: '' },
    checkIn: { type: String, default: '' },
    checkOut: { type: String, default: '' },
    confirmationNumber: { type: String, default: '' }
})

const timelineItemSchema = new mongoose.Schema({
    time: { type: String, default: '' },
    activity: { type: String, required: true },
    description: { type: String, default: '' }
})

const tripSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    destination: {
        type: String,
        required: [true, 'Please enter destination'],
        trim: true
    },
    startDate: {
        type: Date,
        required: [true, 'Please enter start date']
    },
    endDate: {
        type: Date,
        required: [true, 'Please enter end date']
    },
    flights: [flightSchema],
    hotels: [hotelSchema],
    timeline: [timelineItemSchema],
    notes: {
        type: String,
        default: ''
    }
}, {
    timestamps: true
})

module.exports = mongoose.model('Trip', tripSchema)
