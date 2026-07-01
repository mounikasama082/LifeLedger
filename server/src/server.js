require('dotenv').config()
const dns = require('dns')
dns.setServers(['8.8.8.8', '8.8.4.4'])
const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
const healthRoutes = require('./routes/healthRoutes')
const authRoutes = require('./routes/authRoutes')
const nutritionRoutes = require('./routes/nutritionRoutes')
const financeRoutes = require('./routes/financeRoutes')
const calendarRoutes = require('./routes/calendarRoutes')
const travelRoutes = require('./routes/travelRoutes')
const documentRoutes = require('./routes/documentRoutes')
const notificationRoutes = require('./routes/notificationRoutes')
const { initScheduler } = require('./utils/notificationScheduler')
const path = require('path')
const logger = require('./middleware/logger')
const { getApiHealth } = require('./controllers/healthController')
const searchRoutes = require('./routes/searchRoutes')
const aiRoutes = require('./routes/aiRoutes')



const app = express()

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log('Connected to MongoDB successfully')
        initScheduler()
    })
    .catch((err) => console.error('MongoDB connection error:', err))

app.use(cors())
app.use(express.json())
app.use('/uploads', express.static(path.join(__dirname, '../uploads')))
app.use(logger)

const PORT = process.env.PORT || 5000

app.get('/', (req, res) => {
    res.send('LifeLedger backend is running')
})
app.get('/api/health', getApiHealth)

// Routes
app.use('/api/auth', authRoutes)
app.use('/api/health', healthRoutes)
app.use('/api/nutrition', nutritionRoutes)
app.use('/api/finance', financeRoutes)
app.use('/api/calendar', calendarRoutes)
app.use('/api/travel', travelRoutes)
app.use('/api/documents', documentRoutes)
app.use('/api/notifications', notificationRoutes)
app.use('/api/search', searchRoutes)
app.use('/api/ai', aiRoutes)




app.use((err, req, res, next) => {
    console.error(err.stack)
    res.status(500).json({ success: false, message: 'Server error' })
})
app.listen(PORT, () => {
    console.log(`Sever is running on port ${PORT}`)
})