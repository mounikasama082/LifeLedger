import { useState, useEffect } from 'react'
import axios from 'axios'
import Button from './Button'
import Card from './Card'
import Input from './Input'
import { FiTrash2, FiPlus, FiHeart, FiUser } from 'react-icons/fi'

const API_URL = 'http://localhost:5000/api/health'

export default function HealthModule({ token }) {
    const [subTab, setSubTab] = useState('tracker') // 'tracker' or 'family'

    // Weight Tracker States
    const [weightLogs, setWeightLogs] = useState([])
    const [height, setHeight] = useState('')
    const [weight, setWeight] = useState('')
    const [logDate, setLogDate] = useState('')
    const [weightError, setWeightError] = useState('')

    // BMI Calculator States
    const [calcHeight, setCalcHeight] = useState('')
    const [calcWeight, setCalcWeight] = useState('')
    const [bmiResult, setBmiResult] = useState(null)
    const [bmiCategory, setBmiCategory] = useState('')

    // Family Member States
    const [familyMembers, setFamilyMembers] = useState([])
    const [memberName, setMemberName] = useState('')
    const [memberRelationship, setMemberRelationship] = useState('')
    const [memberBloodGroup, setMemberBloodGroup] = useState('Unknown')
    const [memberAllergies, setMemberAllergies] = useState('')
    const [memberConditions, setMemberConditions] = useState('')
    const [familyError, setFamilyError] = useState('')

    // Configure Axios token headers
    const config = {
        headers: { Authorization: `Bearer ${token}` }
    }

    // Load user records upon mount
    useEffect(() => {
        fetchWeightLogs()
        fetchFamilyMembers()
    }, [])

    const fetchWeightLogs = async () => {
        try {
            const res = await axios.get(`${API_URL}/weight`, config)
            if (res.data.success) {
                setWeightLogs(res.data.records)
            }
        } catch (err) {
            console.error('Error fetching weight logs:', err)
        }
    }

    const fetchFamilyMembers = async () => {
        try {
            const res = await axios.get(`${API_URL}/family`, config)
            if (res.data.success) {
                setFamilyMembers(res.data.members)
            }
        } catch (err) {
            console.error('Error fetching family members:', err)
        }
    }

    // BMI calculation logic
    const handleCalculateBmi = (e) => {
        e.preventDefault()
        if (!calcHeight || !calcWeight) return

        const heightM = calcHeight / 100
        const bmiVal = Number((calcWeight / (heightM * heightM)).toFixed(1))
        setBmiResult(bmiVal)

        if (bmiVal < 18.5) setBmiCategory('Underweight')
        else if (bmiVal < 25) setBmiCategory('Normal weight')
        else if (bmiVal < 30) setBmiCategory('Overweight')
        else setBmiCategory('Obese')
    }

    // Log weight and auto-calc BMI
    const handleAddWeight = async (e) => {
        e.preventDefault()
        setWeightError('')
        if (!weight || !height) {
            setWeightError('Weight and height are required')
            return
        }

        try {
            const res = await axios.post(`${API_URL}/weight`, {
                weight: Number(weight),
                height: Number(height),
                date: logDate || undefined
            }, config)

            if (res.data.success) {
                setWeightLogs([...weightLogs, res.data.record])
                setWeight('')
                setLogDate('')
            }
        } catch (err) {
            setWeightError(err.response?.data?.message || 'Error saving log')
        }
    }

    const handleDeleteWeight = async (id) => {
        try {
            const res = await axios.delete(`${API_URL}/weight/${id}`, config)
            if (res.data.success) {
                setWeightLogs(weightLogs.filter(log => log._id !== id))
            }
        } catch (err) {
            console.error('Error deleting log:', err)
        }
    }

    // Family members CRUD
    const handleAddFamilyMember = async (e) => {
        e.preventDefault()
        setFamilyError('')
        if (!memberName || !memberRelationship) {
            setFamilyError('Name and relationship are required')
            return
        }

        try {
            const res = await axios.post(`${API_URL}/family`, {
                name: memberName,
                relationship: memberRelationship,
                bloodGroup: memberBloodGroup,
                allergies: memberAllergies,
                conditions: memberConditions
            }, config)

            if (res.data.success) {
                setFamilyMembers([...familyMembers, res.data.member])
                setMemberName('')
                setMemberRelationship('')
                setMemberBloodGroup('Unknown')
                setMemberAllergies('')
                setMemberConditions('')
            }
        } catch (err) {
            setFamilyError(err.response?.data?.message || 'Error saving member')
        }
    }

    const handleDeleteFamilyMember = async (id) => {
        try {
            const res = await axios.delete(`${API_URL}/family/${id}`, config)
            if (res.data.success) {
                setFamilyMembers(familyMembers.filter(m => m._id !== id))
            }
        } catch (err) {
            console.error('Error deleting family member:', err)
        }
    }

    return (
        <div className="health-module-container">
            {/* Sub Tabs */}
            <div className="health-tabs">
                <button
                    className={`health-tab-btn ${subTab === 'tracker' ? 'active' : ''}`}
                    onClick={() => setSubTab('tracker')}
                >
                    <FiHeart style={{ marginRight: '6px' }} /> Weight Tracker & BMI
                </button>
                <button
                    className={`health-tab-btn ${subTab === 'family' ? 'active' : ''}`}
                    onClick={() => setSubTab('family')}
                >
                    <FiUser style={{ marginRight: '6px' }} /> Family Health Records
                </button>
            </div>

            {subTab === 'tracker' ? (
                <div className="health-grid">
                    {/* Weight Tracker Section */}
                    <div className="left-section">
                        <Card>
                            <h2 style={{ color: 'white', marginBottom: '16px' }}>Log Your Weight</h2>
                            {weightError && <p style={{ color: '#ef4444' }}>{weightError}</p>}
                            <form className="auth-form" onSubmit={handleAddWeight}>
                                <Input
                                    id="weight-height"
                                    label="Height (cm)"
                                    type="number"
                                    placeholder="e.g., 175"
                                    value={height}
                                    onChange={(e) => setHeight(e.target.value)}
                                />
                                <Input
                                    id="weight-val"
                                    label="Weight (kg)"
                                    type="number"
                                    step="0.1"
                                    placeholder="e.g., 70"
                                    value={weight}
                                    onChange={(e) => setWeight(e.target.value)}
                                />
                                <Input
                                    id="weight-date"
                                    label="Date (Optional)"
                                    type="date"
                                    value={logDate}
                                    onChange={(e) => setLogDate(e.target.value)}
                                />
                                <Button type="submit">Log Weight</Button>
                            </form>
                        </Card>

                        {/* Custom SVG Trend Chart */}
                        <Card style={{ marginTop: '20px' }}>
                            <h3 style={{ color: 'white', marginBottom: '12px' }}>Weight Trend</h3>
                            <WeightChart records={weightLogs} />
                        </Card>

                        {/* Weight Log History Cards */}
                        <div className="weight-history-card">
                            <h3 style={{ color: 'white', marginBottom: '12px' }}>Weight History Logs</h3>
                            {weightLogs.length === 0 ? (
                                <p style={{ color: '#71717a' }}>No logs yet. Add one above.</p>
                            ) : (
                                <div className="health-profile-cards-grid">
                                    {/* Reverse logs to show newest first */}
                                    {[...weightLogs].reverse().map((log) => (
                                        <div key={log._id} className="health-log-profile-card">
                                            <div className="health-card-details">
                                                <h4 style={{ margin: 0, fontSize: '18px', fontWeight: 'bold' }}>{log.weight} kg</h4>
                                                <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#a1a1aa' }}>
                                                    {new Date(log.date).toLocaleDateString()}
                                                </p>
                                                <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#fafafa' }}>
                                                    Height: {log.height} cm • BMI: <strong style={{ color: '#6366f1' }}>{log.bmi}</strong>
                                                </p>
                                            </div>
                                            <button className="delete-icon-btn" onClick={() => handleDeleteWeight(log._id)} title="Delete log">
                                                <FiTrash2 size={16} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* BMI Calculator Side Widget */}
                    <div className="right-section">
                        <Card>
                            <h2 style={{ color: 'white', marginBottom: '16px' }}>Quick BMI Calculator</h2>
                            <form className="auth-form" onSubmit={handleCalculateBmi}>
                                <Input
                                    id="bmi-height"
                                    label="Height (cm)"
                                    type="number"
                                    placeholder="e.g., 170"
                                    value={calcHeight}
                                    onChange={(e) => setCalcHeight(e.target.value)}
                                />
                                <Input
                                    id="bmi-weight"
                                    label="Weight (kg)"
                                    type="number"
                                    placeholder="e.g., 65"
                                    value={calcWeight}
                                    onChange={(e) => setCalcWeight(e.target.value)}
                                />
                                <Button type="submit">Calculate</Button>
                            </form>

                            {bmiResult !== null && (
                                <div className="bmi-result-widget">
                                    <p>Your BMI is: <strong>{bmiResult}</strong></p>
                                    <p>Category: <strong className={`bmi-cat ${bmiCategory.toLowerCase().replace(' ', '-')}`}>{bmiCategory}</strong></p>
                                </div>
                            )}
                        </Card>
                    </div>
                </div>
            ) : (
                /* Family Health Records Tab */
                <div className="health-grid">
                    {/* Family Member Log Form */}
                    <div className="left-section">
                        <Card>
                            <h2 style={{ color: 'white', marginBottom: '16px' }}>Add Family Member Profile</h2>
                            {familyError && <p style={{ color: '#ef4444' }}>{familyError}</p>}
                            <form className="auth-form" onSubmit={handleAddFamilyMember}>
                                <Input
                                    id="member-name"
                                    label="Full Name"
                                    placeholder="e.g., Jane Doe"
                                    value={memberName}
                                    onChange={(e) => setMemberName(e.target.value)}
                                />
                                <Input
                                    id="member-rel"
                                    label="Relationship"
                                    placeholder="e.g., Spouse, Child, Parent"
                                    value={memberRelationship}
                                    onChange={(e) => setMemberRelationship(e.target.value)}
                                />
                                <div className="form-group">
                                    <label htmlFor="member-blood">Blood Group</label>
                                    <select
                                        id="member-blood"
                                        className="select-custom"
                                        value={memberBloodGroup}
                                        onChange={(e) => setMemberBloodGroup(e.target.value)}
                                    >
                                        {['Unknown', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(group => (
                                            <option key={group} value={group}>{group}</option>
                                        ))}
                                    </select>
                                </div>
                                <Input
                                    id="member-allergies"
                                    label="Allergies (Optional)"
                                    placeholder="e.g., Peanuts, Penicillin"
                                    value={memberAllergies}
                                    onChange={(e) => setMemberAllergies(e.target.value)}
                                />
                                <Input
                                    id="member-cond"
                                    label="Medical Conditions (Optional)"
                                    placeholder="e.g., Asthma, High Blood Pressure"
                                    value={memberConditions}
                                    onChange={(e) => setMemberConditions(e.target.value)}
                                />
                                <Button type="submit">Add Profile</Button>
                            </form>
                        </Card>
                    </div>

                    {/* Family Member List Displays */}
                    <div className="right-section flex-col">
                        <h3 style={{ color: 'white', marginBottom: '12px' }}>Family Profiles</h3>
                        {familyMembers.length === 0 ? (
                            <p style={{ color: '#71717a' }}>No family records registered yet.</p>
                        ) : (
                            <div className="family-members-grid">
                                {familyMembers.map((member) => (
                                    <Card key={member._id} style={{ marginBottom: '16px', position: 'relative' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <h4 style={{ color: 'white', margin: 0, fontSize: '18px' }}>{member.name}</h4>
                                            <button className="delete-icon-btn" onClick={() => handleDeleteFamilyMember(member._id)}>
                                                <FiTrash2 size={16} />
                                            </button>
                                        </div>
                                        <p style={{ color: '#818cf8', fontSize: '14px', fontWeight: 'bold' }}>{member.relationship}</p>
                                        <hr style={{ borderColor: '#27272a', margin: '8px 0' }} />
                                        <p style={{ fontSize: '14px' }}>Blood Group: <strong>{member.bloodGroup}</strong></p>
                                        <p style={{ fontSize: '14px' }}>Allergies: <span style={{ color: member.allergies ? '#f87171' : '#a1a1aa' }}>{member.allergies || 'None'}</span></p>
                                        <p style={{ fontSize: '14px' }}>Conditions: <span style={{ color: member.conditions ? '#fbbf24' : '#a1a1aa' }}>{member.conditions || 'None'}</span></p>
                                    </Card>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}

// Custom Premium SVG Line Chart Component
function WeightChart({ records }) {
    if (records.length < 2) {
        return <p className="chart-empty">Add at least 2 weight logs to see your trend chart.</p>
    }

    const padding = 40
    const chartWidth = 500
    const chartHeight = 220

    const weights = records.map(r => r.weight)
    const minW = Math.min(...weights) - 3
    const maxW = Math.max(...weights) + 3
    const wRange = maxW - minW

    // Compute coordinate points
    const points = records.map((r, i) => {
        const x = padding + (i / (records.length - 1)) * (chartWidth - padding * 2)
        const y = chartHeight - padding - ((r.weight - minW) / wRange) * (chartHeight - padding * 2)
        return `${x},${y}`
    }).join(' ')

    return (
        <div className="chart-container">
            <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="weight-svg">
                {/* Chart bounds */}
                <line x1={padding} y1={chartHeight - padding} x2={chartWidth - padding} y2={chartHeight - padding} stroke="#3f3f46" strokeWidth={1} />
                <line x1={padding} y1={padding} x2={padding} y2={chartHeight - padding} stroke="#3f3f46" strokeWidth={1} />

                {/* Trend Polyline */}
                <polyline
                    fill="none"
                    stroke="#818cf8"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={points}
                />

                {/* Points and Labels */}
                {records.map((r, i) => {
                    const x = padding + (i / (records.length - 1)) * (chartWidth - padding * 2)
                    const y = chartHeight - padding - ((r.weight - minW) / wRange) * (chartHeight - padding * 2)
                    return (
                        <g key={r._id}>
                            <circle
                                cx={x}
                                cy={y}
                                r="5"
                                fill="#6366f1"
                                stroke="#18181b"
                                strokeWidth="2"
                            />
                            <text x={x} y={y - 12} fill="white" fontSize="10" fontWeight="bold" textAnchor="middle">
                                {r.weight}kg
                            </text>
                            <text x={x} y={chartHeight - 15} fill="#71717a" fontSize="8" textAnchor="middle">
                                {new Date(r.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                            </text>
                        </g>
                    )
                })}
            </svg>
        </div>
    )
}
