const jwt = require('jsonwebtoken')

const protect = async (req, res, next) => {
    let token

    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith('Bearer')
    ) {
        try {
            token = req.headers.authorization.split(' ')[1]

            // Verify token
            const decoded = jwt.verify(token, process.env.JWT_SECRET)

            // Inject validated user payload ID to the request object
            req.user = { id: decoded.id }
            next()
        } catch (err) {
            console.error('JWT validation error:', err)
            return res.status(401).json({ success: false, message: 'Not authorized, token failed' })
        }
    }

    if (!token) {
        return res.status(401).json({ success: false, message: 'Not authorized, no token provided' })
    }
}

module.exports = { protect }
