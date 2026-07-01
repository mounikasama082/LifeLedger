import { useState, useEffect } from 'react'
import { Link, Route, Routes, useNavigate, Navigate } from 'react-router-dom'
import axios from 'axios'
import './App.css'
import Button from './components/Button'

import Card from './components/Card'
import Input from './components/Input'
import Modal from './components/Modal'
import HealthModule from './components/HealthModule' // Import the health module
import NutritionModule from './components/NutritionModule'
import FinanceModule from './components/FinanceModule'
import CalendarModule from './components/CalendarModule'
import TravelModule from './components/TravelModule'
import ConverterModule from './components/ConverterModule'
import DocumentsModule from './components/DocumentsModule'
import AIAssistant from './components/AIAssistant'
import NotificationBell from './components/NotificationBell'
import DashboardOverview from './components/DashboardOverview'
import CommandPalette from './components/CommandPalette'

import {
  FiSidebar,
  FiGrid,
  FiHeart,
  FiActivity,
  FiDollarSign,
  FiCompass,
  FiCalendar,
  FiFileText,
  FiLogOut,
  FiRefreshCw,
  FiBell,
  FiSearch,
  FiCpu
} from 'react-icons/fi'

// Configure Axios backend default URL
const API_URL = 'http://localhost:5000/api'

function Navbar({ user, onLogout, token }) {
  return (
    <nav>
      <Link to="/"> LifeLedger </Link>
      {user ? (
        <>
          <Link to="/dashboard">Dashboard</Link>
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <NotificationBell token={token} />
            <span style={{ color: '#a1a1aa' }}>
              Hello, {user.name}
            </span>
            <button className="collapse-btn" onClick={onLogout} title="Logout">
              <FiLogOut size={16} />
            </button>
          </div>
        </>
      ) : (
        <>
          <Link to="/login"> Login </Link>
          <Link to="/register">Register</Link>
        </>
      )}
    </nav>
  )
}


function PublicPage({ children }) {
  return <main className="public-page">{children}</main>
}

function LandingPage() {
  return (
    <PublicPage>
      <section className="hero-section">
        <div className="hero-glow"></div>
        <p className="hero-label">AI-Powered Personal Life Management</p>
        <h1>Manage Your Entire Life In One Dashboard</h1>
        <p className="hero-subheadline">
          Health • Finance • Travel • Calendar • Documents • AI
        </p>
        <p className="hero-text">
          LifeLedger helps you organize health, finances, travel, documents,
          important dates, and reminders in one modern workspace.
        </p>
        <div className="hero-actions">
          <Link to="/register" className="primary-button">
            Get Started
          </Link>
          <Link to="/login" className="secondary-button">
            Live Demo
          </Link>
        </div>

        {/* Floating Dashboard Preview */}
        <div className="dashboard-preview-container">
          <div className="dashboard-preview-header">
            <span className="preview-dot red"></span>
            <span className="preview-dot yellow"></span>
            <span className="preview-dot green"></span>
            <span className="preview-title">LifeLedger Workspace Preview</span>
          </div>
          <div className="dashboard-preview-grid">
            <div className="preview-card">
              <h4>Health Index</h4>
              <div className="preview-bar-group">
                <div className="preview-bar-label">Wellness Score</div>
                <div className="preview-bar"><span style={{ width: '85%' }}></span></div>
              </div>
            </div>
            <div className="preview-card">
              <h4>Total Savings</h4>
              <p className="preview-val">$12,450.00</p>
            </div>
            <div className="preview-card">
              <h4>Travel Summary</h4>
              <p className="preview-val">Tokyo, JP (7 days)</p>
            </div>
            <div className="preview-card">
              <h4>Next Event</h4>
              <p className="preview-val">Annual Review - 10 AM</p>
            </div>
          </div>
        </div>
      </section>
    </PublicPage>
  )
}

function LoginPage({ onLoginSuccess }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const res = await axios.post(`${API_URL}/auth/login`, { email, password })
      if (res.data.success) {
        onLoginSuccess(res.data.user, res.data.token)
        navigate('/dashboard')
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed')
    }
  }

  return (
    <PublicPage>
      <section className="auth-card">
        <p className="auth-label">Welcome back</p>
        <h1>Sign In</h1>
        <p className="auth-text">
          Access your personal dashboard and continue managing your life.
        </p>

        {error && <p style={{ color: '#ef4444', marginBottom: '12px' }}>{error}</p>}

        <form className="auth-form" onSubmit={handleSubmit}>
          <Input
            id="login-email"
            label="Email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Input
            id="login-password"
            label="Password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Button type="submit">Sign In</Button>
        </form>
        <div style={{ marginTop: '20px', textAlign: 'center', fontSize: '14px', color: '#a1a1aa' }}>
          Don't have an account? <Link to="/register" style={{ color: '#6366f1', textDecoration: 'none', fontWeight: 'bold' }}>Create Account</Link>
        </div>
      </section>
    </PublicPage>
  )
}

