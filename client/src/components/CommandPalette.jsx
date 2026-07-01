import { useState, useEffect, useRef } from 'react'
import axios from 'axios'
import { FiSearch, FiCornerDownLeft } from 'react-icons/fi'

const API_URL = 'http://localhost:5000/api/search'

export default function CommandPalette({ token, onSelectResult, onClose }) {
    const [query, setQuery] = useState('')
    const [results, setResults] = useState([])
    const [selectedIndex, setSelectedIndex] = useState(0)
    const inputRef = useRef(null)

    const config = {
        headers: { Authorization: `Bearer ${token}` }
    }

    // Auto focus the input field on open
    useEffect(() => {
        if (inputRef.current) {
            inputRef.current.focus()
        }
    }, [])

    // Search query fetcher
    useEffect(() => {
        if (query.trim() === '') {
            setResults([])
            return
        }

        const fetchResults = async () => {
            try {
                const res = await axios.get(`${API_URL}?q=${encodeURIComponent(query)}`, config)
                if (res.data.success) {
                    setResults(res.data.results)
                    setSelectedIndex(0)
                }
            } catch (err) {
                console.error(err)
            }
        }

        const debounce = setTimeout(fetchResults, 200)
        return () => clearTimeout(debounce)
    }, [query])

    // Keyboard navigation listener
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'ArrowDown') {
                e.preventDefault()
                setSelectedIndex(prev => (prev + 1) % Math.max(results.length, 1))
            } else if (e.key === 'ArrowUp') {
                e.preventDefault()
                setSelectedIndex(prev => (prev - 1 + results.length) % Math.max(results.length, 1))
            } else if (e.key === 'Enter') {
                e.preventDefault()
                if (results[selectedIndex]) {
                    onSelectResult(results[selectedIndex])
                }
            } else if (e.key === 'Escape') {
                e.preventDefault()
                onClose()
            }
        }
        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [results, selectedIndex])

    return (
        <div className="palette-overlay" onClick={onClose}>
            <div className="palette-container" onClick={(e) => e.stopPropagation()}>
                <div className="palette-search-bar">
                    <FiSearch className="search-icon" size={20} />
                    <input
                        ref={inputRef}
                        type="text"
                        placeholder="Search entries, logs, events, documents, and trips..."
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        className="palette-input"
                    />
                    <kbd className="palette-esc-kbd">ESC</kbd>
                </div>

                <div className="palette-results-list">
                    {query.trim() === '' ? (
                        <div className="palette-empty-state">
                            Type to instantly scan health logs, transactions, calendar dates, trips, and uploads...
                        </div>
                    ) : results.length === 0 ? (
                        <div className="palette-empty-state">
                            No matching items found.
                        </div>
                    ) : (
                        results.map((result, idx) => (
                            <div
                                key={idx}
                                className={`palette-result-item ${idx === selectedIndex ? 'selected' : ''}`}
                                onMouseEnter={() => setSelectedIndex(idx)}
                                onClick={() => onSelectResult(result)}
                            >
                                <div className="result-main-info">
                                    <span className="result-title">{result.title}</span>
                                    <span className="result-subtitle">{result.subtitle}</span>
                                </div>
                                <div className="result-meta-info">
                                    <span className="result-type-badge">{result.type}</span>
                                    {idx === selectedIndex && (
                                        <span className="enter-shortcut-badge">
                                            <FiCornerDownLeft size={10} /> Enter
                                        </span>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    )
}
