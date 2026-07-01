const express = require('express')
const {
    getHealth,
    getWeightRecords,
    addWeightRecord,
    deleteWeightRecord,
    getFamilyMembers,
    addFamilyMember,
    deleteFamilyMember,
} = require('../controllers/healthController')
const { protect } = require('../middleware/authMiddleware')

const router = express.Router()

// Public health route
router.get('/', getHealth)

// Protected health tracking routes (require logged-in user token)
router.get('/weight', protect, getWeightRecords)
router.post('/weight', protect, addWeightRecord)
router.delete('/weight/:id', protect, deleteWeightRecord)

router.get('/family', protect, getFamilyMembers)
router.post('/family', protect, addFamilyMember)
router.delete('/family/:id', protect, deleteFamilyMember)

module.exports = router