function RegisterPage({ onRegisterSuccess }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const res = await axios.post(`${API_URL}/auth/register`, { name, email, password })
      if (res.data.success) {
        onRegisterSuccess(res.data.user, res.data.token)
        navigate('/dashboard')
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed')
    }
  }

  return (
    <PublicPage>
      <section className="auth-card">
        <p className="auth-label">Create account</p>
        <h1>Start using LifeLedger</h1>
        <p className="auth-text">
          Create your workspace and begin organizing your health, finances,
          travel, documents, and reminders.
        </p>

        {error && <p style={{ color: '#ef4444', marginBottom: '12px' }}>{error}</p>}

        <form className="auth-form" onSubmit={handleSubmit}>
          <Input
            id="register-name"
            label="Full Name"
            placeholder="Enter your full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Input
            id="register-email"
            label="Email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Input
            id="register-password"
            label="Password"
            type="password"
            placeholder="Create a password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Button type="submit">Create Account</Button>
        </form>
        <div style={{ marginTop: '20px', textAlign: 'center', fontSize: '14px', color: '#a1a1aa' }}>
          Already have an account? <Link to="/login" style={{ color: '#6366f1', textDecoration: 'none', fontWeight: 'bold' }}>Sign In</Link>
        </div>
      </section>
    </PublicPage>
  )
}

function DashboardPage({ token, onLogout }) {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [activeTab, setActiveTab] = useState('dashboard') // SPA Tab Controller
  const [showSearch, setShowSearch] = useState(false)
  // Keyboard Shortcut Listener for Ctrl+K
  useEffect(() => {
    const handleGlobalKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault()
        setShowSearch(prev => !prev)
      }
    }
    window.addEventListener('keydown', handleGlobalKeyDown)
    return () => window.removeEventListener('keydown', handleGlobalKeyDown)
  }, [])

  return (
    <div className={`dashboard-layout ${isCollapsed ? 'collapsed' : ''}`}>
      <aside className="dashboard-sidebar">
        <div className="sidebar-header">
          {!isCollapsed && <h2>LifeLedger</h2>}
          <button
            className="collapse-btn"
            onClick={() => setIsCollapsed(!isCollapsed)}
            title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <FiSidebar size={20} />
          </button>
        </div>

        <nav className="sidebar-nav">
          <a
            href="#dashboard"
            className={activeTab === 'dashboard' ? 'active' : ''}
            onClick={(e) => { e.preventDefault(); setActiveTab('dashboard'); }}
          >
            <FiGrid size={18} />
            {!isCollapsed && <span>Dashboard</span>}
          </a>
          <a
            href="#health"
            className={activeTab === 'health' ? 'active' : ''}
            onClick={(e) => { e.preventDefault(); setActiveTab('health'); }}
          >
            <FiHeart size={18} />
            {!isCollapsed && <span>Health</span>}
          </a>
          <a
            href="#nutrition"
            className={activeTab === 'nutrition' ? 'active' : ''}
            onClick={(e) => { e.preventDefault(); setActiveTab('nutrition'); }}
          >
            <FiActivity size={18} />
            {!isCollapsed && <span>Nutrition</span>}
          </a>
          <a
            href="#finance"
            className={activeTab === 'finance' ? 'active' : ''}
            onClick={(e) => { e.preventDefault(); setActiveTab('finance'); }}
          >
            <FiDollarSign size={18} />
            {!isCollapsed && <span>Finance</span>}
          </a>
          <a
            href="#travel"
            className={activeTab === 'travel' ? 'active' : ''}
            onClick={(e) => { e.preventDefault(); setActiveTab('travel'); }}
          >
            <FiCompass size={18} />
            {!isCollapsed && <span>Travel</span>}
          </a>
          <a
            href="#calendar"
            className={activeTab === 'calendar' ? 'active' : ''}
            onClick={(e) => { e.preventDefault(); setActiveTab('calendar'); }}
          >
            <FiCalendar size={18} />
            {!isCollapsed && <span>Calendar</span>}
          </a>
          <a
            href="#documents"
            className={activeTab === 'documents' ? 'active' : ''}
            onClick={(e) => { e.preventDefault(); setActiveTab('documents'); }}
          >
            <FiFileText size={18} />
            {!isCollapsed && <span>Documents</span>}
          </a>
          <a
            href="#converter"
            className={activeTab === 'converter' ? 'active' : ''}
            onClick={(e) => { e.preventDefault(); setActiveTab('converter'); }}
          >
            <FiRefreshCw size={18} />
            {!isCollapsed && <span>Converter Hub</span>}
          </a>
          <a
            href="#ai"
            className={activeTab === 'ai' ? 'active' : ''}
            onClick={(e) => { e.preventDefault(); setActiveTab('ai'); }}
          >
            <FiCpu size={18} />
            {!isCollapsed && <span>AI Assistant</span>}
          </a>
          <a href="#logout" onClick={(e) => { e.preventDefault(); onLogout(); }}>
            <FiLogOut size={18} />
            {!isCollapsed && <span>Logout</span>}
          </a>

        </nav>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <div>
            <h1>{activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}</h1>
            <p>Welcome back to your LifeLedger workspace.</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <button
              onClick={() => setShowSearch(true)}
              className="topbar-search-trigger"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                backgroundColor: '#18181b',
                border: '1px solid #27272a',
                color: '#71717a',
                padding: '8px 16px',
                borderRadius: '12px',
                cursor: 'pointer',
                fontFamily: 'inherit',
                fontSize: '14px'
              }}
            >
              <FiSearch size={16} />
              <span>Search workspace...</span>
              <kbd style={{
                backgroundColor: '#27272a',
                color: '#a1a1aa',
                padding: '2px 6px',
                borderRadius: '4px',
                fontSize: '11px',
                fontWeight: 'bold',
                marginLeft: '8px'
              }}>Ctrl K</kbd>
            </button>
            {activeTab === 'dashboard' && <Button>Add Record</Button>}
          </div>
        </header>


        {activeTab === 'dashboard' ? (
          <DashboardOverview token={token} setActiveTab={setActiveTab} />
        ) : activeTab === 'health' ? (
          <div style={{ padding: '32px' }}>
            <HealthModule token={token} />
          </div>
        ) : activeTab === 'nutrition' ? ( // <-- ADD THIS VIEW ROUTE
          <div style={{ padding: '32px' }}>
            <NutritionModule token={token} />
          </div>
        ) : activeTab === 'finance' ? ( // <-- ADD THIS VIEW ROUTE
          <div style={{ padding: '32px' }}>
            <FinanceModule token={token} />
          </div>
        ) : activeTab === 'calendar' ? (
          <div style={{ padding: '32px' }}>
            <CalendarModule token={token} />
          </div>
        ) : activeTab === 'travel' ? (
          <div style={{ padding: '32px' }}>
            <TravelModule token={token} />
          </div>
        ) : activeTab === 'converter' ? (
          <div style={{ padding: '32px' }}>
            <ConverterModule />
          </div>
        ) : activeTab === 'documents' ? (
          <div style={{ padding: '32px' }}>
            <DocumentsModule token={token} />
          </div>
        ) : activeTab === 'ai' ? (
          <div style={{ padding: '32px' }}>
            <AIAssistant token={token} />
          </div>
        ) : (
          <div style={{ padding: '32px', color: '#71717a' }}>
            {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Module is coming soon!
          </div>
        )}
      </main>
      {showSearch && (
        <CommandPalette
          token={token}
          onSelectResult={(result) => {
            setActiveTab(result.tab)
            setShowSearch(false)
          }}
          onClose={() => setShowSearch(false)}
        />
      )}
    </div> // closing tag of dashboard-layout
  )
}


