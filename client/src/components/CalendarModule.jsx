import { useState, useEffect } from 'react'
import axios from 'axios'
import Button from './Button'
import Card from './Card'
import Input from './Input'
import Modal from './Modal'
import { FiTrash2, FiPlus, FiChevronLeft, FiChevronRight, FiCalendar, FiClock } from 'react-icons/fi'

const API_URL = 'http://localhost:5000/api/calendar'

const MEMBER_AVATARS = {
    Olivia: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&h=80&fit=crop&crop=face',
    Ethan: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&h=80&fit=crop&crop=face',
    Dad: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=80&h=80&fit=crop&crop=face',
    Mom: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=80&h=80&fit=crop&crop=face'
}

const HOUR_SLOTS = [
    { label: '08:00 am', hour24: 8 },
    { label: '09:00 am', hour24: 9 },
    { label: '10:00 am', hour24: 10 },
    { label: '11:00 am', hour24: 11 },
    { label: '12:00 pm', hour24: 12 },
    { label: '01:00 pm', hour24: 13 },
    { label: '02:00 pm', hour24: 14 },
    { label: '03:00 pm', hour24: 15 },
    { label: '04:00 pm', hour24: 16 },
    { label: '05:00 pm', hour24: 17 },
    { label: '06:00 pm', hour24: 18 },
    { label: '07:00 pm', hour24: 19 },
    { label: '08:00 pm', hour24: 20 },
    { label: '09:00 pm', hour24: 21 },
    { label: '10:00 pm', hour24: 22 }
]

