const express = require('express')
const { chatWithAssistant, analyzeColor, recommendOutfit } = require('../controllers/aiController')
const { protect } = require('../middleware/authMiddleware')
const { upload } = require('../middleware/upload')

const router = express.Router()

// Secure AI routes
router.post('/chat', protect, chatWithAssistant)
router.post('/style/analyze-color', protect, upload.single('image'), analyzeColor)
router.post('/style/recommend-outfit', protect, recommendOutfit)

module.exports = router
