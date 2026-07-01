const express = require('express')
const { searchFoods, getLogs, addLog, deleteLog } = require('../controllers/nutritionController')
const { protect } = require('../middleware/authMiddleware')

const router = express.Router()

// All nutrition routes are protected by JWT check
router.get('/foods', protect, searchFoods)
router.get('/logs', protect, getLogs)
router.post('/logs', protect, addLog)
router.delete('/logs/:id', protect, deleteLog)

module.exports = router
