import { useState, useEffect, useRef, Component } from 'react'
import axios from 'axios'
import Card from './Card'
import Button from './Button'
import Input from './Input'
import { 
    FiCpu, FiUser, FiSend, FiTrash2, FiCamera, 
    FiActivity, FiDollarSign, FiCompass, FiBriefcase, 
    FiHeart, FiCheckSquare, FiSquare, FiChevronRight, FiAlertTriangle 
} from 'react-icons/fi'

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("ErrorBoundary caught an error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '24px', backgroundColor: '#fef2f2', border: '1px solid #fee2e2', borderRadius: '16px', color: '#991b1b', margin: '20px' }}>
          <h2 style={{ margin: '0 0 12px 0', fontSize: '18px', fontWeight: 'bold' }}>AI Assistant Component Error</h2>
          <p style={{ fontWeight: 'bold', fontSize: '14px', marginBottom: '8px' }}>{this.state.error?.toString()}</p>
          <pre style={{ backgroundColor: '#fff', padding: '16px', borderRadius: '8px', overflowX: 'auto', fontSize: '12px', color: '#374151', border: '1px solid #f3f4f6', whiteSpace: 'pre-wrap' }}>
            {this.state.error?.stack}
          </pre>
          <button 
            onClick={() => this.setState({ hasError: false, error: null })}
            style={{ marginTop: '16px', padding: '8px 16px', backgroundColor: '#991b1b', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}
          >
            Reset View
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const CHAT_API_URL = 'http://localhost:5000/api/ai/chat'
const COLOR_API_URL = 'http://localhost:5000/api/ai/style/analyze-color'
const OUTFIT_API_URL = 'http://localhost:5000/api/ai/style/recommend-outfit'

// Helper to map color names to HEX swatches
const getColorHex = (colorName) => {
    const colors = {
        // Warm / Autumn
        'Terracotta': '#c25a3c',
        'Forest Green': '#1e3f20',
        'Mustard Gold': '#daa520',
        'Mustard': '#e1ad01',
        'Olive': '#808000',
        'Olive Green': '#556b2f',
        'Burnt Orange': '#cc5500',
        'Rich Chocolate': '#4a2f13',
        'Camel': '#c19a6b',
        'Espresso': '#3b2f2f',
        'Amber': '#ffbf00',
        'Rust': '#b7410e',
        'Marigold': '#eca82c',
        
        // Cool / Summer
        'Lavender': '#ccccff',
        'Sky Blue': '#87ceeb',
        'Slate Gray': '#708090',
        'Soft Rose': '#ffcad4',
        'Mint Green': '#98ff98',
        'Sage': '#bcb88a',
        'Soft Navy': '#4d5d76',
        'Powder Blue': '#b0e0e6',
        'Lilac': '#c8a2c8',
        'Dusty Blue': '#5c7a95',
        'Charcoal': '#36454f',
        
        // Winter
        'Fuchsia': '#ff00ff',
        'Royal Blue': '#4169e1',
        'Emerald': '#50c878',
        'Stark Black': '#000000',
        'Stark White': '#ffffff',
        'Ice Blue': '#a5f2f3',
        'Cobalt': '#0047ab',
        'Burgundy': '#800020',
        
        // Spring
        'Coral': '#ff7f50',
        'Peach': '#ffcba4',
        'Teal': '#008080',
        'Warm Gold': '#ffd700',
        'Aqua': '#00ffff'
    }
    // Try fuzzy match
    const cleanName = colorName.trim()
    for (const key in colors) {
        if (cleanName.toLowerCase().includes(key.toLowerCase())) {
            return colors[key]
        }
    }
    return '#64748b' // default slate
}

const formatDate = (dateStr) => {
    if (!dateStr) return ''
    try {
        const date = new Date(dateStr)
        return date.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })
    } catch (e) {
        return dateStr
    }
}

