const Notification = require('../models/Notification')
const { scanAndGenerateNotifications } = require('../utils/notificationScheduler')

// Fetch all notifications (performs dynamic scan check before returning list)
const getNotifications = async (req, res) => {
    try {
        await scanAndGenerateNotifications(req.user.id)

        const notifications = await Notification.find({ userId: req.user.id }).sort({ createdAt: -1 })
        res.json({ success: true, notifications })
    } catch (err) {
        console.error(err)
        res.status(500).json({ success: false, message: 'Server error fetching notifications' })
    }
}

// Mark notification as read
const markAsRead = async (req, res) => {
    try {
        const notification = await Notification.findOneAndUpdate(
            { _id: req.params.id, userId: req.user.id },
            { read: true },
            { new: true }
        )
        if (!notification) {
            return res.status(404).json({ success: false, message: 'Notification not found' })
        }
        res.json({ success: true, notification })
    } catch (err) {
        console.error(err)
        res.status(500).json({ success: false, message: 'Server error updating notification' })
    }
}

// Mark all as read
const markAllAsRead = async (req, res) => {
    try {
        await Notification.updateMany(
            { userId: req.user.id, read: false },
            { read: true }
        )
        res.json({ success: true, message: 'All notifications marked as read' })
    } catch (err) {
        console.error(err)
        res.status(500).json({ success: false, message: 'Server error updating notifications' })
    }
}

// Delete notification
const deleteNotification = async (req, res) => {
    try {
        const notification = await Notification.findOneAndDelete({ _id: req.params.id, userId: req.user.id })
        if (!notification) {
            return res.status(404).json({ success: false, message: 'Notification not found' })
        }
        res.json({ success: true, message: 'Notification deleted successfully' })
    } catch (err) {
        console.error(err)
        res.status(500).json({ success: false, message: 'Server error deleting notification' })
    }
}

module.exports = {
    getNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification
}
