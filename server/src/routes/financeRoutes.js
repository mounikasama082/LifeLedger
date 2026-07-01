const express = require('express')
const {
    getTransactions,
    addTransaction,
    deleteTransaction,
    getFinanceSummary
} = require('../controllers/financeController')
const { protect } = require('../middleware/authMiddleware')

const router = express.Router()

// Secure all transaction routes
router.get('/transactions', protect, getTransactions)
router.post('/transactions', protect, addTransaction)
router.delete('/transactions/:id', protect, deleteTransaction)
router.get('/summary', protect, getFinanceSummary)

module.exports = router
