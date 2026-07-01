const Trip = require('../models/Trip')

// Get all trips for the authenticated user
const getTrips = async (req, res) => {
    try {
        const trips = await Trip.find({ userId: req.user.id }).sort({ startDate: 1 })
        res.json({ success: true, trips })
    } catch (err) {
        console.error(err)
        res.status(500).json({ success: false, message: 'Server error fetching trips' })
    }
}

// Create a new basic trip
const createTrip = async (req, res) => {
    try {
        const { destination, startDate, endDate } = req.body
        if (!destination || !startDate || !endDate) {
            return res.status(400).json({ success: false, message: 'Destination, start and end dates are required' })
        }

        const trip = await Trip.create({
            userId: req.user.id,
            destination,
            startDate: new Date(startDate),
            endDate: new Date(endDate)
        })
        res.status(201).json({ success: true, trip })
    } catch (err) {
        console.error(err)
        res.status(500).json({ success: false, message: 'Server error creating trip' })
    }
}

// Update trip details (like notes or destination)
const updateTrip = async (req, res) => {
    try {
        const trip = await Trip.findOneAndUpdate(
            { _id: req.params.id, userId: req.user.id },
            req.body,
            { new: true }
        )
        if (!trip) {
            return res.status(404).json({ success: false, message: 'Trip not found' })
        }
        res.json({ success: true, trip })
    } catch (err) {
        console.error(err)
        res.status(500).json({ success: false, message: 'Server error updating trip' })
    }
}

// Delete trip
const deleteTrip = async (req, res) => {
    try {
        const trip = await Trip.findOneAndDelete({ _id: req.params.id, userId: req.user.id })
        if (!trip) {
            return res.status(404).json({ success: false, message: 'Trip not found' })
        }
        res.json({ success: true, message: 'Trip removed successfully' })
    } catch (err) {
        console.error(err)
        res.status(500).json({ success: false, message: 'Server error deleting trip' })
    }
}

// Add flight nested document
const addFlight = async (req, res) => {
    try {
        const trip = await Trip.findOneAndUpdate(
            { _id: req.params.id, userId: req.user.id },
            { $push: { flights: req.body } },
            { new: true }
        )
        if (!trip) return res.status(404).json({ success: false, message: 'Trip not found' })
        res.json({ success: true, trip })
    } catch (err) {
        console.error(err)
        res.status(500).json({ success: false, message: 'Server error adding flight' })
    }
}

// Delete flight nested document
const deleteFlight = async (req, res) => {
    try {
        const trip = await Trip.findOneAndUpdate(
            { _id: req.params.id, userId: req.user.id },
            { $pull: { flights: { _id: req.params.flightId } } },
            { new: true }
        )
        if (!trip) return res.status(404).json({ success: false, message: 'Trip not found' })
        res.json({ success: true, trip })
    } catch (err) {
        console.error(err)
        res.status(500).json({ success: false, message: 'Server error deleting flight' })
    }
}

// Add hotel nested document
const addHotel = async (req, res) => {
    try {
        const trip = await Trip.findOneAndUpdate(
            { _id: req.params.id, userId: req.user.id },
            { $push: { hotels: req.body } },
            { new: true }
        )
        if (!trip) return res.status(404).json({ success: false, message: 'Trip not found' })
        res.json({ success: true, trip })
    } catch (err) {
        console.error(err)
        res.status(500).json({ success: false, message: 'Server error adding hotel' })
    }
}

// Delete hotel nested document
const deleteHotel = async (req, res) => {
    try {
        const trip = await Trip.findOneAndUpdate(
            { _id: req.params.id, userId: req.user.id },
            { $pull: { hotels: { _id: req.params.hotelId } } },
            { new: true }
        )
        if (!trip) return res.status(404).json({ success: false, message: 'Trip not found' })
        res.json({ success: true, trip })
    } catch (err) {
        console.error(err)
        res.status(500).json({ success: false, message: 'Server error deleting hotel' })
    }
}

// Add timeline item
const addTimelineItem = async (req, res) => {
    try {
        const trip = await Trip.findOneAndUpdate(
            { _id: req.params.id, userId: req.user.id },
            { $push: { timeline: req.body } },
            { new: true }
        )
        if (!trip) return res.status(404).json({ success: false, message: 'Trip not found' })
        res.json({ success: true, trip })
    } catch (err) {
        console.error(err)
        res.status(500).json({ success: false, message: 'Server error adding timeline item' })
    }
}

// Delete timeline item
const deleteTimelineItem = async (req, res) => {
    try {
        const trip = await Trip.findOneAndUpdate(
            { _id: req.params.id, userId: req.user.id },
            { $pull: { timeline: { _id: req.params.itemId } } },
            { new: true }
        )
        if (!trip) return res.status(404).json({ success: false, message: 'Trip not found' })
        res.json({ success: true, trip })
    } catch (err) {
        console.error(err)
        res.status(500).json({ success: false, message: 'Server error deleting timeline item' })
    }
}

module.exports = {
    getTrips,
    createTrip,
    updateTrip,
    deleteTrip,
    addFlight,
    deleteFlight,
    addHotel,
    deleteHotel,
    addTimelineItem,
    deleteTimelineItem
}
