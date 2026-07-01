const Event = require('../models/Event')

// @desc    Get all calendar events for user
// @route   GET /api/calendar/events
const getEvents = async (req, res) => {
    try {
        const events = await Event.find({ userId: req.user.id }).sort({ date: 1, time: 1 })
        res.json({ success: true, events })
    } catch (err) {
        console.error(err)
        res.status(500).json({ success: false, message: 'Server error fetching events' })
    }
}

// @desc    Add a new calendar event
// @route   POST /api/calendar/events
const addEvent = async (req, res) => {
    try {
        const { title, type, date, time, description, member } = req.body

        if (!title || !type || !date) {
            return res.status(400).json({ success: false, message: 'Title, type, and date are required' })
        }

        const event = await Event.create({
            userId: req.user.id,
            title,
            type,
            date: new Date(date),
            time,
            description,
            member: member || 'General'
        })

        res.status(201).json({ success: true, event })
    } catch (err) {
        console.error(err)
        res.status(500).json({ success: false, message: 'Server error creating event' })
    }
}

// @desc    Delete a calendar event
// @route   DELETE /api/calendar/events/:id
const deleteEvent = async (req, res) => {
    try {
        const event = await Event.findOne({ _id: req.params.id, userId: req.user.id })

        if (!event) {
            return res.status(404).json({ success: false, message: 'Event not found' })
        }

        await event.deleteOne()
        res.json({ success: true, message: 'Event removed successfully' })
    } catch (err) {
        console.error(err)
        res.status(500).json({ success: false, message: 'Server error deleting event' })
    }
}

module.exports = {
    getEvents,
    addEvent,
    deleteEvent
}