export default function AIAssistant({ token }) {
    const [activeTab, setActiveTab] = useState('health') // health, finance, travel, style

    // Shared Chat States per tab
    const [chatMessages, setChatMessages] = useState({
        health: [{
            id: 'welcome',
            sender: 'assistant',
            text: 'Welcome to **Health Insights**! Ask me questions about your logged weights, family health allergies, or get wellness and BMI advice.',
            timestamp: new Date()
        }],
        finance: [{
            id: 'welcome',
            sender: 'assistant',
            text: 'Welcome to **Financial Insights**! Ask me to review your expenses, analyze categories, or help with saving recommendations.',
            timestamp: new Date()
        }],
        travel: [{
            id: 'welcome',
            sender: 'assistant',
            text: 'Welcome to **Travel Insights**! Use the packing generator on the left, or ask me travel tips about your upcoming flights and trips.',
            timestamp: new Date()
        }]
    })

    const [inputText, setInputText] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const messagesEndRef = useRef(null)

    // User Data States (For previewing context on left panels)
    const [healthStats, setHealthStats] = useState(null)
    const [financeStats, setFinanceStats] = useState(null)
    const [trips, setTrips] = useState([])

    // Travel Packing Specific States
    const [selectedTripId, setSelectedTripId] = useState('')
    const [customDestination, setCustomDestination] = useState('')
    const [expectedWeather, setExpectedWeather] = useState('15') // default 15°C
    const [tripDuration, setTripDuration] = useState('5') // default 5 days
    const [packingList, setPackingList] = useState([])

    // Style Specific States (Color Analysis & Recommendations)
    const [selectedFile, setSelectedFile] = useState(null)
    const [photoPreview, setPhotoPreview] = useState(null)
    const [styleAnalysis, setStyleAnalysis] = useState(() => {
        try {
            const saved = localStorage.getItem('style_analysis')
            return saved ? JSON.parse(saved) : null
        } catch (e) {
            console.error('Error parsing style_analysis:', e)
            return null
        }
    })
    const [outfitOccasion, setOutfitOccasion] = useState('Interview')
    const [outfitRecommendation, setOutfitRecommendation] = useState('')
    const [isStyleLoading, setIsStyleLoading] = useState(false)
    const [isOutfitLoading, setIsOutfitLoading] = useState(false)

    const fetchHealthStats = async () => {
        try {
            const [wRes, fRes] = await Promise.all([
                axios.get('http://localhost:5000/api/health/weight', { headers: { Authorization: `Bearer ${token}` } }),
                axios.get('http://localhost:5000/api/health/family', { headers: { Authorization: `Bearer ${token}` } })
            ])
            if (wRes.data.success && fRes.data.success) {
                setHealthStats({
                    records: wRes.data.records || [],
                    family: fRes.data.members || []
                })
            }
        } catch (e) {
            console.error('Error fetching health stats for AI context:', e)
        }
    }

    const fetchFinanceStats = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/finance/transactions', { headers: { Authorization: `Bearer ${token}` } })
            if (res.data.success) {
                setFinanceStats({
                    transactions: res.data.transactions || []
                })
            }
        } catch (e) {
            console.error('Error fetching finance stats for AI context:', e)
        }
    }

    const fetchTravelStats = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/travel/trips', { headers: { Authorization: `Bearer ${token}` } })
            if (res.data.success) {
                setTrips(res.data.trips || [])
            }
        } catch (e) {
            console.error('Error fetching travel stats for AI context:', e)
        }
    }

    // Auto scroll chat
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [chatMessages, isLoading])

    // Load initial user stats for preview contexts
    useEffect(() => {
        if (activeTab === 'health' && !healthStats) {
            fetchHealthStats()
        }
        if (activeTab === 'finance' && !financeStats) {
            fetchFinanceStats()
        }
        if (activeTab === 'travel' && trips.length === 0) {
            fetchTravelStats()
        }
    }, [activeTab])

    // Chat Handler
    const handleSendMessage = async (textToSend) => {
        const query = textToSend.trim()
        if (!query) return

        const currentMessages = chatMessages[activeTab]
        const userMsg = {
            id: Date.now().toString(),
            sender: 'user',
            text: query,
            timestamp: new Date()
        }

        setChatMessages(prev => ({
            ...prev,
            [activeTab]: [...currentMessages, userMsg]
        }))
        setInputText('')
        setIsLoading(true)

        const chatHistory = currentMessages.map(m => ({
            sender: m.sender,
            text: m.text
        }))

        try {
            const res = await axios.post(
                CHAT_API_URL,
                { message: query, history: chatHistory, tab: activeTab },
                { headers: { Authorization: `Bearer ${token}` } }
            )

            if (res.data.success) {
                setChatMessages(prev => ({
                    ...prev,
                    [activeTab]: [
                        ...prev[activeTab],
                        {
                            id: (Date.now() + 1).toString(),
                            sender: 'assistant',
                            text: res.data.reply,
                            timestamp: new Date()
                        }
                    ]
                }))
            }
        } catch (err) {
            setChatMessages(prev => ({
                ...prev,
                [activeTab]: [
                    ...prev[activeTab],
                    {
                        id: (Date.now() + 1).toString(),
                        sender: 'assistant',
                        text: '⚠️ **Error:** Had trouble communicating with the AI service. Please try again.',
                        timestamp: new Date()
                    }
                ]
            }))
        } finally {
            setIsLoading(false)
        }
    }

    const handleChatSubmit = (e) => {
        e.preventDefault()
        handleSendMessage(inputText)
    }

    const handleClearChat = () => {
        if (window.confirm('Clear conversation history for this tab?')) {
            setChatMessages(prev => ({
                ...prev,
                [activeTab]: [{
                    id: 'welcome',
                    sender: 'assistant',
                    text: `History cleared. How can I help you with your ${activeTab} planning?`,
                    timestamp: new Date()
                }]
            }))
        }
    }

    // Style - Color Analysis File Upload
    const handleFileChange = (e) => {
        const file = e.target.files[0]
        if (file) {
            setSelectedFile(file)
            setPhotoPreview(URL.createObjectURL(file))
        }
    }

    const handleUploadAnalysis = async () => {
        if (!selectedFile) return
        setIsStyleLoading(true)
        const formData = new FormData()
        formData.append('image', selectedFile)

        try {
            const res = await axios.post(COLOR_API_URL, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${token}`
                }
            })

            if (res.data.success) {
                const analysisResult = {
                    undertone: res.data.undertone,
                    season: res.data.season,
                    paletteDescription: res.data.paletteDescription,
                    bestColors: res.data.bestColors || [],
                    colorsToAvoid: res.data.colorsToAvoid || [],
                    suggestions: res.data.suggestions,
                    isMock: res.data.isMock
                }
                setStyleAnalysis(analysisResult)
                localStorage.setItem('style_analysis', JSON.stringify(analysisResult))
            }
        } catch (e) {
            alert('Color analysis upload failed. Please try again.')
        } finally {
            setIsStyleLoading(false)
        }
    }

    const handleResetStyle = () => {
        if (window.confirm('Reset seasonal color analysis profile?')) {
            setStyleAnalysis(null)
            setSelectedFile(null)
            setPhotoPreview(null)
            setOutfitRecommendation('')
            localStorage.removeItem('style_analysis')
        }
    }

    // Style - Outfit Recommendation
    const handleGetOutfit = async () => {
        if (!styleAnalysis) return
        setIsOutfitLoading(true)
        try {
            const res = await axios.post(OUTFIT_API_URL, {
                season: styleAnalysis.season,
                occasion: outfitOccasion
            }, {
                headers: { Authorization: `Bearer ${token}` }
            })

            if (res.data.success) {
                setOutfitRecommendation(res.data.outfit)
            }
        } catch (e) {
            alert('Failed to get outfit recommendation.')
        } finally {
            setIsOutfitLoading(false)
        }
    }

    // Travel - Generate Packing List
    const handleGeneratePacking = async () => {
        let dest = customDestination
        if (selectedTripId) {
            const tripObj = trips.find(t => t._id === selectedTripId)
            if (tripObj) dest = tripObj.destination
        }

        if (!dest) {
            alert('Please select a trip or enter a custom destination.')
            return
        }

        setIsLoading(true)
        const packingPrompt = `Generate an interactive color-coordinated travel packing checklist for a trip to: **${dest}**, expected weather: **${expectedWeather}°C**, duration: **${tripDuration} days**${styleAnalysis ? `, matching my analyzed seasonal color palette: **${styleAnalysis.season}**` : ''}. Output the list as bullet points starting with "- ".`

        try {
            const res = await axios.post(
                CHAT_API_URL,
                { message: packingPrompt, history: [], tab: 'travel' },
                { headers: { Authorization: `Bearer ${token}` } }
            )

            if (res.data.success) {
                // Parse checklist items
                const text = res.data.reply
                const items = text.split('\n')
                    .map(line => line.trim())
                    .filter(line => line.startsWith('-') || line.startsWith('*'))
                    .map((line, idx) => {
                        const clean = line.replace(/^[\-\*\s]+(?:\[\s*\])?\s*/, '')
                        return { id: idx, text: clean, checked: false }
                    })
                setPackingList(items)

                // Add to chat bubble
                setChatMessages(prev => ({
                    ...prev,
                    travel: [
                        ...prev.travel,
                        {
                            id: Date.now().toString(),
                            sender: 'user',
                            text: `Generate packing list for ${dest} (${tripDuration} days, ${expectedWeather}°C)`,
                            timestamp: new Date()
                        },
                        {
                            id: (Date.now() + 1).toString(),
                            sender: 'assistant',
                            text: `Sure! I have compiled your weather-aligned travel checklist. You can check items off interactively in the checklist panel on the left! \n\n*Summary recommendation:* Always wear layers and pack coordinated basics matching your style season.`,
                            timestamp: new Date()
                        }
                    ]
                }))
            }
        } catch (e) {
            alert('Failed to generate packing list.')
        } finally {
            setIsLoading(false)
        }
    }

    const togglePackingItem = (id) => {
        setPackingList(prev => prev.map(item => item.id === id ? { ...item, checked: !item.checked } : item))
    }

    // Markdown Parser (safe react output)
    const renderMarkdown = (text) => {
        if (!text) return ''
        let html = text
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/^### (.*?)$/gm, '<h3 class="ai-md-h3">$1</h3>')
            .replace(/^#### (.*?)$/gm, '<h4 class="ai-md-h4">$1</h4>')
            .replace(/^## (.*?)$/gm, '<h2 class="ai-md-h2">$1</h2>')
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/^\- (.*?)$/gm, '<li class="ai-md-li">$1</li>')
            .replace(/`(.*?)`/g, '<code class="ai-md-code">$1</code>')
            .replace(/\n/g, '<br />')
        return { __html: html }
    }

    return (
        <ErrorBoundary>
            <div className="ai-layout-container">
            {/* Top Navigation Tabs */}
            <div className="travel-tabs" style={{ marginBottom: '24px' }}>
                <button
                    className={`travel-tab-btn ${activeTab === 'health' ? 'active' : ''}`}
                    onClick={() => setActiveTab('health')}
                >
                    <FiHeart size={16} style={{ marginRight: '6px' }} /> Health Insights
                </button>
                <button
                    className={`travel-tab-btn ${activeTab === 'finance' ? 'active' : ''}`}
                    onClick={() => setActiveTab('finance')}
                >
                    <FiDollarSign size={16} style={{ marginRight: '6px' }} /> Financial Insights
                </button>
                <button
                    className={`travel-tab-btn ${activeTab === 'travel' ? 'active' : ''}`}
                    onClick={() => setActiveTab('travel')}
                >
                    <FiCompass size={16} style={{ marginRight: '6px' }} /> Travel Insights
                </button>
                <button
                    className={`travel-tab-btn ${activeTab === 'style' ? 'active' : ''}`}
                    onClick={() => setActiveTab('style')}
                >
                    <FiCamera size={16} style={{ marginRight: '6px' }} /> Style Insights
                </button>
            </div>

            {/* Split Panel */}
            <div className="travel-grid-workspace">
                
                {/* LEFT CONTEXT PANEL */}
                <div className="left-section">
                    
                    {/* Tab 1: Health Stats */}
                    {activeTab === 'health' && (
                        <Card>
                            <h3 style={{ color: '#0f172a', margin: '0 0 16px 0', fontWeight: '800' }}>Your Health Profile</h3>
                            {healthStats ? (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                    <div className="bmi-result-widget" style={{ margin: 0, backgroundColor: 'rgba(255,255,255,0.5)' }}>
                                        <p style={{ margin: 0, fontSize: '14px', color: '#64748b' }}>Latest Weight Record</p>
                                        {healthStats.records && healthStats.records.length > 0 ? (
                                            <div style={{ marginTop: '8px' }}>
                                                <span style={{ fontSize: '24px', fontWeight: '800', color: '#0f172a' }}>{healthStats.records[0].weight} kg</span>
                                                <span className="bmi-cat normal-weight">BMI {healthStats.records[0].bmi}</span>
                                            </div>
                                        ) : (
                                            <p style={{ margin: '8px 0 0 0', fontWeight: 600, color: '#475569' }}>No weight logged yet.</p>
                                        )}
                                    </div>
                                    <div className="weight-history-card" style={{ padding: '16px', backgroundColor: 'rgba(255,255,255,0.4)', borderColor: 'rgba(15,23,42,0.06)' }}>
                                        <h4 style={{ margin: '0 0 10px 0', fontSize: '14px' }}>Family Profiles</h4>
                                        {healthStats.family && healthStats.family.length > 0 ? (
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                                {healthStats.family.map(f => (
                                                    <div key={f._id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                                                        <span style={{ fontWeight: 600 }}>{f.name} ({f.relationship})</span>
                                                        <span style={{ color: '#ef4444' }}>{f.allergies ? `Allergic: ${f.allergies}` : 'No Allergies'}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>No family profiles configured.</p>
                                        )}
                                    </div>
                                </div>
                            ) : (
                                <p style={{ color: '#64748b' }}>Loading health profiles...</p>
                            )}
                        </Card>
                    )}

                    {/* Tab 2: Finance Stats */}
                    {activeTab === 'finance' && (
                        <Card>
                            <h3 style={{ color: '#0f172a', margin: '0 0 16px 0', fontWeight: '800' }}>Ledger Summary</h3>
                            {financeStats ? (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                    {financeStats.transactions && financeStats.transactions.length > 0 ? (
                                        (() => {
                                            const exp = financeStats.transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0)
                                            const inc = financeStats.transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0)
                                            return (
                                                <>
                                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                                        <div className="bmi-result-widget" style={{ margin: 0, backgroundColor: 'rgba(34, 197, 94, 0.08)', borderColor: 'rgba(34, 197, 94, 0.15)' }}>
                                                            <span style={{ fontSize: '11px', textTransform: 'uppercase', color: '#16a34a', fontWeight: '700' }}>Recent Income</span>
                                                            <h4 style={{ color: '#16a34a', margin: '4px 0 0 0', fontSize: '20px', fontWeight: '800' }}>${inc.toFixed(2)}</h4>
                                                        </div>
                                                        <div className="bmi-result-widget" style={{ margin: 0, backgroundColor: 'rgba(239, 68, 68, 0.08)', borderColor: 'rgba(239, 68, 68, 0.15)' }}>
                                                            <span style={{ fontSize: '11px', textTransform: 'uppercase', color: '#dc2626', fontWeight: '700' }}>Recent Expense</span>
                                                            <h4 style={{ color: '#dc2626', margin: '4px 0 0 0', fontSize: '20px', fontWeight: '800' }}>${exp.toFixed(2)}</h4>
                                                        </div>
                                                    </div>
                                                    <div className="weight-history-card" style={{ padding: '16px', backgroundColor: 'rgba(255,255,255,0.4)', borderColor: 'rgba(15,23,42,0.06)' }}>
                                                        <h4 style={{ margin: '0 0 10px 0', fontSize: '14px' }}>Ledger Feed</h4>
                                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '180px', overflowY: 'auto' }}>
                                                            {financeStats.transactions.slice(0, 5).map(t => (
                                                                <div key={t._id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', borderBottom: '1px solid rgba(0,0,0,0.04)', paddingBottom: '4px' }}>
                                                                    <span style={{ fontWeight: 600 }}>{t.category} ({formatDate(t.date)})</span>
                                                                    <span style={{ color: t.type === 'expense' ? '#dc2626' : '#16a34a', fontWeight: '700' }}>
                                                                        {t.type === 'expense' ? '-' : '+'}${t.amount}
                                                                    </span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </>
                                            )
                                        })()
                                    ) : (
                                        <p style={{ color: '#64748b' }}>No transactions recorded yet.</p>
                                    )}
                                </div>
                            ) : (
                                <p style={{ color: '#64748b' }}>Loading finance metrics...</p>
                            )}
                        </Card>
                    )}

                    {/* Tab 3: Travel Packing generator */}
                    {activeTab === 'travel' && (
                        <Card>
                            <h3 style={{ color: '#0f172a', margin: '0 0 16px 0', fontWeight: '800' }}>Travel Packing Assistant</h3>
                            <div className="auth-form" style={{ gap: '14px' }}>
                                <div className="form-group">
                                    <label style={{ color: '#475569', fontWeight: '600', fontSize: '13px' }}>Select Logged Trip</label>
                                    <select
                                        className="select-custom"
                                        style={{ width: '100%' }}
                                        value={selectedTripId}
                                        onChange={(e) => {
                                            setSelectedTripId(e.target.value)
                                            if (e.target.value) setCustomDestination('')
                                        }}
                                    >
                                        <option value="">-- Choose custom or select trip --</option>
                                        {trips.map(t => (
                                            <option key={t._id} value={t._id}>{t.destination} ({formatDate(t.startDate)})</option>
                                        ))}
                                    </select>
                                </div>

                                {!selectedTripId && (
                                    <Input
                                        id="custom-dest"
                                        label="Or Custom Destination"
                                        placeholder="e.g. London, UK"
                                        value={customDestination}
                                        onChange={(e) => setCustomDestination(e.target.value)}
                                    />
                                )}

                                <div className="form-row-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                                    <Input
                                        id="expected-weather"
                                        label="Weather Temp (°C)"
                                        type="number"
                                        value={expectedWeather}
                                        onChange={(e) => setExpectedWeather(e.target.value)}
                                    />
                                    <Input
                                        id="trip-duration-days"
                                        label="Duration (Days)"
                                        type="number"
                                        value={tripDuration}
                                        onChange={(e) => setTripDuration(e.target.value)}
                                    />
                                </div>

                                <Button type="button" onClick={handleGeneratePacking} disabled={isLoading}>
                                    Generate Color-Coordinated Packing List
                                </Button>
                            </div>

                            {/* Checklist Panel */}
                            {packingList.length > 0 && (
                                <div className="weight-history-card" style={{ marginTop: '20px', padding: '16px', backgroundColor: 'rgba(255,255,255,0.4)', borderColor: 'rgba(15,23,42,0.06)' }}>
                                    <h4 style={{ margin: '0 0 12px 0', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <FiCheckSquare size={16} /> Interactive Packing Checklist
                                    </h4>
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '240px', overflowY: 'auto' }}>
                                        {packingList.map(item => (
                                            <div 
                                                key={item.id} 
                                                style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px' }}
                                                onClick={() => togglePackingItem(item.id)}
                                            >
                                                {item.checked ? (
                                                    <FiCheckSquare size={16} style={{ color: '#4f46e5', flexShrink: 0 }} />
                                                ) : (
                                                    <FiSquare size={16} style={{ color: '#64748b', flexShrink: 0 }} />
                                                )}
                                                <span style={{ textDecoration: item.checked ? 'line-through' : 'none', color: item.checked ? '#94a3b8' : '#334155' }}>
                                                    {item.text}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </Card>
                    )}

                    {/* Tab 4: Style uploader */}
                    {activeTab === 'style' && (
                        <Card>
                            <h3 style={{ color: '#0f172a', margin: '0 0 16px 0', fontWeight: '800' }}>Style Color Analysis</h3>
                            
                            {!styleAnalysis ? (
                                <div className="auth-form">
                                    <p style={{ margin: 0, fontSize: '13px', color: '#475569' }}>
                                        Upload a clear selfie or portrait photo of your face under natural lighting to analyze your skin undertone and seasonal color palette.
                                    </p>
                                    <div className="file-uploader-box" style={{
                                        border: '2px dashed #cbd5e1',
                                        borderRadius: '16px',
                                        padding: '24px 16px',
                                        textAlign: 'center',
                                        cursor: 'pointer',
                                        backgroundColor: 'rgba(255,255,255,0.4)',
                                        transition: 'border-color 0.2s ease',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        alignItems: 'center',
                                        gap: '12px'
                                    }} onClick={() => document.getElementById('photo-upload-input').click()}>
                                        <input
                                            id="photo-upload-input"
                                            type="file"
                                            accept="image/*"
                                            style={{ display: 'none' }}
                                            onChange={handleFileChange}
                                        />
                                        {photoPreview ? (
                                            <img src={photoPreview} alt="Preview" style={{ width: '100px', height: '100px', borderRadius: '12px', objectFit: 'cover' }} />
                                        ) : (
                                            <FiCamera size={32} style={{ color: '#64748b' }} />
                                        )}
                                        <span style={{ fontSize: '13px', color: '#64748b', fontWeight: '600' }}>
                                            {selectedFile ? selectedFile.name : 'Select or drop portrait photo'}
                                        </span>
                                    </div>
                                    <Button onClick={handleUploadAnalysis} disabled={!selectedFile || isStyleLoading}>
                                        {isStyleLoading ? 'Analyzing Portrait...' : 'Perform Color Season Analysis'}
                                    </Button>
                                </div>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                    {styleAnalysis.isMock && (
                                        <div style={{ display: 'flex', gap: '8px', backgroundColor: 'rgba(249,115,22,0.08)', border: '1px solid rgba(249,115,22,0.2)', padding: '12px', borderRadius: '12px', color: '#ea580c', fontSize: '12px', fontWeight: '600' }}>
                                            <FiAlertTriangle size={16} style={{ flexShrink: 0 }} />
                                            <span>Demo Mode: Add `GEMINI_API_KEY` to your server/.env file to run a live Vision analysis.</span>
                                        </div>
                                    )}

                                    <div className="bmi-result-widget" style={{ margin: 0, backgroundColor: 'rgba(255,255,255,0.5)' }}>
                                        <span style={{ fontSize: '11px', textTransform: 'uppercase', color: '#64748b', fontWeight: '700' }}>Your Color Season</span>
                                        <h4 style={{ color: '#0f172a', margin: '4px 0 0 0', fontSize: '22px', fontWeight: '800' }}>{styleAnalysis.season}</h4>
                                        <span className="bmi-cat normal-weight" style={{ marginLeft: 0, marginTop: '6px' }}>Undertone: {styleAnalysis.undertone}</span>
                                    </div>

                                    <div className="weight-history-card" style={{ padding: '16px', backgroundColor: 'rgba(255,255,255,0.4)', borderColor: 'rgba(15,23,42,0.06)' }}>
                                        <h4 style={{ margin: '0 0 12px 0', fontSize: '14px' }}>Seasonal Palette</h4>
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: '6px' }}>
                                            {styleAnalysis.bestColors.map(color => (
                                                <div 
                                                    key={color} 
                                                    style={{ 
                                                        height: '36px', 
                                                        backgroundColor: getColorHex(color), 
                                                        borderRadius: '8px', 
                                                        border: '1px solid rgba(0,0,0,0.1)' 
                                                    }} 
                                                    title={color}
                                                />
                                            ))}
                                        </div>
                                        <p style={{ margin: '8px 0 0 0', fontSize: '11px', color: '#64748b', textAlign: 'center' }}>Hover swatches to see best colors</p>
                                    </div>

                                    <p style={{ fontSize: '13px', lineHeight: 1.6, color: '#334155', margin: 0 }}>
                                        {styleAnalysis.paletteDescription}
                                    </p>

                                    <Button variant="secondary" onClick={handleResetStyle}>Reset Analysis</Button>
                                </div>
                            )}
                        </Card>
                    )}
                </div>

                {/* RIGHT CHAT / RECOMMENDATIONS PANEL */}
                <div className="right-section">
                    
                    {/* General Chat Panel for Health, Finance, Travel */}
                    {activeTab !== 'style' ? (
                        <Card style={{ height: '540px', display: 'flex', flexDirection: 'column' }}>
                            <div className="ai-chat-header">
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <div className="ai-icon-bg">
                                        <FiCpu size={18} />
                                    </div>
                                    <div>
                                        <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 'bold' }}>
                                            {activeTab === 'health' ? 'Health Coach AI' : activeTab === 'finance' ? 'Budget Advisor AI' : 'Travel Guide AI'}
                                        </h3>
                                        <p style={{ margin: 0, fontSize: '11px', color: '#64748b' }}>Context-locked dialogue assistant</p>
                                    </div>
                                </div>
                                <button className="delete-icon-btn" onClick={handleClearChat} title="Clear Chat">
                                    <FiTrash2 size={16} />
                                </button>
                            </div>

                            <div className="ai-chat-body">
                                <div className="ai-messages-list">
                                    {(chatMessages[activeTab] || []).map((msg) => (
                                        <div key={msg.id} className={`ai-message-wrapper ${msg.sender}`}>
                                            <div className="ai-avatar">
                                                {msg.sender === 'assistant' ? <FiCpu size={12} /> : <FiUser size={12} />}
                                            </div>
                                            <div className="ai-message-bubble">
                                                <div 
                                                    className="ai-message-text"
                                                    dangerouslySetInnerHTML={renderMarkdown(msg.text)}
                                                />
                                                <span className="ai-message-time">
                                                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                    {isLoading && (
                                        <div className="ai-message-wrapper assistant loading">
                                            <div className="ai-avatar">
                                                <FiCpu size={12} />
                                            </div>
                                            <div className="ai-message-bubble">
                                                <div className="ai-typing-indicator">
                                                    <span></span>
                                                    <span></span>
                                                    <span></span>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                    <div ref={messagesEndRef} />
                                </div>
                            </div>

                            <form className="ai-chat-input-form" onSubmit={handleChatSubmit}>
                                <input
                                    type="text"
                                    placeholder={activeTab === 'health' ? "Ask about BMI or family wellness..." : activeTab === 'finance' ? "Ask about expense habits or budgets..." : "Ask travel packing details or plans..."}
                                    value={inputText}
                                    onChange={(e) => setInputText(e.target.value)}
                                    disabled={isLoading}
                                    className="select-custom"
                                    style={{ flex: 1, padding: '12px 16px', fontSize: '13px', borderRadius: '14px' }}
                                />
                                <button type="submit" disabled={isLoading || !inputText.trim()} className="ai-send-btn">
                                    <FiSend size={16} />
                                </button>
                            </form>
                        </Card>
                    ) : (
                        /* Recommendations output specifically for Style Tab */
                        <Card style={{ minHeight: '540px' }}>
                            <h3 style={{ color: '#0f172a', margin: '0 0 16px 0', fontWeight: '800' }}>Outfit Planner & Recommendations</h3>
                            
                            {!styleAnalysis ? (
                                <div className="chart-empty" style={{ padding: '80px 20px' }}>
                                    <FiAlertTriangle size={32} style={{ color: '#94a3b8', marginBottom: '12px' }} />
                                    <p>Please perform your <strong>Color Season Analysis</strong> first on the left panel to unlock personalized outfit coordinate recommendations.</p>
                                </div>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                                    <div className="auth-form" style={{ display: 'flex', flexDirection: 'row', gap: '12px', alignItems: 'flex-end' }}>
                                        <div className="form-group" style={{ flex: 1 }}>
                                            <label style={{ color: '#475569', fontWeight: '600', fontSize: '13px' }}>Occasion Style</label>
                                            <select
                                                className="select-custom"
                                                value={outfitOccasion}
                                                onChange={(e) => setOutfitOccasion(e.target.value)}
                                            >
                                                <option value="Interview">Professional Interview</option>
                                                <option value="Date Night">Romantic Date Night</option>
                                                <option value="Casual Weekend">Casual Weekend Hangout</option>
                                                <option value="Wedding / Gala">Formal Wedding / Gala</option>
                                            </select>
                                        </div>
                                        <Button type="button" onClick={handleGetOutfit} disabled={isOutfitLoading} style={{ padding: '14px 20px' }}>
                                            Get Suggestions
                                        </Button>
                                    </div>

                                    {isOutfitLoading && (
                                        <div className="ai-message-wrapper assistant loading" style={{ margin: '40px auto' }}>
                                            <div className="ai-typing-indicator">
                                                <span></span>
                                                <span></span>
                                                <span></span>
                                            </div>
                                        </div>
                                    )}

                                    {outfitRecommendation && !isOutfitLoading && (
                                        <div 
                                            className="weight-history-card" 
                                            style={{ 
                                                padding: '20px', 
                                                backgroundColor: 'rgba(99, 102, 241, 0.04)', 
                                                borderColor: 'rgba(99, 102, 241, 0.15)',
                                                lineHeight: 1.6,
                                                fontSize: '14px',
                                                color: '#1e293b'
                                            }}
                                            dangerouslySetInnerHTML={renderMarkdown(outfitRecommendation)}
                                        />
                                    )}

                                    {!outfitRecommendation && !isOutfitLoading && (
                                        <div className="chart-empty" style={{ padding: '60px 20px' }}>
                                            <p>Select an occasion above and click <strong>Get Suggestions</strong> to view customized clothing, footwear, and accessory recommendations in your color season.</p>
                                        </div>
                                    )}
                                </div>
                            )}
                        </Card>
                    )}
                </div>
            </div>
        </div>
        </ErrorBoundary>
    )
}
