import { useState, useEffect } from 'react'
import axios from 'axios'
import Card from './Card'
import Input from './Input'
import Button from './Button'
import {
    FiFileText,
    FiPlus,
    FiTrash2,
    FiActivity,
    FiDollarSign,
    FiCompass,
    FiAward,
    FiPaperclip,
    FiDownload
} from 'react-icons/fi'

const API_URL = 'http://localhost:5000/api/documents'

export default function DocumentsModule({ token }) {
    const [documents, setDocuments] = useState([])
    const [filter, setFilter] = useState('all')

    // Form States
    const [title, setTitle] = useState('')
    const [category, setCategory] = useState('medical')
    const [file, setFile] = useState(null)
    const [uploading, setUploading] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    const config = {
        headers: { Authorization: `Bearer ${token}` }
    }

    useEffect(() => {
        fetchDocuments()
    }, [])

    const fetchDocuments = async () => {
        try {
            const res = await axios.get(API_URL, config)
            if (res.data.success) {
                setDocuments(res.data.documents)
            }
        } catch (err) {
            console.error('Error fetching documents:', err)
        }
    }

    const handleFileChange = (e) => {
        setFile(e.target.files[0])
    }

    const handleUpload = async (e) => {
        e.preventDefault()
        setError('')
        setSuccess('')

        if (!title || !category || !file) {
            setError('Please enter a title, category and select a file.')
            return
        }

        const formData = new FormData()
        formData.append('title', title)
        formData.append('category', category)
        formData.append('file', file)

        setUploading(true)

        try {
            const res = await axios.post(API_URL, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${token}`
                }
            })

            if (res.data.success) {
                setTitle('')
                setFile(null)
                // Reset file input element
                document.getElementById('doc-file-input').value = ''
                setSuccess('Document uploaded successfully!')
                fetchDocuments()
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Error uploading document')
        } finally {
            setUploading(false)
        }
    }

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this document?')) return
        try {
            const res = await axios.delete(`${API_URL}/${id}`, config)
            if (res.data.success) {
                fetchDocuments()
            }
        } catch (err) {
            console.error('Error deleting document:', err)
        }
    }

    const formatBytes = (bytes, decimals = 2) => {
        if (!bytes) return '0 Bytes'
        const k = 1024
        const dm = decimals < 0 ? 0 : decimals
        const sizes = ['Bytes', 'KB', 'MB', 'GB']
        const i = Math.floor(Math.log(bytes) / Math.log(k))
        return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i]
    }

    const getCategoryIcon = (cat) => {
        switch (cat) {
            case 'medical': return <FiActivity size={18} style={{ color: '#ec4899' }} />
            case 'bill': return <FiDollarSign size={18} style={{ color: '#fbbf24' }} />
            case 'ticket': return <FiCompass size={18} style={{ color: '#60a5fa' }} />
            case 'certificate': return <FiAward size={18} style={{ color: '#34d399' }} />
            default: return <FiFileText size={18} style={{ color: '#a1a1aa' }} />
        }
    }

    const filteredDocs = filter === 'all' ? documents : documents.filter(d => d.category === filter)

    return (
        <div className="travel-module-container">
            {/* Category Filters */}
            <div className="travel-tabs">
                {['all', 'medical', 'bill', 'ticket', 'certificate', 'other'].map(cat => (
                    <button
                        key={cat}
                        className={`travel-tab-btn ${filter === cat ? 'active' : ''}`}
                        onClick={() => setFilter(cat)}
                        style={{ textTransform: 'capitalize' }}
                    >
                        {cat}
                    </button>
                ))}
            </div>

            <div className="travel-grid-workspace">
                {/* Left Side: Document list */}
                <div className="left-section">
                    <Card>
                        <div className="travel-header-flow">
                            <FiFileText style={{ color: '#818cf8', marginRight: '8px' }} size={24} />
                            <h2 style={{ color: 'white', margin: 0 }}>My Documents</h2>
                        </div>

                        {filteredDocs.length === 0 ? (
                            <p style={{ color: '#71717a', padding: '16px 0' }}>No documents stored under this category.</p>
                        ) : (
                            <div className="trips-grid-list">
                                {filteredDocs.map(doc => (
                                    <div key={doc._id} className="trip-summary-card" style={{ cursor: 'default' }}>
                                        <div className="trip-card-main" style={{ flexDirection: 'row', alignItems: 'center', gap: '16px' }}>
                                            <div className="doc-type-icon-wrapper">
                                                {getCategoryIcon(doc.category)}
                                            </div>
                                            <div>
                                                <h4 style={{ margin: 0, fontSize: '16px', color: 'white' }}>{doc.title}</h4>
                                                <p style={{ margin: '2px 0 0 0', fontSize: '12px', color: '#71717a' }}>
                                                    {doc.fileName} • {formatBytes(doc.fileSize)}
                                                </p>
                                            </div>
                                        </div>

                                        <div style={{ display: 'flex', gap: '10px' }}>
                                            <a
                                                href={doc.fileUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="delete-icon-btn"
                                                title="View / Download File"
                                                style={{ color: '#a1a1aa', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                            >
                                                <FiDownload size={16} />
                                            </a>
                                            <button
                                                className="delete-icon-btn"
                                                onClick={() => handleDelete(doc._id)}
                                                title="Delete Document"
                                            >
                                                <FiTrash2 size={16} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </Card>
                </div>

                {/* Right Side: Upload Form */}
                <div className="right-section">
                    <Card>
                        <div className="form-header-container">
                            <FiPlus style={{ color: '#818cf8', marginRight: '8px' }} size={20} />
                            <h3 style={{ color: 'white', margin: 0 }}>Upload Document</h3>
                        </div>

                        {error && <p style={{ color: '#ef4444', marginBottom: '12px', fontSize: '14px' }}>{error}</p>}
                        {success && <p style={{ color: '#34d399', marginBottom: '12px', fontSize: '14px' }}>{success}</p>}

                        <form className="auth-form" onSubmit={handleUpload}>
                            <Input
                                id="doc-title"
                                label="Document Title"
                                placeholder="e.g. Health Insurance Plan, Rent Invoice"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                            />

                            <div className="form-group">
                                <label htmlFor="doc-cat">Category</label>
                                <select
                                    id="doc-cat"
                                    className="select-custom"
                                    value={category}
                                    onChange={(e) => setCategory(e.target.value)}
                                    style={{ width: '100%' }}
                                >
                                    <option value="medical">Medical Report</option>
                                    <option value="bill">Bill / Invoice</option>
                                    <option value="ticket">Travel Ticket</option>
                                    <option value="certificate">Certificate</option>
                                    <option value="other">Other / General</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label htmlFor="doc-file-input">Select File</label>
                                <div className="custom-file-input-wrapper">
                                    <input
                                        id="doc-file-input"
                                        type="file"
                                        onChange={handleFileChange}
                                        style={{ display: 'none' }}
                                    />
                                    <button
                                        type="button"
                                        className="secondary-button"
                                        onClick={() => document.getElementById('doc-file-input').click()}
                                        style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', cursor: 'pointer' }}
                                    >
                                        <FiPaperclip size={16} />
                                        {file ? file.name : 'Choose File...'}
                                    </button>
                                </div>
                            </div>

                            <Button type="submit">
                                {uploading ? 'Uploading...' : 'Upload File'}
                            </Button>
                        </form>
                    </Card>
                </div>
            </div>
        </div>
    )
}
