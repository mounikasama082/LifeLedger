const express = require('express')
const router = express.Router()
const { protect } = require('../middleware/authMiddleware')
const {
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
} = require('../controllers/travelController')

// Main routes
router.route('/trips')
    .get(protect, getTrips)
    .post(protect, createTrip)

router.route('/trips/:id')
    .put(protect, updateTrip)
    .delete(protect, deleteTrip)

// Flights routes
router.post('/trips/:id/flights', protect, addFlight)
router.delete('/trips/:id/flights/:flightId', protect, deleteFlight)

// Hotels routes
router.post('/trips/:id/hotels', protect, addHotel)
router.delete('/trips/:id/hotels/:hotelId', protect, deleteHotel)

// Timeline routes
router.post('/trips/:id/timeline', protect, addTimelineItem)
router.delete('/trips/:id/timeline/:itemId', protect, deleteTimelineItem)

module.exports = router