function App() {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(localStorage.getItem('token'))
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchUser = async () => {
      if (token) {
        try {
          const res = await axios.get(`${API_URL}/auth/me`, {
            headers: { Authorization: `Bearer ${token}` }
          })
          if (res.data.success) {
            setUser(res.data.user)
          } else {
            handleLogout()
          }
        } catch (err) {
          console.error('Error auto-logging user', err)
          handleLogout()
        }
      }
      setLoading(false)
    }
    fetchUser()
  }, [token])

  const handleLoginSuccess = (userData, userToken) => {
    setUser(userData)
    setToken(userToken)
    localStorage.setItem('token', userToken)
  }

  const handleLogout = () => {
    setUser(null)
    setToken(null)
    localStorage.removeItem('token')
  }

  if (loading) {
    return (
      <div style={{ color: 'white', display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        Loading Workspace...
      </div>
    )
  }

  return (
    <>
      <div className="app-gradient-bg">
        <div className="blob blob-1"></div>
        <div className="blob blob-2"></div>
        <div className="blob blob-3"></div>
      </div>
      <Navbar user={user} onLogout={handleLogout} token={token} />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route
          path="/login"
          element={user ? <Navigate to="/dashboard" /> : <LoginPage onLoginSuccess={handleLoginSuccess} />}
        />
        <Route
          path="/register"
          element={user ? <Navigate to="/dashboard" /> : <RegisterPage onRegisterSuccess={handleLoginSuccess} />}
        />
        <Route
          path="/dashboard"
          element={user ? <DashboardPage token={token} onLogout={handleLogout} /> : <Navigate to="/login" />}
        />
      </Routes>
    </>
  )
}

export default App
