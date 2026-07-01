const Food = require('../models/Food')
const NutritionLog = require('../models/NutritionLog')

// Pre-seeded foods list (nutrition values per 100g)
const seedFoodsList = [
    { name: 'Chicken Breast', calories: 165, protein: 31, carbs: 0, fat: 3.6 },
    { name: 'White Rice', calories: 130, protein: 2.7, carbs: 28, fat: 0.3 },
    { name: 'Whole Egg', calories: 155, protein: 13, carbs: 1.1, fat: 11 },
    { name: 'Banana', calories: 89, protein: 1.1, carbs: 23, fat: 0.3 },
    { name: 'Salmon', calories: 208, protein: 20, carbs: 0, fat: 13 },
    { name: 'Whole Milk', calories: 61, protein: 3.2, carbs: 4.8, fat: 3.3 },
    { name: 'Apple', calories: 52, protein: 0.3, carbs: 14, fat: 0.2 },
    { name: 'Oatmeal', calories: 389, protein: 16.9, carbs: 66, fat: 6.9 },
    { name: 'Peanut Butter', calories: 588, protein: 25, carbs: 20, fat: 50 },
    { name: 'Broccoli', calories: 34, protein: 2.8, carbs: 7, fat: 0.4 },
    { name: 'Avocado', calories: 160, protein: 2, carbs: 9, fat: 15 }
]

// Seed function: Runs on controller load to ensure the DB has foods
const seedFoods = async () => {
    try {
        const count = await Food.countDocuments()
        if (count === 0) {
            await Food.insertMany(seedFoodsList)
            console.log('Food reference database seeded successfully')
        }
    } catch (err) {
        console.error('Error seeding foods:', err)
    }
}
seedFoods() // Trigger seed check immediately

// @desc    Search reference foods
// @route   GET /api/nutrition/foods?q=chicken
const searchFoods = async (req, res) => {
    try {
        const query = req.query.q
        if (!query) {
            return res.json({ success: true, foods: [] })
        }

        // Case-insensitive regex search
        const foods = await Food.find({
            name: { $regex: query, $options: 'i' }
        }).limit(10)

        res.json({ success: true, foods })
    } catch (err) {
        console.error(err)
        res.status(500).json({ success: false, message: 'Server error searching foods' })
    }
}

// @desc    Get user nutrition logs filtered by date
// @route   GET /api/nutrition/logs?date=YYYY-MM-DD
const getLogs = async (req, res) => {
    try {
        const dateParam = req.query.date ? new Date(req.query.date) : new Date()

        // Create date bounds (start and end of the specified day)
        const start = new Date(dateParam)
        start.setHours(0, 0, 0, 0)

        const end = new Date(dateParam)
        end.setHours(23, 59, 59, 999)

        const logs = await NutritionLog.find({
            userId: req.user.id,
            date: { $gte: start, $lte: end }
        }).sort({ createdAt: -1 })

        res.json({ success: true, logs })
    } catch (err) {
        console.error(err)
        res.status(500).json({ success: false, message: 'Server error fetching logs' })
    }
}

// @desc    Add a nutrition log
// @route   POST /api/nutrition/logs
const addLog = async (req, res) => {
    try {
        const { name, amount, calories, protein, carbs, fat, date } = req.body

        if (!name || !amount || calories === undefined) {
            return res.status(400).json({ success: false, message: 'Name, amount, and calories are required' })
        }

        const log = await NutritionLog.create({
            userId: req.user.id,
            name,
            amount: Number(amount),
            calories: Number(calories),
            protein: Number(protein || 0),
            carbs: Number(carbs || 0),
            fat: Number(fat || 0),
            date: date ? new Date(date) : new Date()
        })

        res.status(201).json({ success: true, log })
    } catch (err) {
        console.error(err)
        res.status(500).json({ success: false, message: 'Server error creating log' })
    }
}

// @desc    Delete a nutrition log
// @route   DELETE /api/nutrition/logs/:id
const deleteLog = async (req, res) => {
    try {
        const log = await NutritionLog.findOne({ _id: req.params.id, userId: req.user.id })

        if (!log) {
            return res.status(404).json({ success: false, message: 'Log not found' })
        }

        await log.deleteOne()
        res.json({ success: true, message: 'Log removed successfully' })
    } catch (err) {
        console.error(err)
        res.status(500).json({ success: false, message: 'Server error deleting log' })
    }
}

module.exports = {
    searchFoods,
    getLogs,
    addLog,
    deleteLog
}
