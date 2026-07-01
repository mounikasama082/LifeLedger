const express = require('express')
const { getEvents, addEvent, deleteEvent } = require('../controllers/calendarController')
const { protect } = require('../middleware/authMiddleware')

const router = express.Router()

// Secure all calendar routes
router.get('/events', protect, getEvents)
router.post('/events', protect, addEvent)
router.delete('/events/:id', protect, deleteEvent)

module.exports = router
