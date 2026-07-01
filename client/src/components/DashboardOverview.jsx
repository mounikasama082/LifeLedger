import { useState, useEffect } from 'react'
import axios from 'axios'
import Card from './Card'
import { FiHeart, FiDollarSign, FiCalendar, FiCompass, FiTrendingUp, FiActivity } from 'react-icons/fi'

export default function DashboardOverview({ token, setActiveTab }) {
    const [healthData, setHealthData] = useState([])
    const [financeSummary, setFinanceSummary] = useState({
        totals: { income: 0, expense: 0, savings: 0, investment: 0 },
        monthlyFlow: []
    })
    const [events, setEvents] = useState([])
    const [trips, setTrips] = useState([])
    const [loading, setLoading] = useState(true)

    const config = {
        headers: { Authorization: `Bearer ${token}` }
    }

    useEffect(() => {
        const fetchAllData = async () => {
            try {
                const [healthRes, financeRes, calendarRes, travelRes] = await Promise.allSettled([
                    axios.get('http://localhost:5000/api/health/weight', config),
                    axios.get('http://localhost:5000/api/finance/summary', config),
                    axios.get('http://localhost:5000/api/calendar/events', config),
                    axios.get('http://localhost:5000/api/travel/trips', config)
                ])

                if (healthRes.status === 'fulfilled' && healthRes.value.data.success) {
                    setHealthData(healthRes.value.data.records || [])
                }
                if (financeRes.status === 'fulfilled' && financeRes.value.data.success) {
                    setFinanceSummary(financeRes.value.data)
                }
                if (calendarRes.status === 'fulfilled' && calendarRes.value.data.success) {
                    setEvents(calendarRes.value.data.events || [])
                }
                if (travelRes.status === 'fulfilled' && travelRes.value.data.success) {
                    setTrips(travelRes.value.data.trips || [])
                }
            } catch (err) {
                console.error('Error fetching dashboard overview data', err)
            } finally {
                setLoading(false)
            }
        }

        fetchAllData()
    }, [])

    // Compute Health Score
    const getHealthScore = () => {
        if (healthData.length === 0) return 80
        const latest = healthData[healthData.length - 1]
        const bmiVal = latest.bmi
        if (bmiVal >= 18.5 && bmiVal < 25) return 95
        if (bmiVal >= 25 && bmiVal < 30) return 75
        if (bmiVal < 18.5) return 70
        return 55 // Obese
    }

    const healthScore = getHealthScore()
    const savingsAmount = financeSummary.totals.savings || 0
    const monthlySpending = financeSummary.totals.expense || 0

    // Filter upcoming events
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const upcomingEvents = events.filter(e => new Date(e.date) >= today)

    // Calculate days remaining for trips
    const getDaysRemaining = (startDateStr) => {
        const tripStart = new Date(startDateStr)
        tripStart.setHours(0, 0, 0, 0)
        const diffTime = tripStart.getTime() - today.getTime()
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
        return diffDays
    }

    const futureTrips = trips.filter(t => {
        const days = getDaysRemaining(t.startDate)
        return days >= 0
    }).sort((a, b) => new Date(a.startDate) - new Date(b.startDate))

    // Activity Feed Aggregator
    const getActivityFeed = () => {
        const feed = []

        // Add health updates
        healthData.forEach(h => {
            feed.push({
                id: h._id,
                type: 'health',
                title: `Logged Weight: ${h.weight} kg`,
                subtitle: `BMI: ${h.bmi} • ${new Date(h.date).toLocaleDateString()}`,
                date: new Date(h.date)
            })
        })

        // Add calendar events
        events.forEach(e => {
            feed.push({
                id: e._id,
                type: 'calendar',
                title: `Scheduled: ${e.title}`,
                subtitle: `${e.type.toUpperCase()} • ${new Date(e.date).toLocaleDateString()}`,
                date: new Date(e.date)
            })
        })

        // Add upcoming trips
        trips.forEach(t => {
            feed.push({
                id: t._id,
                type: 'travel',
                title: `Planned Trip to ${t.destination}`,
                subtitle: `${new Date(t.startDate).toLocaleDateString()} - ${new Date(t.endDate).toLocaleDateString()}`,
                date: new Date(t.createdAt || t.startDate)
            })
        })

        // Sort by date descending
        return feed.sort((a, b) => b.date - a.date).slice(0, 4)
    }

    const activityFeed = getActivityFeed()

    if (loading) {
        return (
            <div className="dashboard-loading">
                <div className="spinner"></div>
                <p>Analyzing personal command ledger...</p>
            </div>
        )
    }

    return (
        <div className="dashboard-overview-container">
            {/* KPI TOP ROW */}
            <div className="dashboard-kpis-grid">
                <Card className="dashboard-kpi-card" onClick={() => setActiveTab('health')} style={{ cursor: 'pointer' }}>
                    <div className="kpi-header-wrapper">
                        <p className="kpi-label">Health Score</p>
                        <FiHeart className="kpi-icon health" />
                    </div>
                    <div className="kpi-content-row">
                        <h3>{healthScore}%</h3>
                        <div className="progress-ring-container">
                            <svg width="48" height="48" viewBox="0 0 48 48">
                                <circle cx="24" cy="24" r="20" fill="none" stroke="#27272a" strokeWidth="4" />
                                <circle
                                    cx="24"
                                    cy="24"
                                    r="20"
                                    fill="none"
                                    stroke="#22c55e"
                                    strokeWidth="4"
                                    strokeDasharray="125.6"
                                    strokeDashoffset={125.6 - (125.6 * healthScore) / 100}
                                    strokeLinecap="round"
                                    transform="rotate(-90 24 24)"
                                />
                            </svg>
                        </div>
                    </div>
                    <p className="kpi-desc">{healthData.length > 0 ? `Latest BMI: ${healthData[healthData.length - 1].bmi}` : 'No weight data logged yet'}</p>
                </Card>

                <Card className="dashboard-kpi-card" onClick={() => setActiveTab('finance')} style={{ cursor: 'pointer' }}>
                    <div className="kpi-header-wrapper">
                        <p className="kpi-label">Total Savings</p>
                        <FiDollarSign className="kpi-icon finance" />
                    </div>
                    <div className="kpi-content-row">
                        <h3>${savingsAmount.toLocaleString()}</h3>
                    </div>
                    <p className="kpi-desc">Accumulated balance</p>
                </Card>

                <Card className="dashboard-kpi-card" onClick={() => setActiveTab('finance')} style={{ cursor: 'pointer' }}>
                    <div className="kpi-header-wrapper">
                        <p className="kpi-label">Monthly Spending</p>
                        <FiDollarSign className="kpi-icon spending" />
                    </div>
                    <div className="kpi-content-row">
                        <h3>${monthlySpending.toLocaleString()}</h3>
                    </div>
                    <p className="kpi-desc">Total logged expenses</p>
                </Card>

                <Card className="dashboard-kpi-card" onClick={() => setActiveTab('calendar')} style={{ cursor: 'pointer' }}>
                    <div className="kpi-header-wrapper">
                        <p className="kpi-label">Upcoming Events</p>
                        <FiCalendar className="kpi-icon events" />
                    </div>
                    <div className="kpi-content-row">
                        <h3>{upcomingEvents.length}</h3>
                    </div>
                    <p className="kpi-desc">Scheduled in your calendar</p>
                </Card>
            </div>

            {/* MIDDLE ROW: LARGE EXPENSE TREND CHART */}
            <div className="dashboard-charts-row">
                <Card className="dashboard-main-chart-card">
                    <div className="chart-header-custom">
                        <FiTrendingUp className="chart-icon-label" />
                        <h3>Monthly Expenses Cashflow</h3>
                    </div>
                    <DashboardExpenseChart flowData={financeSummary.monthlyFlow} />
                </Card>
            </div>

            {/* SECONDARY ROW: WEIGHT TREND CHART */}
            <div className="dashboard-charts-row">
                <Card className="dashboard-main-chart-card">
                    <div className="chart-header-custom">
                        <FiHeart className="chart-icon-label" />
                        <h3>Weight Log Trend (kg)</h3>
                    </div>
                    <DashboardWeightChart records={healthData} />
                </Card>
            </div>

            {/* BOTTOM SECTION: TRIPS, EVENTS, FEED */}
            <div className="dashboard-bottom-grid">
                {/* 1. Upcoming Trips */}
                <Card className="dashboard-bottom-card" onClick={() => setActiveTab('travel')} style={{ cursor: 'pointer' }}>
                    <div className="bottom-card-header">
                        <FiCompass />
                        <h3>Upcoming Trips</h3>
                    </div>
                    <div className="bottom-list-container">
                        {futureTrips.length === 0 ? (
                            <p className="empty-message-small">No upcoming trips planned. Click to add.</p>
                        ) : (
                            futureTrips.map(trip => {
                                const days = getDaysRemaining(trip.startDate)
                                return (
                                    <div key={trip._id} className="trip-preview-chip">
                                        <div className="trip-chip-gradient"></div>
                                        <div className="trip-chip-info">
                                            <h4>{trip.destination}</h4>
                                            <p>{new Date(trip.startDate).toLocaleDateString()}</p>
                                        </div>
                                        <span className={`trip-badge ${days === 0 ? 'today' : ''}`}>
                                            {days === 0 ? 'Starts today' : `${days} days left`}
                                        </span>
                                    </div>
                                )
                            })
                        )}
                    </div>
                </Card>

                {/* 2. Upcoming Events */}
                <Card className="dashboard-bottom-card" onClick={() => setActiveTab('calendar')} style={{ cursor: 'pointer' }}>
                    <div className="bottom-card-header">
                        <FiCalendar />
                        <h3>Upcoming Agenda</h3>
                    </div>
                    <div className="bottom-list-container">
                        {upcomingEvents.length === 0 ? (
                            <p className="empty-message-small">No events scheduled. Click to add.</p>
                        ) : (
                            upcomingEvents.slice(0, 4).map(ev => (
                                <div key={ev._id} className="event-preview-chip">
                                    <span className={`event-marker-dot ${ev.type || 'other'}`}></span>
                                    <div className="event-chip-info">
                                        <h4>{ev.title}</h4>
                                        <p>{new Date(ev.date).toLocaleDateString()}</p>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </Card>

                {/* 3. Activity Feed */}
                <Card className="dashboard-bottom-card">
                    <div className="bottom-card-header">
                        <FiActivity />
                        <h3>Activity Feed</h3>
                    </div>
                    <div className="bottom-list-container">
                        {activityFeed.length === 0 ? (
                            <p className="empty-message-small">No ledger activities logged yet.</p>
                        ) : (
                            activityFeed.map(act => (
                                <div key={act.id} className="activity-feed-chip">
                                    <div className={`activity-icon-container ${act.type}`}>
                                        {act.type === 'health' && <FiHeart size={14} />}
                                        {act.type === 'calendar' && <FiCalendar size={14} />}
                                        {act.type === 'travel' && <FiCompass size={14} />}
                                    </div>
                                    <div className="activity-chip-info">
                                        <h4>{act.title}</h4>
                                        <p>{act.subtitle}</p>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </Card>
            </div>
        </div>
    )
}

// Inline Mini Custom Charts for Dashboard

function DashboardExpenseChart({ flowData }) {
    if (!flowData || flowData.length === 0) {
        return <p className="chart-empty">No cashflow data logged yet. Add logs in Finance module.</p>
    }

    // Process raw aggregate logs into months
    const monthlyLogs = {}
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

    flowData.forEach(item => {
        if (!item || !item._id || !item._id.year || !item._id.month) return
        const key = `${item._id.year}-${item._id.month}`
        if (!monthlyLogs[key]) {
            monthlyLogs[key] = {
                label: `${monthNames[item._id.month - 1] || 'Month'} ${item._id.year.toString().slice(-2)}`,
                income: 0,
                expense: 0
            }
        }
        if (item._id.type === 'income') {
            monthlyLogs[key].income += (item.total || 0)
        } else if (item._id.type === 'expense') {
            monthlyLogs[key].expense += (item.total || 0)
        }
    })

    const months = Object.values(monthlyLogs)

    if (months.length === 0) {
        return <p className="chart-empty">No cashflow data logged yet. Add logs in Finance module.</p>
    }

    const maxVal = Math.max(...months.map(m => m.expense || 0), 100)
    const padding = 30
    const chartWidth = 500
    const chartHeight = 180
    const barWidth = 24
    const groupWidth = 65

    return (
        <div className="dashboard-chart-wrapper">
            <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="dashboard-svg">
                <line x1={padding} y1={chartHeight - padding} x2={chartWidth - padding} y2={chartHeight - padding} stroke="#27272a" strokeWidth={1} />
                {months.map((m, i) => {
                    const groupX = padding + 20 + i * groupWidth
                    const expenseVal = m.expense || 0
                    const expenseHeight = ((expenseVal / maxVal) * (chartHeight - padding * 2))
                    const expY = chartHeight - padding - expenseHeight

                    return (
                        <g key={m.label || i}>
                            <rect
                                x={groupX}
                                y={expY}
                                width={barWidth}
                                height={expenseHeight}
                                fill="#ef4444"
                                rx="4"
                            />
                            <text x={groupX + barWidth / 2} y={expY - 8} fill="#fafafa" fontSize="9" fontWeight="bold" textAnchor="middle">
                                ${expenseVal.toLocaleString()}
                            </text>
                            <text x={groupX + barWidth / 2} y={chartHeight - 12} fill="#71717a" fontSize="10" textAnchor="middle">
                                {m.label}
                            </text>
                        </g>
                    )
                })}
            </svg>
        </div>
    )
}

function DashboardWeightChart({ records }) {
    const validRecords = (records || []).filter(r => r && typeof r.weight === 'number' && r.date)

    if (validRecords.length < 2) {
        return <p className="chart-empty">Add at least 2 weight logs to plot health trend line.</p>
    }

    const padding = 30
    const chartWidth = 500
    const chartHeight = 180

    const weights = validRecords.map(r => r.weight)
    const minW = Math.min(...weights) - 2
    const maxW = Math.max(...weights) + 2
    const wRange = maxW - minW || 1

    // Compute coordinate points
    const points = validRecords.map((r, i) => {
        const x = padding + (i / (validRecords.length - 1)) * (chartWidth - padding * 2)
        const y = chartHeight - padding - ((r.weight - minW) / wRange) * (chartHeight - padding * 2)
        return `${x},${y}`
    }).join(' ')

    return (
        <div className="dashboard-chart-wrapper">
            <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="dashboard-svg">
                <line x1={padding} y1={chartHeight - padding} x2={chartWidth - padding} y2={chartHeight - padding} stroke="#27272a" strokeWidth={1} />
                <polyline
                    fill="none"
                    stroke="#6366f1"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={points}
                />
                {validRecords.map((r, i) => {
                    const x = padding + (i / (validRecords.length - 1)) * (chartWidth - padding * 2)
                    const y = chartHeight - padding - ((r.weight - minW) / wRange) * (chartHeight - padding * 2)
                    return (
                        <g key={r._id || i}>
                            <circle
                                cx={x}
                                cy={y}
                                r="4"
                                fill="#4f46e5"
                                stroke="#18181b"
                                strokeWidth="2"
                            />
                            <text x={x} y={y - 8} fill="#fafafa" fontSize="9" fontWeight="bold" textAnchor="middle">
                                {r.weight}kg
                            </text>
                            <text x={x} y={chartHeight - 12} fill="#71717a" fontSize="8" textAnchor="middle">
                                {new Date(r.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                            </text>
                        </g>
                    )
                })}
            </svg>
        </div>
    )
}
