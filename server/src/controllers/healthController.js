const WeightRecord = require('../models/WeightRecord')
const FamilyMember = require('../models/FamilyMember')

// @desc    Get base health check
const getHealth = (req, res) => {
    res.json({
        success: true,
        message: 'Health route is working',
    });
};

const getApiHealth = (req, res) => {
    res.json({
        success: true,
        message: 'LifeLedger API is healthy',
    });
};

// ==========================================
// WEIGHT TRACKER ENDPOINTS
// ==========================================

// @desc    Get all weight records for user
// @route   GET /api/health/weight
const getWeightRecords = async (req, res) => {
    try {
        // Sort ascending (1) by date so it renders chronologically on charts
        const records = await WeightRecord.find({ userId: req.user.id }).sort({ date: 1 })
        res.json({ success: true, records })
    } catch (err) {
        console.error(err)
        res.status(500).json({ success: false, message: 'Server error fetching weight records' })
    }
}

// @desc    Add a weight record
// @route   POST /api/health/weight
const addWeightRecord = async (req, res) => {
    try {
        const { weight, height, date } = req.body

        if (!weight || !height) {
            return res.status(400).json({ success: false, message: 'Weight and height are required' })
        }

        // Calculate BMI: weight (kg) / height (m)^2
        const heightInMeters = height / 100
        const bmi = Number((weight / (heightInMeters * heightInMeters)).toFixed(1))

        const record = await WeightRecord.create({
            userId: req.user.id,
            weight,
            height,
            bmi,
            date: date || new Date(),
        })

        res.status(201).json({ success: true, record })
    } catch (err) {
        console.error(err)
        res.status(500).json({ success: false, message: 'Server error saving weight record' })
    }
}

// @desc    Delete a weight record
// @route   DELETE /api/health/weight/:id
const deleteWeightRecord = async (req, res) => {
    try {
        // Ensure the record belongs to the logged-in user
        const record = await WeightRecord.findOne({ _id: req.params.id, userId: req.user.id })
        if (!record) {
            return res.status(404).json({ success: false, message: 'Record not found' })
        }

        await record.deleteOne()
        res.json({ success: true, message: 'Weight record removed' })
    } catch (err) {
        console.error(err)
        res.status(500).json({ success: false, message: 'Server error deleting weight record' })
    }
}

// ==========================================
// FAMILY HEALTH RECORDS ENDPOINTS
// ==========================================

// @desc    Get all family members
// @route   GET /api/health/family
const getFamilyMembers = async (req, res) => {
    try {
        const members = await FamilyMember.find({ userId: req.user.id })
        res.json({ success: true, members })
    } catch (err) {
        console.error(err)
        res.status(500).json({ success: false, message: 'Server error fetching family members' })
    }
}

// @desc    Add a family member
// @route   POST /api/health/family
const addFamilyMember = async (req, res) => {
    try {
        const { name, relationship, bloodGroup, allergies, conditions } = req.body

        if (!name || !relationship) {
            return res.status(400).json({ success: false, message: 'Name and relationship are required' })
        }

        const member = await FamilyMember.create({
            userId: req.user.id,
            name,
            relationship,
            bloodGroup,
            allergies,
            conditions,
        })

        res.status(201).json({ success: true, member })
    } catch (err) {
        console.error(err)
        res.status(500).json({ success: false, message: 'Server error saving family member' })
    }
}

// @desc    Delete a family member
// @route   DELETE /api/health/family/:id
const deleteFamilyMember = async (req, res) => {
    try {
        // Ensure the record belongs to the logged-in user
        const member = await FamilyMember.findOne({ _id: req.params.id, userId: req.user.id })
        if (!member) {
            return res.status(404).json({ success: false, message: 'Family member not found' })
        }

        await member.deleteOne()
        res.json({ success: true, message: 'Family member removed' })
    } catch (err) {
        console.error(err)
        res.status(500).json({ success: false, message: 'Server error deleting family member' })
    }
}

module.exports = {
    getHealth,
    getApiHealth,
    getWeightRecords,
    addWeightRecord,
    deleteWeightRecord,
    getFamilyMembers,
    addFamilyMember,
    deleteFamilyMember,
}
