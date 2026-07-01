const mongoose = require('mongoose')
const Transaction = require('../models/Transaction')

// @desc    Get all transactions for user
// @route   GET /api/finance/transactions
const getTransactions = async (req, res) => {
    try {
        const transactions = await Transaction.find({ userId: req.user.id }).sort({ date: -1 })
        res.json({ success: true, transactions })
    } catch (err) {
        console.error(err)
        res.status(500).json({ success: false, message: 'Server error fetching transactions' })
    }
}

// @desc    Add a new transaction
// @route   POST /api/finance/transactions
const addTransaction = async (req, res) => {
    try {
        const { type, category, amount, description, date } = req.body

        if (!type || !category || amount === undefined) {
            return res.status(400).json({ success: false, message: 'Type, category, and amount are required' })
        }

        const transaction = await Transaction.create({
            userId: req.user.id,
            type,
            category,
            amount: Number(amount),
            description,
            date: date || new Date()
        })

        res.status(201).json({ success: true, transaction })
    } catch (err) {
        console.error(err)
        res.status(500).json({ success: false, message: 'Server error creating transaction' })
    }
}

// @desc    Delete a transaction
// @route   DELETE /api/finance/transactions/:id
const deleteTransaction = async (req, res) => {
    try {
        const transaction = await Transaction.findOne({ _id: req.params.id, userId: req.user.id })

        if (!transaction) {
            return res.status(404).json({ success: false, message: 'Transaction not found' })
        }

        await transaction.deleteOne()
        res.json({ success: true, message: 'Transaction removed' })
    } catch (err) {
        console.error(err)
        res.status(500).json({ success: false, message: 'Server error deleting transaction' })
    }
}

// @desc    Get aggregated financial reports & trends
// @route   GET /api/finance/summary
const getFinanceSummary = async (req, res) => {
    try {
        const userId = new mongoose.Types.ObjectId(req.user.id)

        // Pipeline 1: Calculate totals (Income, Expenses, Savings, Investments)
        const totalsGroup = await Transaction.aggregate([
            { $match: { userId } },
            { $group: { _id: '$type', total: { $sum: '$amount' } } }
        ])

        const totals = { income: 0, expense: 0, savings: 0, investment: 0 }
        totalsGroup.forEach(item => {
            if (totals[item._id] !== undefined) {
                totals[item._id] = item.total
            }
        })

        // Pipeline 2: Group expenses by category (for Pie Chart)
        const categoryBreakdown = await Transaction.aggregate([
            { $match: { userId, type: 'expense' } },
            { $group: { _id: '$category', total: { $sum: '$amount' } } },
            { $sort: { total: -1 } }
        ])

        // Pipeline 3: Monthly cash flow values for last 6 months (for Bar Chart & Cashflow line)
        const sixMonthsAgo = new Date()
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5)
        sixMonthsAgo.setDate(1)
        sixMonthsAgo.setHours(0, 0, 0, 0)

        const monthlyFlow = await Transaction.aggregate([
            { $match: { userId, date: { $gte: sixMonthsAgo } } },
            {
                $group: {
                    _id: {
                        year: { $year: '$date' },
                        month: { $month: '$date' },
                        type: '$type'
                    },
                    total: { $sum: '$amount' }
                }
            },
            { $sort: { '_id.year': 1, '_id.month': 1 } }
        ])

        res.json({
            success: true,
            totals,
            categoryBreakdown,
            monthlyFlow
        })
    } catch (err) {
        console.error('Error generating summary:', err)
        res.status(500).json({ success: false, message: 'Server error generating finance summary' })
    }
}

module.exports = {
    getTransactions,
    addTransaction,
    deleteTransaction,
    getFinanceSummary
}
