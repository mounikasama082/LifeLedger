import { useState, useEffect } from 'react'
import axios from 'axios'
import Button from './Button'
import Card from './Card'
import Input from './Input'
import Modal from './Modal'
import {
    FiCompass,
    FiPlus,
    FiTrash2,
    FiChevronLeft,
    FiHome,
    FiClock,
    FiFileText,
    FiCalendar
} from 'react-icons/fi'
import { FaPlane } from 'react-icons/fa'

const API_URL = 'http://localhost:5000/api/travel/trips'

const NATIONAL_PLACES = [
    { name: 'Ooty', sub: 'Tamil Nadu', image: 'https://images.unsplash.com/photo-1595815771614-ade9d652a65d?w=400&h=300&fit=crop' },
    { name: 'Charminar', sub: 'Hyderabad', image: 'https://images.unsplash.com/photo-1626137422497-dec7fd70985d?w=400&h=300&fit=crop' },
    { name: 'Taj Mahal', sub: 'Agra', image: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?w=400&h=300&fit=crop' },
    { name: 'Jaipur', sub: 'Rajasthan', image: 'https://images.unsplash.com/photo-1603262110263-fb0112e7cc33?w=400&h=300&fit=crop' },
    { name: 'Ladakh', sub: 'Jammu & Kashmir', image: 'https://images.unsplash.com/photo-1548013146-72479768bada?w=400&h=300&fit=crop' },
    { name: 'Goa', sub: 'Goa Beaches', image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=400&h=300&fit=crop' },
    { name: 'Kerala Backwaters', sub: 'Kerala', image: 'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?w=400&h=300&fit=crop' },
    { name: 'Manali', sub: 'Himachal Pradesh', image: 'https://images.unsplash.com/photo-1605649487212-47bdab064df7?w=400&h=300&fit=crop' }
]

const INTERNATIONAL_PLACES = [
    { name: 'Paris', sub: 'France', image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=400&h=300&fit=crop' },
    { name: 'Northern Lights', sub: 'Norway/Iceland', image: 'https://images.unsplash.com/photo-1483168527879-c66136b56105?w=400&h=300&fit=crop' },
    { name: 'Thailand', sub: 'Asia', image: 'https://images.unsplash.com/photo-1528181304800-2f1738b24a39?w=400&h=300&fit=crop' },
    { name: 'Tokyo', sub: 'Japan', image: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=400&h=300&fit=crop' },
    { name: 'New York', sub: 'USA', image: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=400&h=300&fit=crop' },
    { name: 'Rome', sub: 'Italy', image: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=400&h=300&fit=crop' },
    { name: 'Maldives', sub: 'Indian Ocean', image: 'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=400&h=300&fit=crop' },
    { name: 'Switzerland', sub: 'Europe', image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=300&fit=crop' }
]

export default function TravelModule({ token }) {
    const [trips, setTrips] = useState([])
    const [selectedTrip, setSelectedTrip] = useState(null)
    const [activeSection, setActiveSection] = useState('timeline') // timeline, flights, hotels, notes
    const [showAddTripModal, setShowAddTripModal] = useState(false)

    // Explore destinations states
    const [exploreTab, setExploreTab] = useState('national') // national, international

    const handleExplorePlace = (placeName) => {
        const url = `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(placeName + ' images')}`
        window.open(url, '_blank')
    }

    // Trip Form States
    const [destination, setDestination] = useState('')
    const [startDate, setStartDate] = useState('')
    const [endDate, setEndDate] = useState('')
    const [tripError, setTripError] = useState('')

    // Flight Form States
    const [airline, setAirline] = useState('')
    const [flightNumber, setFlightNumber] = useState('')
    const [depAirport, setDepAirport] = useState('')
    const [arrAirport, setArrAirport] = useState('')
    const [depTime, setDepTime] = useState('')
    const [arrTime, setArrTime] = useState('')

    // Hotel Form States
    const [hotelName, setHotelName] = useState('')
    const [hotelAddress, setHotelAddress] = useState('')
    const [checkIn, setCheckIn] = useState('')
    const [checkOut, setCheckOut] = useState('')
    const [confirmationNumber, setConfirmationNumber] = useState('')

    // Timeline Form States
    const [timelineTime, setTimelineTime] = useState('')
    const [activity, setActivity] = useState('')
    const [activityDesc, setActivityDesc] = useState('')

    // Notes State
    const [notes, setNotes] = useState('')
    const [notesSavedMsg, setNotesSavedMsg] = useState('')

    const config = {
        headers: { Authorization: `Bearer ${token}` }
    }

    useEffect(() => {
        fetchTrips()
    }, [])

    const fetchTrips = async () => {
        try {
            const res = await axios.get(API_URL, config)
            if (res.data.success) {
                setTrips(res.data.trips)
            }
        } catch (err) {
            console.error('Error fetching trips:', err)
        }
    }

    const handleCreateTrip = async (e) => {
        e.preventDefault()
        setTripError('')

        if (!destination || !startDate || !endDate) {
            setTripError('Please fill in destination, start and end dates.')
            return
        }

        try {
            const res = await axios.post(API_URL, { destination, startDate, endDate }, config)
            if (res.data.success) {
                setDestination('')
                setStartDate('')
                setEndDate('')
                fetchTrips()
                setShowAddTripModal(false)
            }
        } catch (err) {
            setTripError(err.response?.data?.message || 'Error creating trip')
        }
    }

    const handleDeleteTrip = async (id, e) => {
        e.stopPropagation()
        if (!window.confirm('Are you sure you want to delete this trip?')) return
        try {
            const res = await axios.delete(`${API_URL}/${id}`, config)
            if (res.data.success) {
                if (selectedTrip?._id === id) {
                    setSelectedTrip(null)
                }
                fetchTrips()
            }
        } catch (err) {
            console.error('Error deleting trip:', err)
        }
    }

    const handleSelectTrip = (trip) => {
        setSelectedTrip(trip)
        setNotes(trip.notes || '')
        setNotesSavedMsg('')
    }

    // Flights Handlers
    const handleAddFlight = async (e) => {
        e.preventDefault()
        if (!airline || !flightNumber) return
        try {
            const res = await axios.post(`${API_URL}/${selectedTrip._id}/flights`, {
                airline,
                flightNumber,
                departureAirport: depAirport,
                arrivalAirport: arrAirport,
                departureTime: depTime,
                arrivalTime: arrTime
            }, config)

            if (res.data.success) {
                setSelectedTrip(res.data.trip)
                setAirline('')
                setFlightNumber('')
                setDepAirport('')
                setArrAirport('')
                setDepTime('')
                setArrTime('')
            }
        } catch (err) {
            console.error(err)
        }
    }

    const handleDeleteFlight = async (flightId) => {
        try {
            const res = await axios.delete(`${API_URL}/${selectedTrip._id}/flights/${flightId}`, config)
            if (res.data.success) {
                setSelectedTrip(res.data.trip)
            }
        } catch (err) {
            console.error(err)
        }
    }

    // Hotels Handlers
    const handleAddHotel = async (e) => {
        e.preventDefault()
        if (!hotelName) return
        try {
            const res = await axios.post(`${API_URL}/${selectedTrip._id}/hotels`, {
                name: hotelName,
                address: hotelAddress,
                checkIn,
                checkOut,
                confirmationNumber
            }, config)

            if (res.data.success) {
                setSelectedTrip(res.data.trip)
                setHotelName('')
                setHotelAddress('')
                setCheckIn('')
                setCheckOut('')
                setConfirmationNumber('')
            }
        } catch (err) {
            console.error(err)
        }
    }

    const handleDeleteHotel = async (hotelId) => {
        try {
            const res = await axios.delete(`${API_URL}/${selectedTrip._id}/hotels/${hotelId}`, config)
            if (res.data.success) {
                setSelectedTrip(res.data.trip)
            }
        } catch (err) {
            console.error(err)
        }
    }

    // Timeline Handlers
    const handleAddTimelineItem = async (e) => {
        e.preventDefault()
        if (!activity) return
        try {
            const res = await axios.post(`${API_URL}/${selectedTrip._id}/timeline`, {
                time: timelineTime,
                activity,
                description: activityDesc
            }, config)

            if (res.data.success) {
                setSelectedTrip(res.data.trip)
                setTimelineTime('')
                setActivity('')
                setActivityDesc('')
            }
        } catch (err) {
            console.error(err)
        }
    }

    const handleDeleteTimelineItem = async (itemId) => {
        try {
            const res = await axios.delete(`${API_URL}/${selectedTrip._id}/timeline/${itemId}`, config)
            if (res.data.success) {
                setSelectedTrip(res.data.trip)
            }
        } catch (err) {
            console.error(err)
        }
    }

    // Notes Handlers
    const handleSaveNotes = async () => {
        try {
            const res = await axios.put(`${API_URL}/${selectedTrip._id}`, { notes }, config)
            if (res.data.success) {
                setSelectedTrip(res.data.trip)
                setNotesSavedMsg('Notes saved successfully!')
                setTimeout(() => setNotesSavedMsg(''), 3000)
            }
        } catch (err) {
            console.error(err)
        }
    }

    return (
        <div className="travel-module-container">
            {!selectedTrip ? (
                /* Trip List View */
                <div className="travel-grid-workspace" style={{ position: 'relative' }}>
                    <div className="left-section">
                        <Card>
                            <div className="travel-header-flow" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                                <div style={{ display: 'flex', alignItems: 'center' }}>
                                    <FiCompass style={{ color: '#818cf8', marginRight: '8px' }} size={24} />
                                    <h2 style={{ color: 'white', margin: 0 }}>My Trips</h2>
                                </div>
                                <button 
                                    className="chart-add-btn" 
                                    onClick={() => setShowAddTripModal(true)} 
                                    title="Add New Trip"
                                    style={{ width: '32px', height: '32px' }}
                                >
                                    <FiPlus size={16} />
                                </button>
                            </div>
                            {trips.length === 0 ? (
                                <p style={{ color: '#71717a', padding: '16px 0' }}>No trips added yet. Click the + button in the bottom right to create one!</p>
                            ) : (
                                <div className="trips-grid-list">
                                    {trips.map(trip => {
                                        // Compute days remaining
                                        const today = new Date()
                                        today.setHours(0, 0, 0, 0)
                                        const tripStart = new Date(trip.startDate)
                                        tripStart.setHours(0, 0, 0, 0)
                                        const diffTime = tripStart.getTime() - today.getTime()
                                        const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

                                        return (
                                            <div
                                                key={trip._id}
                                                className="trip-summary-card"
                                                onClick={() => handleSelectTrip(trip)}
                                            >
                                                <div className="trip-card-gradient"></div>
                                                <div className="trip-card-main">
                                                    <h4 style={{ margin: 0, fontSize: '18px', fontWeight: 'bold' }}>{trip.destination}</h4>
                                                    <p className="trip-dates">
                                                        <FiCalendar size={12} style={{ marginRight: '4px' }} />
                                                        {new Date(trip.startDate).toLocaleDateString()} - {new Date(trip.endDate).toLocaleDateString()}
                                                    </p>
                                                    <div className="trip-days-remaining">
                                                        {days < 0 ? 'Past trip' : days === 0 ? 'Starts today!' : `${days} days remaining`}
                                                    </div>
                                                    <div className="trip-badges-group">
                                                        <span className="trip-badge"><FaPlane size={10} /> {trip.flights.length} Flights</span>
                                                        <span className="trip-badge"><FiHome size={10} /> {trip.hotels.length} Hotels</span>
                                                        <span className="trip-badge"><FiClock size={10} /> {trip.timeline.length} Activities</span>
                                                    </div>
                                                </div>
                                                <button
                                                    className="delete-icon-btn"
                                                    onClick={(e) => handleDeleteTrip(trip._id, e)}
                                                    title="Delete Trip"
                                                >
                                                    <FiTrash2 size={16} />
                                                </button>
                                            </div>
                                        )
                                    })}
                                </div>
                            )}
                        </Card>
                    </div>

                    <div className="right-section">
                        <Card>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
                                <h3 style={{ color: '#0f172a', margin: 0, fontWeight: '800' }}>Explore Destinations</h3>
                                <div className="explore-header-tabs" style={{ margin: 0, borderBottom: 'none', paddingBottom: 0 }}>
                                    <button 
                                        type="button"
                                        className={`explore-tab-btn ${exploreTab === 'national' ? 'active' : ''}`}
                                        onClick={() => setExploreTab('national')}
                                    >
                                        Explore National
                                    </button>
                                    <button 
                                        type="button"
                                        className={`explore-tab-btn ${exploreTab === 'international' ? 'active' : ''}`}
                                        onClick={() => setExploreTab('international')}
                                    >
                                        Explore International
                                    </button>
                                </div>
                            </div>

                            <div className="explore-grid">
                                {(exploreTab === 'national' ? NATIONAL_PLACES : INTERNATIONAL_PLACES).map((place) => (
                                    <div 
                                        key={place.name} 
                                        className="explore-card"
                                        onClick={() => handleExplorePlace(place.name)}
                                    >
                                        <img src={place.image} alt={place.name} className="explore-img" loading="lazy" />
                                        <div className="explore-overlay">
                                            <h4 className="explore-name">{place.name}</h4>
                                            <p className="explore-sub">{place.sub}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </Card>
                    </div>

                    {/* Floating Add Trip Button */}
                    <button className="floating-add-btn" onClick={() => setShowAddTripModal(true)} title="Add Trip">
                        <FiPlus size={24} />
                    </button>

                    {/* Add Trip Modal overlay */}
                    {showAddTripModal && (
                        <Modal title="Add New Trip">
                            {tripError && <p style={{ color: '#ef4444', marginBottom: '12px' }}>{tripError}</p>}
                            <form className="auth-form" onSubmit={handleCreateTrip}>
                                <Input
                                    id="trip-destination"
                                    label="Destination"
                                    placeholder="e.g. Tokyo, Japan"
                                    value={destination}
                                    onChange={(e) => setDestination(e.target.value)}
                                />
                                <Input
                                    id="trip-start"
                                    label="Start Date"
                                    type="date"
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                />
                                <Input
                                    id="trip-end"
                                    label="End Date"
                                    type="date"
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                />
                                <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                                    <Button type="submit" style={{ flex: 1 }}>Create Trip Plan</Button>
                                    <Button variant="secondary" type="button" style={{ flex: 1 }} onClick={() => setShowAddTripModal(false)}>Cancel</Button>
                                </div>
                            </form>
                        </Modal>
                    )}
                </div>
            ) : (
                /* Trip Detail View */
                <div className="trip-detail-layout">
                    {/* Header */}
                    <div className="trip-detail-header">
                        <button className="back-link-btn" onClick={() => setSelectedTrip(null)}>
                            <FiChevronLeft size={16} /> Back to Trips
                        </button>
                        <div className="trip-title-wrapper">
                            <h2>{selectedTrip.destination}</h2>
                            <p>
                                <FiCalendar size={14} style={{ marginRight: '6px' }} />
                                {new Date(selectedTrip.startDate).toLocaleDateString()} - {new Date(selectedTrip.endDate).toLocaleDateString()}
                            </p>
                        </div>
                    </div>

                    {/* Navigation Tabs */}
                    <div className="travel-tabs">
                        <button
                            className={`travel-tab-btn ${activeSection === 'timeline' ? 'active' : ''}`}
                            onClick={() => setActiveSection('timeline')}
                        >
                            <FiClock size={16} style={{ marginRight: '6px' }} /> Itinerary
                        </button>
                        <button
                            className={`travel-tab-btn ${activeSection === 'flights' ? 'active' : ''}`}
                            onClick={() => setActiveSection('flights')}
                        >
                            <FaPlane size={16} style={{ marginRight: '6px' }} /> Flights
                        </button>
                        <button
                            className={`travel-tab-btn ${activeSection === 'hotels' ? 'active' : ''}`}
                            onClick={() => setActiveSection('hotels')}
                        >
                            <FiHome size={16} style={{ marginRight: '6px' }} /> Hotels
                        </button>
                        <button
                            className={`travel-tab-btn ${activeSection === 'notes' ? 'active' : ''}`}
                            onClick={() => setActiveSection('notes')}
                        >
                            <FiFileText size={16} style={{ marginRight: '6px' }} /> Notes
                        </button>
                    </div>

                    {/* Section Switcher */}
                    <div className="trip-section-content">
                        {activeSection === 'timeline' && (
                            <div className="travel-grid-workspace">
                                <div className="left-section">
                                    <Card>
                                        <h3>Timeline Itinerary</h3>
                                        {selectedTrip.timeline.length === 0 ? (
                                            <p style={{ color: '#71717a' }}>No timeline items scheduled yet.</p>
                                        ) : (
                                            <div className="timeline-trail">
                                                {selectedTrip.timeline.map((item, idx) => (
                                                    <div key={item._id} className="timeline-node">
                                                        <div className="timeline-node-dot"></div>
                                                        <div className="timeline-node-card">
                                                            <div className="timeline-node-header">
                                                                <span className="node-time">{item.time || 'All Day'}</span>
                                                                <button
                                                                    className="delete-icon-btn small"
                                                                    onClick={() => handleDeleteTimelineItem(item._id)}
                                                                >
                                                                    <FiTrash2 size={14} />
                                                                </button>
                                                            </div>
                                                            <h4 className="node-activity">{item.activity}</h4>
                                                            {item.description && <p className="node-desc">{item.description}</p>}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </Card>
                                </div>
                                <div className="right-section">
                                    <Card>
                                        <h3>Log Activity</h3>
                                        <form className="auth-form" onSubmit={handleAddTimelineItem}>
                                            <Input
                                                id="activity-title"
                                                label="Activity / Plan"
                                                placeholder="e.g. Visit Senso-ji Temple"
                                                value={activity}
                                                onChange={(e) => setActivity(e.target.value)}
                                            />
                                            <Input
                                                id="activity-time"
                                                label="Time / Day Label"
                                                placeholder="e.g. 10:00 AM or Day 2"
                                                value={timelineTime}
                                                onChange={(e) => setTimelineTime(e.target.value)}
                                            />
                                            <div className="form-group">
                                                <label htmlFor="activity-desc">Notes / Details</label>
                                                <textarea
                                                    id="activity-desc"
                                                    className="select-custom"
                                                    rows="3"
                                                    placeholder="Add extra information..."
                                                    value={activityDesc}
                                                    onChange={(e) => setActivityDesc(e.target.value)}
                                                />
                                            </div>
                                            <Button type="submit">Add to Timeline</Button>
                                        </form>
                                    </Card>
                                </div>
                            </div>
                        )}

                        {activeSection === 'flights' && (
                            <div className="travel-grid-workspace">
                                <div className="left-section">
                                    <Card>
                                        <h3>Scheduled Flights</h3>
                                        {selectedTrip.flights.length === 0 ? (
                                            <p style={{ color: '#71717a' }}>No flights recorded.</p>
                                        ) : (
                                            <div className="flights-list">
                                                {selectedTrip.flights.map(fl => (
                                                    <div key={fl._id} className="flight-item-card">
                                                        <div className="flight-item-header">
                                                            <div>
                                                                <strong>{fl.airline}</strong>
                                                                <span className="flight-number">{fl.flightNumber}</span>
                                                            </div>
                                                            <button
                                                                className="delete-icon-btn"
                                                                onClick={() => handleDeleteFlight(fl._id)}
                                                            >
                                                                <FiTrash2 size={16} />
                                                            </button>
                                                        </div>
                                                        <div className="flight-route-grid">
                                                            <div>
                                                                <p className="route-airport">{fl.departureAirport || 'N/A'}</p>
                                                                <p className="route-time">{fl.departureTime || '--:--'}</p>
                                                            </div>
                                                            <div className="route-divider">
                                                                <FaPlane size={14} />
                                                            </div>
                                                            <div>
                                                                <p className="route-airport">{fl.arrivalAirport || 'N/A'}</p>
                                                                <p className="route-time">{fl.arrivalTime || '--:--'}</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </Card>
                                </div>
                                <div className="right-section">
                                    <Card>
                                        <h3>Log Flight</h3>
                                        <form className="auth-form" onSubmit={handleAddFlight}>
                                            <div className="form-row-2">
                                                <Input
                                                    id="fl-airline"
                                                    label="Airline"
                                                    placeholder="e.g. ANA"
                                                    value={airline}
                                                    onChange={(e) => setAirline(e.target.value)}
                                                />
                                                <Input
                                                    id="fl-number"
                                                    label="Flight #"
                                                    placeholder="e.g. NH201"
                                                    value={flightNumber}
                                                    onChange={(e) => setFlightNumber(e.target.value)}
                                                />
                                            </div>
                                            <div className="form-row-2">
                                                <Input
                                                    id="fl-dep-air"
                                                    label="Departure Airport"
                                                    placeholder="e.g. NRT"
                                                    value={depAirport}
                                                    onChange={(e) => setDepAirport(e.target.value)}
                                                />
                                                <Input
                                                    id="fl-arr-air"
                                                    label="Arrival Airport"
                                                    placeholder="e.g. SFO"
                                                    value={arrAirport}
                                                    onChange={(e) => setArrAirport(e.target.value)}
                                                />
                                            </div>
                                            <div className="form-row-2">
                                                <Input
                                                    id="fl-dep-time"
                                                    label="Departure Time"
                                                    placeholder="e.g. Aug 10, 4:00 PM"
                                                    value={depTime}
                                                    onChange={(e) => setDepTime(e.target.value)}
                                                />
                                                <Input
                                                    id="fl-arr-time"
                                                    label="Arrival Time"
                                                    placeholder="e.g. Aug 10, 9:00 AM"
                                                    value={arrTime}
                                                    onChange={(e) => setArrTime(e.target.value)}
                                                />
                                            </div>
                                            <Button type="submit">Log Flight</Button>
                                        </form>
                                    </Card>
                                </div>
                            </div>
                        )}

                        {activeSection === 'hotels' && (
                            <div className="travel-grid-workspace">
                                <div className="left-section">
                                    <Card>
                                        <h3>Hotel Reservations</h3>
                                        {selectedTrip.hotels.length === 0 ? (
                                            <p style={{ color: '#71717a' }}>No hotels recorded.</p>
                                        ) : (
                                            <div className="hotels-list">
                                                {selectedTrip.hotels.map(ht => (
                                                    <div key={ht._id} className="hotel-item-card">
                                                        <div className="hotel-item-header">
                                                            <div>
                                                                <strong>{ht.name}</strong>
                                                                {ht.address && <p className="hotel-address">{ht.address}</p>}
                                                            </div>
                                                            <button
                                                                className="delete-icon-btn"
                                                                onClick={() => handleDeleteHotel(ht._id)}
                                                            >
                                                                <FiTrash2 size={16} />
                                                            </button>
                                                        </div>
                                                        <div className="hotel-stay-details">
                                                            <div>
                                                                <span className="stay-label">Check In</span>
                                                                <span className="stay-val">{ht.checkIn || '--'}</span>
                                                            </div>
                                                            <div>
                                                                <span className="stay-label">Check Out</span>
                                                                <span className="stay-val">{ht.checkOut || '--'}</span>
                                                            </div>
                                                            {ht.confirmationNumber && (
                                                                <div>
                                                                    <span className="stay-label">Confirmation #</span>
                                                                    <span className="stay-val conf">{ht.confirmationNumber}</span>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </Card>
                                </div>
                                <div className="right-section">
                                    <Card>
                                        <h3>Log Hotel</h3>
                                        <form className="auth-form" onSubmit={handleAddHotel}>
                                            <Input
                                                id="ht-name"
                                                label="Hotel Name"
                                                placeholder="e.g. Grand Palace Hotel"
                                                value={hotelName}
                                                onChange={(e) => setHotelName(e.target.value)}
                                            />
                                            <Input
                                                id="ht-address"
                                                label="Hotel Address"
                                                placeholder="e.g. Chiyoda-ku, Tokyo"
                                                value={hotelAddress}
                                                onChange={(e) => setHotelAddress(e.target.value)}
                                            />
                                            <div className="form-row-2">
                                                <Input
                                                    id="ht-checkin"
                                                    label="Check In"
                                                    placeholder="e.g. Aug 10, 3:00 PM"
                                                    value={checkIn}
                                                    onChange={(e) => setCheckIn(e.target.value)}
                                                />
                                                <Input
                                                    id="ht-checkout"
                                                    label="Check Out"
                                                    placeholder="e.g. Aug 20, 11:00 AM"
                                                    value={checkOut}
                                                    onChange={(e) => setCheckOut(e.target.value)}
                                                />
                                            </div>
                                            <Input
                                                id="ht-conf"
                                                label="Confirmation #"
                                                placeholder="e.g. AB123XYZ"
                                                value={confirmationNumber}
                                                onChange={(e) => setConfirmationNumber(e.target.value)}
                                            />
                                            <Button type="submit">Log Hotel</Button>
                                        </form>
                                    </Card>
                                </div>
                            </div>
                        )}

                        {activeSection === 'notes' && (
                            <div style={{ maxWidth: '720px', margin: '0 auto' }}>
                                <Card>
                                    <h3>Trip Notes</h3>
                                    {notesSavedMsg && <p style={{ color: '#34d399', marginBottom: '12px' }}>{notesSavedMsg}</p>}
                                    <div className="form-group">
                                        <textarea
                                            className="select-custom"
                                            rows="15"
                                            placeholder="Write itinerary notes, pack list, spots to visit, recommendations..."
                                            style={{ width: '100%', resize: 'vertical', minHeight: '300px' }}
                                            value={notes}
                                            onChange={(e) => setNotes(e.target.value)}
                                        />
                                    </div>
                                    <div style={{ marginTop: '16px' }}>
                                        <button className="primary-button" onClick={handleSaveNotes}>
                                            Save Notes
                                        </button>
                                    </div>
                                </Card>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}
