import { useState, useEffect } from 'react'
import axios from 'axios'
import { FiBell, FiCheck, FiTrash2, FiClock, FiCalendar, FiCompass } from 'react-icons/fi'

const API_URL = 'http://localhost:5000/api/notifications'

export default function NotificationBell({ token }) {
    const [notifications, setNotifications] = useState([])
    const [isOpen, setIsOpen] = useState(false)

    const config = {
        headers: { Authorization: `Bearer ${token}` }
    }

    useEffect(() => {
        if (token) {
            fetchNotifications()
        }
    }, [token])

    // Auto close dropdown on outside clicks
    useEffect(() => {
        const handleOutsideClick = (e) => {
            if (!e.target.closest('.notification-bell-wrapper')) {
                setIsOpen(false)
            }
        }
        document.addEventListener('click', handleOutsideClick)
        return () => document.removeEventListener('click', handleOutsideClick)
    }, [])

    const fetchNotifications = async () => {
        try {
            const res = await axios.get(API_URL, config)
            if (res.data.success) {
                setNotifications(res.data.notifications)
            }
        } catch (err) {
            console.error('Error fetching notifications:', err)
        }
    }

    const handleMarkAsRead = async (id, e) => {
        e.stopPropagation()
        try {
            const res = await axios.put(`${API_URL}/${id}/read`, {}, config)
            if (res.data.success) {
                fetchNotifications()
            }
        } catch (err) {
            console.error(err)
        }
    }

    const handleMarkAllAsRead = async () => {
        try {
            const res = await axios.put(`${API_URL}/read-all`, {}, config)
            if (res.data.success) {
                fetchNotifications()
            }
        } catch (err) {
            console.error(err)
        }
    }

    const handleDelete = async (id, e) => {
        e.stopPropagation()
        try {
            const res = await axios.delete(`${API_URL}/${id}`, config)
            if (res.data.success) {
                fetchNotifications()
            }
        } catch (err) {
            console.error(err)
        }
    }

    const unreadCount = notifications.filter(n => !n.read).length

    const getIcon = (type) => {
        switch (type) {
            case 'birthday': return <FiCalendar size={14} style={{ color: '#ec4899' }} />
            case 'trip': return <FiCompass size={14} style={{ color: '#60a5fa' }} />
            default: return <FiClock size={14} style={{ color: '#a1a1aa' }} />
        }
    }

    return (
        <div className="notification-bell-wrapper">
            <button
                className="bell-trigger-btn"
                onClick={() => setIsOpen(!isOpen)}
                title="Notifications"
            >
                <FiBell size={20} />
                {unreadCount > 0 && <span className="bell-badge">{unreadCount}</span>}
            </button>

            {isOpen && (
                <div className="notification-dropdown">
                    <div className="dropdown-header">
                        <h4>Notifications</h4>
                        {unreadCount > 0 && (
                            <button className="mark-all-btn" onClick={handleMarkAllAsRead}>
                                Mark all as read
                            </button>
                        )}
                    </div>

                    <div className="dropdown-list">
                        {notifications.length === 0 ? (
                            <p className="empty-notifications">No new alerts.</p>
                        ) : (
                            notifications.map(notif => (
                                <div key={notif._id} className={`notification-item ${notif.read ? 'read' : ''}`}>
                                    <div className="notif-content-flow">
                                        <div className="notif-icon-marker">
                                            {getIcon(notif.type)}
                                        </div>
                                        <div className="notif-text-wrapper">
                                            <p className="notif-message">{notif.message}</p>
                                            <span className="notif-time">{new Date(notif.createdAt).toLocaleDateString()}</span>
                                        </div>
                                    </div>
                                    <div className="notif-actions">
                                        {!notif.read && (
                                            <button
                                                className="notif-action-btn check"
                                                onClick={(e) => handleMarkAsRead(notif._id, e)}
                                                title="Mark as read"
                                            >
                                                <FiCheck size={14} />
                                            </button>
                                        )}
                                        <button
                                            className="notif-action-btn delete"
                                            onClick={(e) => handleDelete(notif._id, e)}
                                            title="Delete"
                                        >
                                            <FiTrash2 size={14} />
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}
