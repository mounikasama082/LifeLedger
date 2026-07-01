const Event = require('../models/Event')
const Trip = require('../models/Trip')
const Transaction = require('../models/Transaction')
const Document = require('../models/Document')
const NutritionLog = require('../models/NutritionLog')

// Global Search Controller queries all five collections concurrently
const globalSearch = async (req, res) => {
    try {
        const { q } = req.query
        if (!q) {
            return res.json({ success: true, results: [] })
        }

        const regex = new RegExp(q, 'i')

        // Fetch matches concurrently using Promise.all
        const [events, trips, transactions, documents, nutrition] = await Promise.all([
            Event.find({ userId: req.user.id, $or: [{ title: regex }, { description: regex }] }).limit(10),
            Trip.find({ userId: req.user.id, $or: [{ destination: regex }, { notes: regex }] }).limit(10),
            Transaction.find({ userId: req.user.id, $or: [{ category: regex }, { description: regex }] }).limit(10),
            Document.find({ userId: req.user.id, $or: [{ title: regex }, { fileName: regex }, { category: regex }] }).limit(10),
            NutritionLog.find({ userId: req.user.id, name: regex }).limit(10)
        ])

        const results = []

        // Standardize output shape: { id, title, type, subtitle, tab }
        events.forEach(event => {
            results.push({
                id: event._id,
                title: event.title,
                type: 'Event',
                subtitle: `${event.type.toUpperCase()} • ${new Date(event.date).toLocaleDateString()}`,
                tab: 'calendar'
            })
        })

        trips.forEach(trip => {
            results.push({
                id: trip._id,
                title: trip.destination,
                type: 'Trip',
                subtitle: `${new Date(trip.startDate).toLocaleDateString()} - ${new Date(trip.endDate).toLocaleDateString()}`,
                tab: 'travel'
            })
        })

        transactions.forEach(tx => {
            results.push({
                id: tx._id,
                title: tx.category,
                type: 'Transaction',
                subtitle: `${tx.type.toUpperCase()} of $${tx.amount.toLocaleString()} (${tx.description || 'no description'})`,
                tab: 'finance'
            })
        })

        documents.forEach(doc => {
            results.push({
                id: doc._id,
                title: doc.title,
                type: 'Document',
                subtitle: `${doc.category.toUpperCase()} • ${doc.fileName}`,
                tab: 'documents'
            })
        })

        nutrition.forEach(n => {
            results.push({
                id: n._id,
                title: n.name,
                type: 'Nutrition',
                subtitle: `${n.amount}g • ${n.calories} kcal`,
                tab: 'nutrition'
            })
        })

        res.json({ success: true, results })
    } catch (err) {
        console.error(err)
        res.status(500).json({ success: false, message: 'Server error performing search' })
    }
}

module.exports = {
    globalSearch
}