export default function CalendarModule({ token }) {
    const [events, setEvents] = useState([])
    const [currentWeekStart, setCurrentWeekStart] = useState(() => {
        const today = new Date()
        const day = today.getDay()
        const diff = today.getDate() - day // adjust to Sunday
        const sunday = new Date(today.setDate(diff))
        sunday.setHours(0, 0, 0, 0)
        return sunday
    })
    const [selectedDate, setSelectedDate] = useState(new Date())
    const [selectedMemberFilter, setSelectedMemberFilter] = useState('All')
    const [showModal, setShowModal] = useState(false)
    const [currentTime, setCurrentTime] = useState(new Date())
    const [selectedEvent, setSelectedEvent] = useState(null)

    // Form States
    const [title, setTitle] = useState('')
    const [type, setType] = useState('event')
    const [startTime, setStartTime] = useState('09:00')
    const [endTime, setEndTime] = useState('10:00')
    const [member, setMember] = useState('General')
    const [description, setDescription] = useState('')
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    const config = {
        headers: { Authorization: `Bearer ${token}` }
    }

    // Keep dynamic clock updated
    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 30000)
        return () => clearInterval(timer)
    }, [])

    // Fetch all events on mount
    useEffect(() => {
        fetchEvents()
    }, [])

    const fetchEvents = async () => {
        try {
            const res = await axios.get(`${API_URL}/events`, config)
            if (res.data.success) {
                setEvents(res.data.events)
            }
        } catch (err) {
            console.error('Error fetching calendar events:', err)
        }
    }

    const handleAddEvent = async (e) => {
        e.preventDefault()
        setError('')
        setSuccess('')

        if (!title || !type) {
            setError('Title and Type are required')
            return
        }

        const dateStr = formatDateString(selectedDate)
        const timeRangeStr = `${startTime}-${endTime}`

        try {
            const res = await axios.post(`${API_URL}/events`, {
                title,
                type,
                date: dateStr,
                time: timeRangeStr,
                description,
                member
            }, config)

            if (res.data.success) {
                setTitle('')
                setStartTime('09:00')
                setEndTime('10:00')
                setMember('General')
                setDescription('')
                setSuccess('Event added successfully!')
                fetchEvents()
                setTimeout(() => {
                    setShowModal(false)
                    setSuccess('')
                }, 1000)
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Error creating event')
        }
    }

    const handleDeleteEvent = async (id) => {
        try {
            const res = await axios.delete(`${API_URL}/events/${id}`, config)
            if (res.data.success) {
                fetchEvents()
            }
        } catch (err) {
            console.error('Error deleting event:', err)
        }
    }

    // Helper functions
    const isSameDay = (d1, d2) => {
        return d1.getFullYear() === d2.getFullYear() &&
               d1.getMonth() === d2.getMonth() &&
               d1.getDate() === d2.getDate()
    }

    const formatDateString = (date) => {
        const yyyy = date.getFullYear()
        const mm = String(date.getMonth() + 1).padStart(2, '0')
        const dd = String(date.getDate()).padStart(2, '0')
        return `${yyyy}-${mm}-${dd}`
    }

    const parseTimeRange = (timeStr) => {
        if (!timeStr) return { startMin: 540, endMin: 600 } // default 9:00 - 10:00 am (540 - 600)
        
        const rangeMatch = timeStr.match(/^(\d{2}):(\d{2})\s*-\s*(\d{2}):(\d{2})$/)
        if (rangeMatch) {
            const startHour = parseInt(rangeMatch[1], 10)
            const startMin = parseInt(rangeMatch[2], 10)
            const endHour = parseInt(rangeMatch[3], 10)
            const endMin = parseInt(rangeMatch[4], 10)
            return {
                startMin: startHour * 60 + startMin,
                endMin: endHour * 60 + endMin
            }
        }
        
        const singleMatch = timeStr.match(/^(\d{2}):(\d{2})$/)
        if (singleMatch) {
            const startHour = parseInt(singleMatch[1], 10)
            const startMin = parseInt(singleMatch[2], 10)
            return {
                startMin: startHour * 60 + startMin,
                endMin: startHour * 60 + startMin + 60
            }
        }
        
        return { startMin: 540, endMin: 600 }
    }

    const formatTimeLabel = (timeStr) => {
        if (!timeStr) return ''
        const formatSingle = (t) => {
            const parts = t.split(':')
            if (parts.length < 2) return t
            let hour = parseInt(parts[0], 10)
            const min = parts[1]
            const ampm = hour >= 12 ? 'pm' : 'am'
            hour = hour % 12
            hour = hour ? hour : 12
            return `${String(hour).padStart(2, '0')}:${min} ${ampm}`
        }
        
        const parts = timeStr.split('-')
        if (parts.length === 2) {
            return `${formatSingle(parts[0].trim())} - ${formatSingle(parts[1].trim())}`
        }
        return formatSingle(timeStr)
    }

    // Weekly date generation
    const getWeekDays = () => {
        const days = []
        for (let i = 0; i < 7; i++) {
            const d = new Date(currentWeekStart)
            d.setDate(d.getDate() + i)
            days.push(d)
        }
        return days
    }
    const weekDays = getWeekDays()

    // Weekly navigation
    const prevWeek = () => {
        const prev = new Date(currentWeekStart)
        prev.setDate(prev.getDate() - 7)
        setCurrentWeekStart(prev)
    }

    const nextWeek = () => {
        const next = new Date(currentWeekStart)
        next.setDate(next.getDate() + 7)
        setCurrentWeekStart(next)
    }

    // Dynamic member calculations (completed/total events in the active week)
    const getMemberCounts = (memberName) => {
        const endWeek = new Date(currentWeekStart)
        endWeek.setDate(endWeek.getDate() + 7)
        
        const weekEvents = events.filter(evt => {
            const date = new Date(evt.date)
            return date >= currentWeekStart && date < endWeek
        })
        
        const memberEvts = weekEvents.filter(evt => evt.member === memberName)
        const total = memberEvts.length
        
        const now = new Date()
        const completed = memberEvts.filter(evt => {
            const evtDate = new Date(evt.date)
            if (evtDate < new Date(now.getFullYear(), now.getMonth(), now.getDate())) return true
            if (evtDate > new Date(now.getFullYear(), now.getMonth(), now.getDate())) return false
            
            const { startMin } = parseTimeRange(evt.time)
            const currentMin = now.getHours() * 60 + now.getMinutes()
            return startMin <= currentMin
        }).length
        
        return `${completed}/${total}`
    }

    const getMemberStyle = (memberName) => {
        switch (memberName) {
            case 'Olivia':
                return {
                    bg: 'rgba(52, 211, 153, 0.15)',
                    border: '#10b981',
                    text: '#065f46',
                    badgeBg: 'rgba(16, 185, 129, 0.2)',
                    badgeText: '#047857'
                }
            case 'Ethan':
                return {
                    bg: 'rgba(96, 165, 250, 0.15)',
                    border: '#3b82f6',
                    text: '#1e40af',
                    badgeBg: 'rgba(59, 130, 246, 0.2)',
                    badgeText: '#1d4ed8'
                }
            case 'Dad':
                return {
                    bg: 'rgba(251, 191, 36, 0.15)',
                    border: '#f59e0b',
                    text: '#854d0e',
                    badgeBg: 'rgba(245, 158, 11, 0.2)',
                    badgeText: '#b45309'
                }
            case 'Mom':
                return {
                    bg: 'rgba(192, 132, 252, 0.15)',
                    border: '#8b5cf6',
                    text: '#581c87',
                    badgeBg: 'rgba(139, 92, 246, 0.2)',
                    badgeText: '#6d28d9'
                }
            default:
                return {
                    bg: 'rgba(129, 140, 248, 0.12)',
                    border: '#6366f1',
                    text: '#3730a3',
                    badgeBg: 'rgba(99, 102, 241, 0.2)',
                    badgeText: '#4338ca'
                }
        }
    }

    const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

    // Date & clock string
    const formatHeaderDate = () => {
        const monthOption = currentWeekStart.toLocaleDateString(undefined, { month: 'long' })
        const dateNum = String(selectedDate.getDate()).padStart(2, '0')
        return `${monthOption} ${dateNum}`
    }

    const formatHeaderTime = () => {
        return currentTime.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', hour12: true })
    }

    // Filter events by selected member
    const filteredEvents = events.filter(evt => {
        if (selectedMemberFilter === 'All') return true
        return evt.member === selectedMemberFilter
    })

    return (
        <div className="calendar-module-container" style={{ position: 'relative', width: '100%', minHeight: '80vh' }}>
            {/* Header section with date and time */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#0f172a', margin: 0 }}>
                        {formatHeaderDate()} <span style={{ color: '#64748b', fontWeight: '400', marginLeft: '8px', fontSize: '20px' }}>| {formatHeaderTime()}</span>
                    </h2>
                    <div style={{ display: 'flex', gap: '4px' }}>
                        <button className="nav-arrow-btn" onClick={prevWeek} title="Previous Week" style={{ width: '32px', height: '32px', padding: 0 }}>
                            <FiChevronLeft size={16} />
                        </button>
                        <button className="nav-arrow-btn" onClick={nextWeek} title="Next Week" style={{ width: '32px', height: '32px', padding: 0 }}>
                            <FiChevronRight size={16} />
                        </button>
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '12px' }}>
                    <button className="topbar-search-trigger" style={{ padding: '8px 16px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }} onClick={() => setShowModal(true)}>
                        Schedule <span style={{ fontSize: '10px' }}>▼</span>
                    </button>
                    <button className="topbar-search-trigger" style={{ padding: '8px 16px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                        Filter <span style={{ fontSize: '10px' }}>▼</span>
                    </button>
                </div>
            </div>

            {/* Member Selector chips */}
            <div className="member-chips-bar">
                <button
                    className={`member-chip all ${selectedMemberFilter === 'All' ? 'active' : ''}`}
                    onClick={() => setSelectedMemberFilter('All')}
                >
                    All Schedule
                </button>
                {['Olivia', 'Ethan', 'Dad', 'Mom'].map(memberName => (
                    <button
                        key={memberName}
                        className={`member-chip ${memberName.toLowerCase()} ${selectedMemberFilter === memberName ? 'active' : ''}`}
                        onClick={() => setSelectedMemberFilter(memberName)}
                    >
                        <img src={MEMBER_AVATARS[memberName]} alt={memberName} className="member-chip-avatar" />
                        <span>{memberName}</span>
                        <span style={{ fontSize: '10px', opacity: 0.8, marginLeft: '4px', backgroundColor: 'rgba(255,255,255,0.2)', padding: '2px 6px', borderRadius: '10px' }}>
                            {getMemberCounts(memberName)}
                        </span>
                    </button>
                ))}
            </div>

            {/* Weekly Schedule Timeline Grid */}
            <div className="weekly-schedule-container">
                {/* Time tracker labels column */}
                <div className="time-column">
                    <div className="time-header-spacer"></div>
                    {HOUR_SLOTS.map(slot => (
                        <div key={slot.label} className="time-slot-label">
                            {slot.label}
                        </div>
                    ))}
                </div>

                {/* Weekday columns */}
                <div className="days-columns-container">
                    {weekDays.map((day, dayIdx) => {
                        const dayEvents = filteredEvents.filter(evt => isSameDay(new Date(evt.date), day))
                        const isToday = isSameDay(day, new Date())
                        const isSelected = isSameDay(day, selectedDate)

                        // Sort day events by start time, then duration
                        const sortedDayEvents = [...dayEvents].sort((a, b) => {
                            const aTime = parseTimeRange(a.time)
                            const bTime = parseTimeRange(b.time)
                            if (aTime.startMin !== bTime.startMin) {
                                return aTime.startMin - bTime.startMin
                            }
                            return (bTime.endMin - bTime.startMin) - (aTime.endMin - aTime.startMin)
                        })

                        // Assign column indexes and handle overlaps
                        const placements = {}
                        const columns = []

                        sortedDayEvents.forEach(evt => {
                            const { startMin } = parseTimeRange(evt.time)
                            let colIndex = 0
                            while (colIndex < columns.length) {
                                const lastEvtInCol = columns[colIndex][columns[colIndex].length - 1]
                                const lastEvtTime = parseTimeRange(lastEvtInCol.time)
                                if (lastEvtTime.endMin <= startMin) {
                                    break
                                }
                                colIndex++
                            }
                            if (colIndex === columns.length) {
                                columns.push([])
                            }
                            columns[colIndex].push(evt)
                            placements[evt._id] = { colIndex }
                        })

                        sortedDayEvents.forEach(evt => {
                            const evtTime = parseTimeRange(evt.time)
                            let maxCol = placements[evt._id].colIndex
                            const overlaps = sortedDayEvents.filter(other => {
                                if (other._id === evt._id) return false
                                const otherTime = parseTimeRange(other.time)
                                return evtTime.startMin < otherTime.endMin && evtTime.endMin > otherTime.startMin
                            })
                            overlaps.forEach(other => {
                                const otherCol = placements[other._id]?.colIndex || 0
                                if (otherCol > maxCol) {
                                    maxCol = otherCol
                                }
                            })
                            placements[evt._id].totalCols = maxCol + 1
                        })

                        return (
                            <div key={dayIdx} className="day-column">
                                <div
                                    className={`day-column-header ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''}`}
                                    onClick={() => setSelectedDate(day)}
                                >
                                    <span className="weekday-name">{weekdays[day.getDay()]}</span>
                                    <span className="day-date-number">{day.getDate()}</span>
                                </div>

                                <div className="day-events-grid-area">
                                    {/* Hour line grids */}
                                    {HOUR_SLOTS.map((_, idx) => (
                                        <div key={idx} className="hour-grid-line"></div>
                                    ))}

                                    {/* Plotted Events */}
                                    {sortedDayEvents.map(evt => {
                                        const { startMin, endMin } = parseTimeRange(evt.time)
                                        // Grid starts at 8:00 am (480 minutes) and ends at 11:00 pm (1380 minutes)
                                        const gridStart = 480
                                        const gridEnd = 1380

                                        if (startMin >= gridEnd || endMin <= gridStart) return null

                                        const topPercent = Math.max(0, ((startMin - gridStart) / (gridEnd - gridStart)) * 100)
                                        const heightPercent = ((Math.min(gridEnd, endMin) - Math.max(gridStart, startMin)) / (gridEnd - gridStart)) * 100

                                        const placement = placements[evt._id] || { colIndex: 0, totalCols: 1 }
                                        const colIndex = placement.colIndex
                                        const totalCols = placement.totalCols

                                        const widthPercent = 100 / totalCols
                                        const leftPercent = colIndex * widthPercent

                                        const leftValue = `calc(${leftPercent}% + 4px)`
                                        const widthValue = `calc(${widthPercent}% - 8px)`

                                        const memberStyle = getMemberStyle(evt.member)
                                        const avatarUrl = MEMBER_AVATARS[evt.member]

                                        return (
                                            <div
                                                key={evt._id}
                                                className={`weekly-event-card ${evt.member || 'General'}`}
                                                onClick={(e) => {
                                                    e.stopPropagation()
                                                    setSelectedEvent(evt)
                                                }}
                                                style={{
                                                    top: `${topPercent}%`,
                                                    height: `${heightPercent}%`,
                                                    left: leftValue,
                                                    width: widthValue,
                                                    backgroundColor: memberStyle.bg,
                                                    borderLeft: `4px solid ${memberStyle.border}`,
                                                    color: memberStyle.text,
                                                    cursor: 'pointer'
                                                }}
                                            >
                                                <div className="weekly-event-content">
                                                    <span className="weekly-event-title">{evt.title}</span>
                                                    <span className="weekly-event-time">{formatTimeLabel(evt.time)}</span>
                                                    {avatarUrl && (
                                                        <img
                                                            src={avatarUrl}
                                                            alt={evt.member}
                                                            className="weekly-event-avatar"
                                                        />
                                                    )}
                                                </div>
                                            </div>
                                        )
                                    })}
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>

            {/* Floating Action Button */}
            <button className="floating-add-btn" onClick={() => setShowModal(true)} title="Add Event">
                <FiPlus size={24} />
            </button>

            {/* Add Event Modal overlay */}
            {showModal && (
                <Modal title="Create New Event">
                    {error && <p className="form-error-msg" style={{ color: '#ef4444', marginBottom: '12px' }}>{error}</p>}
                    {success && <p className="form-success-msg" style={{ color: '#22c55e', marginBottom: '12px' }}>{success}</p>}
                    <form className="auth-form" onSubmit={handleAddEvent}>
                        <Input
                            id="event-title"
                            label="Event Title"
                            placeholder="e.g. Doctor appointment, Gym class"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                        />

                        <div className="form-group" style={{ marginBottom: '12px' }}>
                            <label htmlFor="event-type">Type</label>
                            <select
                                id="event-type"
                                className="select-custom"
                                value={type}
                                onChange={(e) => setType(e.target.value)}
                            >
                                <option value="event">Event</option>
                                <option value="appointment">Appointment</option>
                                <option value="birthday">Birthday</option>
                                <option value="reminder">Reminder</option>
                            </select>
                        </div>

                        <div className="form-group" style={{ marginBottom: '12px' }}>
                            <label htmlFor="event-member">Family Member</label>
                            <select
                                id="event-member"
                                className="select-custom"
                                value={member}
                                onChange={(e) => setMember(e.target.value)}
                            >
                                <option value="General">General</option>
                                <option value="Olivia">Olivia</option>
                                <option value="Ethan">Ethan</option>
                                <option value="Dad">Dad</option>
                                <option value="Mom">Mom</option>
                            </select>
                        </div>

                        <div style={{ display: 'flex', gap: '12px', marginBottom: '12px' }}>
                            <div style={{ flex: 1 }}>
                                <Input
                                    id="event-start-time"
                                    label="Start Time"
                                    type="time"
                                    value={startTime}
                                    onChange={(e) => setStartTime(e.target.value)}
                                />
                            </div>
                            <div style={{ flex: 1 }}>
                                <Input
                                    id="event-end-time"
                                    label="End Time"
                                    type="time"
                                    value={endTime}
                                    onChange={(e) => setEndTime(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="form-group" style={{ marginBottom: '16px' }}>
                            <label htmlFor="event-desc">Description (Optional)</label>
                            <textarea
                                id="event-desc"
                                className="select-custom"
                                rows="3"
                                placeholder="Add details, room location, etc."
                                style={{ resize: 'vertical' }}
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                            />
                        </div>

                        <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
                            <Button type="submit" style={{ flex: 1 }}>Add Event</Button>
                            <Button variant="secondary" type="button" onClick={() => setShowModal(false)}>Cancel</Button>
                        </div>
                    </form>
                </Modal>
            )}

            {/* Event Details Modal overlay */}
            {selectedEvent && (
                <Modal title="Event Details">
                    <div className="event-details-card" style={{ padding: '4px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px' }}>
                            {MEMBER_AVATARS[selectedEvent.member] && (
                                <img 
                                    src={MEMBER_AVATARS[selectedEvent.member]} 
                                    alt={selectedEvent.member} 
                                    style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover', border: '2px solid rgba(0,0,0,0.05)' }}
                                />
                            )}
                            <div style={{ flex: 1 }}>
                                <h3 style={{ margin: 0, fontSize: '20px', fontWeight: '800', color: '#0f172a', letterSpacing: '-0.025em' }}>
                                    {selectedEvent.title}
                                </h3>
                                <span style={{ 
                                    display: 'inline-block',
                                    fontSize: '11px', 
                                    fontWeight: '700',
                                    color: getMemberStyle(selectedEvent.member).text,
                                    backgroundColor: getMemberStyle(selectedEvent.member).bg,
                                    padding: '3px 10px',
                                    borderRadius: '20px',
                                    marginTop: '6px',
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.05em'
                                }}>
                                    {selectedEvent.member}
                                </span>
                            </div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', color: '#475569', fontSize: '14px', marginBottom: '24px', borderTop: '1px solid rgba(15,23,42,0.06)', paddingTop: '16px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <span style={{ fontWeight: '700', width: '90px', color: '#64748b', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Date</span>
                                <span style={{ fontWeight: '500', color: '#0f172a' }}>{new Date(selectedEvent.date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <span style={{ fontWeight: '700', width: '90px', color: '#64748b', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Time</span>
                                <span style={{ fontWeight: '500', color: '#0f172a' }}>{formatTimeLabel(selectedEvent.time)}</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <span style={{ fontWeight: '700', width: '90px', color: '#64748b', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Type</span>
                                <span style={{ fontWeight: '600', color: '#0f172a', textTransform: 'capitalize' }}>{selectedEvent.type}</span>
                            </div>
                            {selectedEvent.description && (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '8px' }}>
                                    <span style={{ fontWeight: '700', color: '#64748b', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Description</span>
                                    <p style={{ margin: 0, padding: '12px', backgroundColor: 'rgba(15, 23, 42, 0.03)', border: '1px solid rgba(15,23,42,0.04)', borderRadius: '12px', whiteSpace: 'pre-wrap', color: '#334155', lineHeight: '1.5' }}>
                                        {selectedEvent.description}
                                    </p>
                                </div>
                            )}
                        </div>

                        <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                            <Button 
                                variant="secondary" 
                                style={{ flex: 1 }} 
                                onClick={() => setSelectedEvent(null)}
                            >
                                Close
                            </Button>
                            <Button 
                                style={{ flex: 1, backgroundColor: '#ef4444', borderColor: '#ef4444', color: 'white' }} 
                                onClick={async () => {
                                    await handleDeleteEvent(selectedEvent._id)
                                    setSelectedEvent(null)
                                }}
                            >
                                Delete Event
                            </Button>
                        </div>
                    </div>
                </Modal>
            )}
        </div>
    )
}
