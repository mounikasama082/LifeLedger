const cron = require('node-cron')
const Event = require('../models/Event')
const Trip = require('../models/Trip')
const Notification = require('../models/Notification')
const User = require('../models/User')

// Scans Travel and Calendar dates and inserts alerts for items in next 7 days
const scanAndGenerateNotifications = async (userId) => {
    try {
        const now = new Date()
        const nextWeek = new Date()
        nextWeek.setDate(now.getDate() + 7)

        // 1. Scan Calendar Birthdays and Reminders
        const upcomingEvents = await Event.find({
            userId,
            date: { $gte: now, $lte: nextWeek },
            type: { $in: ['birthday', 'reminder', 'appointment'] }
        })

        for (const event of upcomingEvents) {
            // Verify if alert already exists for this event
            const exists = await Notification.findOne({ userId, relatedId: event._id })
            if (!exists) {
                let msg = `Upcoming ${event.type}: "${event.title}"`
                if (event.type === 'birthday') msg = `It is ${event.title}'s birthday soon!`

                await Notification.create({
                    userId,
                    type: event.type === 'birthday' ? 'birthday' : 'reminder',
                    message: `${msg} on ${new Date(event.date).toLocaleDateString()}`,
                    relatedId: event._id,
                    triggerDate: new Date()
                })
            }
        }

        // 2. Scan Travel Trips
        const upcomingTrips = await Trip.find({
            userId,
            startDate: { $gte: now, $lte: nextWeek }
        })

        for (const trip of upcomingTrips) {
            // Verify if alert already exists for this trip
            const exists = await Notification.findOne({ userId, relatedId: trip._id })
            if (!exists) {
                await Notification.create({
                    userId,
                    type: 'trip',
                    message: `Get ready! Your trip to "${trip.destination}" starts on ${new Date(trip.startDate).toLocaleDateString()}!`,
                    relatedId: trip._id,
                    triggerDate: new Date()
                })
            }
        }
    } catch (err) {
        console.error('Error scanning notifications:', err)
    }
}

// Background scheduler running every day at midnight to scan all users
const initScheduler = () => {
    cron.schedule('0 0 * * *', async () => {
        console.log('Running daily global scan for reminders...')
        try {
            const users = await User.find({})
            for (const user of users) {
                await scanAndGenerateNotifications(user._id)
            }
        } catch (err) {
            console.error('Scheduler scan error:', err)
        }
    })
    console.log('Notification daily cron job initialized.')
}

module.exports = {
    scanAndGenerateNotifications,
    initScheduler
}
