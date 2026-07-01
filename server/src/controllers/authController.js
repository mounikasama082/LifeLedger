const User = require('../models/User')
const jwt = require('jsonwebtoken')

// Helper function to sign JWT
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    })
}

// @desc    Register a new user
// @route   POST /api/auth/register
const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body

        if (!name || !email || !password) {
            return res.status(400).json({ success: false, message: 'All fields are required' })
        }

        // Check if user already exists
        const userExists = await User.findOne({ email })
        if (userExists) {
            return res.status(400).json({ success: false, message: 'User already exists' })
        }

        // Create user (pre-save hook in User model hashes password automatically)
        const user = await User.create({ name, email, password })

        res.status(201).json({
            success: true,
            token: generateToken(user._id),
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
            },
        })
    } catch (err) {
        console.error('Registration error:', err)
        res.status(500).json({ success: false, message: err.message || 'Server error during registration' })
    }
}

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body

        if (!email || !password) {
            return res.status(400).json({ success: false, message: 'Please provide email and password' })
        }

        const user = await User.findOne({ email })
        if (!user) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' })
        }

        const isMatch = await user.comparePassword(password)
        if (!isMatch) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' })
        }

        res.json({
            success: true,
            token: generateToken(user._id),
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
            },
        })
    } catch (err) {
        console.error('Login error:', err)
        res.status(500).json({ success: false, message: 'Server error during login' })
    }
}

// @desc    Get user profile details (protected)
// @route   GET /api/auth/me
const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password')
        res.json({ success: true, user })
    } catch (err) {
        console.error('Profile fetch error:', err)
        res.status(500).json({ success: false, message: 'Server error fetching user details' })
    }
}

module.exports = {
    registerUser,
    loginUser,
    getMe,
}
