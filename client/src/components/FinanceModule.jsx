import { useState, useEffect } from 'react'
import axios from 'axios'
import Button from './Button'
import Card from './Card'
import Input from './Input'
import { FiTrash2, FiPlus, FiDollarSign, FiPieChart, FiTrendingUp } from 'react-icons/fi'

const API_URL = 'http://localhost:5000/api/finance'

export default function FinanceModule({ token }) {
    const [transactions, setTransactions] = useState([])
    const [summary, setSummary] = useState({
        totals: { income: 0, expense: 0, savings: 0, investment: 0 },
        categoryBreakdown: [],
        monthlyFlow: []
    })

    // Form States
    const [type, setType] = useState('expense')
    const [category, setCategory] = useState('Food')
    const [customCategory, setCustomCategory] = useState('')
    const [amount, setAmount] = useState('')
    const [description, setDescription] = useState('')
    const [date, setDate] = useState('')
    const [error, setError] = useState('')

    // Recommended Category Lists
    const categoriesList = {
        income: ['Salary', 'Freelance', 'Investments', 'Gifts', 'Other'],
        expense: ['Food', 'Rent/Mortgage', 'Utilities', 'Entertainment', 'Transport', 'Shopping', 'Medical', 'Other'],
        savings: ['Emergency Fund', 'Travel Fund', 'Savings Goal', 'Other'],
        investment: ['Stocks', 'Crypto', 'Mutual Funds', 'Gold', 'Real Estate', 'Other']
    }

    const config = {
        headers: { Authorization: `Bearer ${token}` }
    }

    // Load finance summary and logs upon mount
    useEffect(() => {
        fetchFinanceData()
    }, [])

    const fetchFinanceData = async () => {
        try {
            const summaryRes = await axios.get(`${API_URL}/summary`, config)
            const logsRes = await axios.get(`${API_URL}/transactions`, config)

            if (summaryRes.data.success && logsRes.data.success) {
                setSummary(summaryRes.data)
                setTransactions(logsRes.data.transactions)
            }
        } catch (err) {
            console.error('Error fetching financial records:', err)
        }
    }

    const handleAddTransaction = async (e) => {
        e.preventDefault()
        setError('')

        const finalCategory = category === 'Other' && customCategory ? customCategory : category

        if (!type || !finalCategory || !amount) {
            setError('Type, Category and Amount are required')
            return
        }

        try {
            const res = await axios.post(`${API_URL}/transactions`, {
                type,
                category: finalCategory,
                amount: Number(amount),
                description,
                date: date || undefined
            }, config)

            if (res.data.success) {
                setAmount('')
                setDescription('')
                setDate('')
                setCustomCategory('')
                fetchFinanceData() // Reload summary aggregates and ledger
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Error logging transaction')
        }
    }

    const handleDeleteTransaction = async (id) => {
        try {
            const res = await axios.delete(`${API_URL}/transactions/${id}`, config)
            if (res.data.success) {
                fetchFinanceData() // Refresh chart calculations
            }
        } catch (err) {
            console.error('Error deleting transaction:', err)
        }
    }

    const netBalance = summary.totals.income - summary.totals.expense - summary.totals.savings - summary.totals.investment

    return (
        <div className="finance-module-container">
            {/* KPI Cards Grid */}
            <div className="finance-kpis-grid">
                <Card className="kpi-card income">
                    <p className="kpi-label">Total Income</p>
                    <h3>${summary.totals.income.toLocaleString()}</h3>
                </Card>
                <Card className="kpi-card expense">
                    <p className="kpi-label">Total Expenses</p>
                    <h3>${summary.totals.expense.toLocaleString()}</h3>
                </Card>
                <Card className="kpi-card balance">
                    <p className="kpi-label">Net Cash Flow</p>
                    <h3 style={{ color: netBalance >= 0 ? '#4ade80' : '#f87171' }}>
                        {netBalance >= 0 ? '+' : '-'}${Math.abs(netBalance).toLocaleString()}
                    </h3>
                </Card>
                <Card className="kpi-card investment">
                    <p className="kpi-label">Investments & Savings</p>
                    <h3>${(summary.totals.investment + summary.totals.savings).toLocaleString()}</h3>
                </Card>
            </div>

            {/* Analytics Charts Grid */}
            <div className="finance-charts-grid">
                {/* Income vs Expenses Bar Chart */}
                <Card>
                    <div className="chart-header">
                        <FiTrendingUp style={{ marginRight: '8px', color: '#818cf8' }} />
                        <h3 style={{ color: 'white', margin: 0 }}>Monthly Cashflow (Income vs Expenses)</h3>
                    </div>
                    <MonthlyBarChart flowData={summary.monthlyFlow} />
                </Card>

                {/* Expense Category Distribution Pie Donut Chart */}
                <Card>
                    <div className="chart-header">
                        <FiPieChart style={{ marginRight: '8px', color: '#818cf8' }} />
                        <h3 style={{ color: 'white', margin: 0 }}>Expense Breakdown</h3>
                    </div>
                    <ExpenseDonutChart data={summary.categoryBreakdown} />
                </Card>
            </div>

            {/* Ledger Grid Layout */}
            <div className="finance-grid-workspace">
                {/* Log Form Column */}
                <div className="left-column">
                    <Card>
                        <h2 style={{ color: 'white', marginBottom: '16px' }}>Add Transaction</h2>
                        {error && <p style={{ color: '#ef4444', marginBottom: '12px' }}>{error}</p>}
                        <form className="auth-form" onSubmit={handleAddTransaction}>
                            <div className="form-group">
                                <label htmlFor="tx-type">Type</label>
                                <select
                                    id="tx-type"
                                    className="select-custom"
                                    value={type}
                                    onChange={(e) => {
                                        setType(e.target.value)
                                        setCategory(categoriesList[e.target.value][0]) // Reset category list
                                    }}
                                >
                                    <option value="expense">Expense</option>
                                    <option value="income">Income</option>
                                    <option value="savings">Savings Log</option>
                                    <option value="investment">Investment Asset</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label htmlFor="tx-category">Category</label>
                                <select
                                    id="tx-category"
                                    className="select-custom"
                                    value={category}
                                    onChange={(e) => setCategory(e.target.value)}
                                >
                                    {categoriesList[type].map(cat => (
                                        <option key={cat} value={cat}>{cat}</option>
                                    ))}
                                </select>
                            </div>

                            {category === 'Other' && (
                                <Input
                                    id="tx-custom-cat"
                                    label="Specify Category"
                                    placeholder="Enter custom category"
                                    value={customCategory}
                                    onChange={(e) => setCustomCategory(e.target.value)}
                                />
                            )}

                            <Input
                                id="tx-amount"
                                label="Amount ($)"
                                type="number"
                                placeholder="0.00"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                            />

                            <Input
                                id="tx-desc"
                                label="Description"
                                placeholder="e.g. Weekly Groceries, Freelance Deposit"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                            />

                            <Input
                                id="tx-date"
                                label="Transaction Date (Optional)"
                                type="date"
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                            />

                            <Button type="submit">Log Transaction</Button>
                        </form>
                    </Card>
                </div>

                {/* Ledger logs history Column */}
                <div className="right-column">
                    <div className="ledger-card">
                        <h3 style={{ color: 'white', marginBottom: '16px' }}>Ledger history</h3>
                        {transactions.length === 0 ? (
                            <p style={{ color: '#71717a' }}>No financial logs recorded.</p>
                        ) : (
                            <div className="table-responsive">
                                <table className="ledger-table">
                                    <thead>
                                        <tr>
                                            <th>Date</th>
                                            <th>Category</th>
                                            <th>Type</th>
                                            <th>Amount</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {transactions.map(tx => (
                                            <tr key={tx._id}>
                                                <td>{new Date(tx.date).toLocaleDateString()}</td>
                                                <td>
                                                    <strong>{tx.category}</strong>
                                                    {tx.description && <span className="ledger-desc">{tx.description}</span>}
                                                </td>
                                                <td>
                                                    <span className={`ledger-type-badge ${tx.type}`}>
                                                        {tx.type}
                                                    </span>
                                                </td>
                                                <td style={{ color: tx.type === 'income' ? '#4ade80' : '#f4f4f5' }}>
                                                    ${tx.amount.toLocaleString()}
                                                </td>
                                                <td>
                                                    <button className="delete-icon-btn" onClick={() => handleDeleteTransaction(tx._id)}>
                                                        <FiTrash2 size={16} />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

// Custom Premium SVG Bar Chart Component (Income vs Expenses)
function MonthlyBarChart({ flowData }) {
    if (flowData.length === 0) {
        return <p className="chart-empty">Add income/expense transactions to calculate cashflow charts.</p>
    }

    // Process data to merge by month/year
    const monthlyLogs = {}
    flowData.forEach(item => {
        const key = `${item._id.year}-${item._id.month}`
        if (!monthlyLogs[key]) {
            const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
            monthlyLogs[key] = {
                label: `${monthNames[item._id.month - 1]} ${item._id.year.toString().slice(-2)}`,
                income: 0,
                expense: 0
            }
        }
        if (item._id.type === 'income') {
            monthlyLogs[key].income += item.total
        } else if (item._id.type === 'expense') {
            monthlyLogs[key].expense += item.total
        }
    })

    const months = Object.values(monthlyLogs)
    const maxVal = Math.max(...months.map(m => Math.max(m.income, m.expense)), 100)

    const padding = 40
    const chartWidth = 500
    const chartHeight = 220
    const barWidth = 16
    const groupWidth = 60

    return (
        <div className="chart-container">
            <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="weight-svg">
                <line x1={padding} y1={chartHeight - padding} x2={chartWidth - padding} y2={chartHeight - padding} stroke="#3f3f46" strokeWidth={1} />

                {months.map((m, i) => {
                    const groupX = padding + 20 + i * groupWidth
                    const incomeHeight = ((m.income / maxVal) * (chartHeight - padding * 2))
                    const expenseHeight = ((m.expense / maxVal) * (chartHeight - padding * 2))

                    const incY = chartHeight - padding - incomeHeight
                    const expY = chartHeight - padding - expenseHeight

                    return (
                        <g key={m.label}>
                            {/* Income Bar (Green) */}
                            <rect
                                x={groupX}
                                y={incY}
                                width={barWidth}
                                height={incomeHeight}
                                fill="#34d399"
                                rx="3"
                            />

                            {/* Expense Bar (Red) */}
                            <rect
                                x={groupX + barWidth + 6}
                                y={expY}
                                width={barWidth}
                                height={expenseHeight}
                                fill="#f87171"
                                rx="3"
                            />

                            {/* Month Label */}
                            <text x={groupX + barWidth + 3} y={chartHeight - 15} fill="#71717a" fontSize="10" textAnchor="middle">
                                {m.label}
                            </text>
                        </g>
                    )
                })}
            </svg>
        </div>
    )
}

// Custom Premium SVG Donut (Pie) Chart for Expense Distribution
function ExpenseDonutChart({ data }) {
    if (data.length === 0) {
        return <p className="chart-empty">No expense records available to render breakdowns.</p>
    }

    const totalExpense = data.reduce((sum, item) => sum + item.total, 0)
    const radius = 55
    const strokeWidth = 14
    const circumference = 2 * Math.PI * radius

    const colors = ['#818cf8', '#34d399', '#60a5fa', '#fbbf24', '#f87171', '#a78bfa', '#ec4899', '#f97316']

    let currentOffset = 0

    return (
        <div className="donut-chart-container">
            <div className="donut-svg-wrapper">
                <svg viewBox="0 0 160 160" width="160" height="160">
                    <circle
                        cx="80"
                        cy="80"
                        r={radius}
                        fill="transparent"
                        stroke="#27272a"
                        strokeWidth={strokeWidth}
                    />
                    {data.map((item, index) => {
                        const percent = item.total / totalExpense
                        const strokeDashOffset = circumference - (percent * circumference)
                        const color = colors[index % colors.length]
                        const strokeDashArray = `${circumference} ${circumference}`
                        const rotation = (currentOffset * 360) - 90
                        currentOffset += percent

                        return (
                            <circle
                                key={item._id}
                                cx="80"
                                cy="80"
                                r={radius}
                                fill="transparent"
                                stroke={color}
                                strokeWidth={strokeWidth}
                                strokeDasharray={strokeDashArray}
                                strokeDashoffset={strokeDashOffset}
                                transform={`rotate(${rotation} 80 80)`}
                                strokeLinecap="round"
                            />
                        )
                    })}
                </svg>
                <div className="donut-center-info">
                    <span className="donut-label">Total Spent</span>
                    <span className="donut-value">${totalExpense.toLocaleString()}</span>
                </div>
            </div>

            {/* Legend list */}
            <div className="donut-legend">
                {data.map((item, index) => {
                    const color = colors[index % colors.length]
                    const pct = ((item.total / totalExpense) * 100).toFixed(0)
                    return (
                        <div key={item._id} className="legend-item-flow">
                            <span className="legend-bullet" style={{ backgroundColor: color }}></span>
                            <span className="legend-name">{item._id}:</span>
                            <span className="legend-val">${item.total.toLocaleString()} ({pct}%)</span>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
