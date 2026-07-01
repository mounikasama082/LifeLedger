import { useState, useEffect } from 'react'
import axios from 'axios'
import Button from './Button'
import Card from './Card'
import Input from './Input'
import { FiTrash2, FiSearch, FiCalendar, FiPlus } from 'react-icons/fi'

const API_URL = 'http://localhost:5000/api/nutrition'

const CALORIE_CHART_DATA = [
    {
        category: 'MILK PRODUCTS',
        items: [
            { name: 'whole Milk', measure: '225 ml. (1 cup)', calories: 150, protein: 7.7, carbs: 11.7, fat: 8 },
            { name: 'Paneer (whole Milk)', measure: '60 gms.', calories: 150, protein: 11, carbs: 1.2, fat: 12 },
            { name: 'Butter', measure: '1 tbsp', calories: 45, protein: 0.1, carbs: 0, fat: 5.1 },
            { name: 'Ghee', measure: '1 tbsp', calories: 45, protein: 0, carbs: 0, fat: 5.1 }
        ]
    },
    {
        category: 'FRUITS',
        items: [
            { name: 'Apple', measure: '1 small', calories: 55, protein: 0.3, carbs: 15, fat: 0.2 },
            { name: 'Banana', measure: '1/2 medium', calories: 55, protein: 0.6, carbs: 13.5, fat: 0.2 },
            { name: 'Grapes', measure: '15 small', calories: 55, protein: 0.5, carbs: 14.5, fat: 0.1 },
            { name: 'Mango', measure: '1/2 small', calories: 55, protein: 0.4, carbs: 14, fat: 0.2 },
            { name: 'Mosambi', measure: '1 medium', calories: 55, protein: 0.6, carbs: 13.8, fat: 0.2 },
            { name: 'Orange', measure: '1 medium', calories: 55, protein: 0.9, carbs: 12.2, fat: 0.1 }
        ]
    },
    {
        category: 'CEREAL',
        items: [
            { name: 'Cooked Cereal', measure: '1/2 cup', calories: 80, protein: 3, carbs: 16, fat: 1 },
            { name: 'Rice Cooked', measure: '25 gms.', calories: 80, protein: 1.8, carbs: 18, fat: 0.1 },
            { name: 'Chapatti', measure: '1 medium', calories: 80, protein: 3, carbs: 17, fat: 0.4 }
        ]
    },
    {
        category: 'STARCHY VEGETABLES',
        items: [
            { name: 'Potato', measure: '1 medium', calories: 80, protein: 2, carbs: 18, fat: 0.1 },
            { name: 'Dals', measure: '1 large katori', calories: 80, protein: 6, carbs: 15, fat: 0.3 },
            { name: 'Mixed Vegetables', measure: '150 gms.', calories: 80, protein: 3, carbs: 16, fat: 0.2 }
        ]
    },
    {
        category: 'PROTEIN / MEAT',
        items: [
            { name: 'Fish', measure: '50 gms.', calories: 55, protein: 10, carbs: 0, fat: 1.5 },
            { name: 'Mutton', measure: '1 oz', calories: 75, protein: 7.2, carbs: 0, fat: 5 },
            { name: 'Egg', measure: '1 item', calories: 75, protein: 6.3, carbs: 0.6, fat: 5.3 }
        ]
    },
    {
        category: 'COOKED FOOD',
        items: [
            { name: 'Biscuit (Sweet)', measure: '15 gms.', calories: 70, protein: 1, carbs: 11, fat: 2.5 },
            { name: 'Cake (Plain)', measure: '50 gsm.', calories: 135, protein: 2.5, carbs: 22, fat: 4.5 },
            { name: 'Cake (Rich Chocolate)', measure: '50 gsm.', calories: 225, protein: 3, carbs: 27, fat: 11 },
            { name: 'Dosa (Plain)', measure: '1 medium', calories: 135, protein: 3.2, carbs: 26, fat: 2.2 },
            { name: 'Dosa (Masala)', measure: '1 medium', calories: 250, protein: 4.3, carbs: 32, fat: 11.5 },
            { name: 'Pakoras', measure: '50 gms.', calories: 175, protein: 3.5, carbs: 16, fat: 11 },
            { name: 'Puri', measure: '1 large', calories: 85, protein: 1.5, carbs: 10, fat: 4.5 },
            { name: 'Samosa', measure: '1 piece', calories: 140, protein: 2.5, carbs: 16, fat: 7.5 },
            { name: 'Vada (Medu)', measure: '1 small', calories: 70, protein: 2, carbs: 8, fat: 3.5 }
        ]
    },
    {
        category: 'MAIN DISH',
        items: [
            { name: 'Biryani (Mutton)', measure: '1 cup', calories: 225, protein: 12, carbs: 24, fat: 9 },
            { name: 'Biryani (veg.)', measure: '1 cup', calories: 200, protein: 5, carbs: 28, fat: 7 },
            { name: 'Curry (Chicken)', measure: '100 gms.', calories: 225, protein: 18, carbs: 6, fat: 14 },
            { name: 'Curry (Veg.)', measure: '100 gms.', calories: 130, protein: 3, carbs: 14, fat: 7 },
            { name: 'Fried Fish', measure: '85 gms.', calories: 140, protein: 16, carbs: 4, fat: 7 },
            { name: 'Pullav (Veg.)', measure: '100 gsm.', calories: 130, protein: 3.2, carbs: 24, fat: 2 }
        ]
    },
    {
        category: 'SWEET DISH',
        items: [
            { name: 'Carrot Halwa', measure: '45 gms.', calories: 165, protein: 2.1, carbs: 22, fat: 7.5 },
            { name: 'Jalebi', measure: '20 gms.', calories: 100, protein: 0.5, carbs: 18, fat: 3 },
            { name: 'Kheer', measure: '100 gms.', calories: 180, protein: 4, carbs: 24, fat: 7 },
            { name: 'Rasgulla', measure: '50 gms.', calories: 140, protein: 2.5, carbs: 26, fat: 2.5 }
        ]
    },
    {
        category: 'BEVERAGES',
        items: [
            { name: 'Beer', measure: '12 Fl. oz', calories: 150, protein: 1.6, carbs: 13, fat: 0 },
            { name: 'Cola', measure: '200 ml.', calories: 90, protein: 0, carbs: 22.5, fat: 0 },
            { name: 'Wine', measure: '3.5 Fl.oz', calories: 85, protein: 0.1, carbs: 2.5, fat: 0 }
        ]
    }
]

export default function NutritionModule({ token }) {
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
    const [logs, setLogs] = useState([])

    // Search & Form States
    const [searchQuery, setSearchQuery] = useState('')
    const [searchResults, setSearchResults] = useState([])
    const [selectedFood, setSelectedFood] = useState(null)
    const [chartFilter, setChartFilter] = useState('')

    const [foodName, setFoodName] = useState('')
    const [amount, setAmount] = useState('100') // Default 100g portion
    const [calories, setCalories] = useState('')
    const [protein, setProtein] = useState('')
    const [carbs, setCarbs] = useState('')
    const [fat, setFat] = useState('')

    const [error, setError] = useState('')

    // Daily targets (Goals)
    const targets = {
        calories: 2000,
        protein: 130,
        carbs: 220,
        fat: 65
    }

    const config = {
        headers: { Authorization: `Bearer ${token}` }
    }

    // Load logs when date shifts
    useEffect(() => {
        fetchDailyLogs()
    }, [selectedDate])

    // Query database reference foods as user types
    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            if (searchQuery.trim().length > 1) {
                searchReferenceFoods()
            } else {
                setSearchResults([])
            }
        }, 300) // 300ms debounce

        return () => clearTimeout(delayDebounceFn)
    }, [searchQuery])

    const fetchDailyLogs = async () => {
        try {
            const res = await axios.get(`${API_URL}/logs?date=${selectedDate}`, config)
            if (res.data.success) {
                setLogs(res.data.logs)
            }
        } catch (err) {
            console.error('Error fetching logs:', err)
        }
    }

    const searchReferenceFoods = async () => {
        try {
            const res = await axios.get(`${API_URL}/foods?q=${searchQuery}`, config)
            if (res.data.success) {
                setSearchResults(res.data.foods)
            }
        } catch (err) {
            console.error('Error searching foods:', err)
        }
    }

    // Auto-calculate portion macros when amount or reference food changes
    useEffect(() => {
        if (selectedFood) {
            const ratio = Number(amount) / 100
            setCalories(Math.round(selectedFood.calories * ratio))
            setProtein(Number((selectedFood.protein * ratio).toFixed(1)))
            setCarbs(Number((selectedFood.carbs * ratio).toFixed(1)))
            setFat(Number((selectedFood.fat * ratio).toFixed(1)))
        }
    }, [amount, selectedFood])

    const handleSelectFood = (food) => {
        setSelectedFood(food)
        setFoodName(food.name)
        setSearchQuery('')
        setSearchResults([])
    }

    const handleAddLog = async (e) => {
        e.preventDefault()
        setError('')

        if (!foodName || !amount || !calories) {
            setError('Food name, amount and calories are required')
            return
        }

        try {
            const res = await axios.post(`${API_URL}/logs`, {
                name: foodName,
                amount: Number(amount),
                calories: Number(calories),
                protein: Number(protein || 0),
                carbs: Number(carbs || 0),
                fat: Number(fat || 0),
                date: selectedDate
            }, config)

            if (res.data.success) {
                setLogs([res.data.log, ...logs])
                handleResetForm()
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Error logging food')
        }
    }

    const handleDeleteLog = async (id) => {
        try {
            const res = await axios.delete(`${API_URL}/logs/${id}`, config)
            if (res.data.success) {
                setLogs(logs.filter(log => log._id !== id))
            }
        } catch (err) {
            console.error('Error deleting log:', err)
        }
    }

    const handleResetForm = () => {
        setFoodName('')
        setSelectedFood(null)
        setAmount('100')
        setCalories('')
        setProtein('')
        setCarbs('')
        setFat('')
        setSearchQuery('')
    }

    const handleAutofillFromChart = (item) => {
        setFoodName(item.name)
        
        let parsedAmount = 100
        const gmsMatch = item.measure.match(/(\d+)\s*(?:gms|gsm)/i)
        if (gmsMatch) {
            parsedAmount = parseInt(gmsMatch[1], 10)
        } else if (item.measure.includes('1 small') || item.measure.includes('1/2 medium') || item.measure.includes('15 small') || item.measure.includes('1/2 small') || item.measure.includes('1 medium')) {
            parsedAmount = 100
        } else if (item.measure.includes('1 tbsp')) {
            parsedAmount = 15
        } else if (item.measure.includes('1 cup') || item.measure.includes('1/2 cup') || item.measure.includes('1 large katori')) {
            parsedAmount = 150
        } else if (item.measure.match(/(\d+)\s*oz/i)) {
            const ozMatch = item.measure.match(/(\d+)\s*oz/i)
            parsedAmount = Math.round(parseInt(ozMatch[1], 10) * 28.35)
        }
        
        setAmount(parsedAmount.toString())
        setCalories(item.calories.toString())
        setProtein((item.protein || 0).toString())
        setCarbs((item.carbs || 0).toString())
        setFat((item.fat || 0).toString())
        
        setSelectedFood({
            name: item.name,
            calories: item.calories * (100 / parsedAmount),
            protein: item.protein * (100 / parsedAmount),
            carbs: item.carbs * (100 / parsedAmount),
            fat: item.fat * (100 / parsedAmount)
        })
    }

    const filteredChartData = CALORIE_CHART_DATA.map(group => {
        const filteredItems = group.items.filter(item => 
            item.name.toLowerCase().includes(chartFilter.toLowerCase()) ||
            group.category.toLowerCase().includes(chartFilter.toLowerCase())
        )
        return {
            ...group,
            items: filteredItems
        }
    }).filter(group => group.items.length > 0)

    // Sum daily totals
    const totals = logs.reduce((acc, log) => {
        acc.calories += log.calories
        acc.protein += log.protein
        acc.carbs += log.carbs
        acc.fat += log.fat
        return acc
    }, { calories: 0, protein: 0, carbs: 0, fat: 0 })

    // Percent progress formatting
    const getPercent = (value, target) => {
        return Math.min(Math.round((value / target) * 100), 100)
    }

    return (
        <div className="nutrition-module-container">
            {/* Date Toggler Header */}
            <div className="nutrition-header">
                <div className="date-picker-container">
                    <FiCalendar size={18} style={{ marginRight: '8px', color: '#818cf8' }} />
                    <input
                        type="date"
                        className="date-input-custom"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                    />
                </div>
            </div>

            {/* Visual Targets Dashboard Card */}
            <Card className="nutrition-summary-bar-card">
                <div className="summary-bar-item calorie-item">
                    <div className="summary-info">
                        <h3 style={{ fontSize: '13px', color: '#64748b', fontWeight: '700', margin: '0 0 6px 0', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Calories</h3>
                        <p className="summary-number" style={{ fontSize: '24px', color: '#0f172a', margin: '0 0 8px 0', fontWeight: '800' }}>
                            {totals.calories} <span className="summary-target" style={{ fontSize: '14px', color: '#64748b', fontWeight: 'normal' }}>/ {targets.calories} kcal</span>
                        </p>
                    </div>
                    <div className="progress-bar-bg" style={{ height: '6px', margin: '6px 0' }}>
                        <div
                            className="progress-bar-fill calories"
                            style={{ width: `${getPercent(totals.calories, targets.calories)}%` }}
                        ></div>
                    </div>
                    <p className="progress-percentage" style={{ fontSize: '11px', color: '#64748b', marginTop: '4px', fontWeight: '500' }}>
                        {getPercent(totals.calories, targets.calories)}% Completed
                    </p>
                </div>

                <div className="summary-bar-item macro-item">
                    <div className="macro-header-info" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '8px' }}>
                        <h4 style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b', margin: 0 }}>Protein</h4>
                        <p style={{ margin: 0, fontSize: '12px', color: '#64748b', fontWeight: '500' }}>{Math.round(totals.protein)}g / {targets.protein}g</p>
                    </div>
                    <div className="progress-bar-bg" style={{ height: '6px', margin: '6px 0' }}>
                        <div
                            className="progress-bar-fill protein"
                            style={{ width: `${getPercent(totals.protein, targets.protein)}%` }}
                        ></div>
                    </div>
                </div>

                <div className="summary-bar-item macro-item">
                    <div className="macro-header-info" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '8px' }}>
                        <h4 style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b', margin: 0 }}>Carbs</h4>
                        <p style={{ margin: 0, fontSize: '12px', color: '#64748b', fontWeight: '500' }}>{Math.round(totals.carbs)}g / {targets.carbs}g</p>
                    </div>
                    <div className="progress-bar-bg" style={{ height: '6px', margin: '6px 0' }}>
                        <div
                            className="progress-bar-fill carbs"
                            style={{ width: `${getPercent(totals.carbs, targets.carbs)}%` }}
                        ></div>
                    </div>
                </div>

                <div className="summary-bar-item macro-item">
                    <div className="macro-header-info" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '8px' }}>
                        <h4 style={{ fontSize: '14px', fontWeight: '600', color: '#1e293b', margin: 0 }}>Fat</h4>
                        <p style={{ margin: 0, fontSize: '12px', color: '#64748b', fontWeight: '500' }}>{Math.round(totals.fat)}g / {targets.fat}g</p>
                    </div>
                    <div className="progress-bar-bg" style={{ height: '6px', margin: '6px 0' }}>
                        <div
                            className="progress-bar-fill fat"
                            style={{ width: `${getPercent(totals.fat, targets.fat)}%` }}
                        ></div>
                    </div>
                </div>
            </Card>

            <div className="nutrition-grid-workspace">
                {/* Logger & Search Form Column */}
                <div className="left-column">
                    <Card>
                        <h2 style={{ color: 'white', marginBottom: '16px' }}>Log Food</h2>

                        {/* Search reference foods */}
                        <div className="search-food-container">
                            <label>Search </label>
                            <div className="search-input-wrapper">
                                <FiSearch className="search-icon-svg" />
                                <input
                                    type="text"
                                    placeholder="Type to search (e.g. Chicken, Rice...)"
                                    className="search-input-field"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>

                            {/* Dropdown results */}
                            {searchResults.length > 0 && (
                                <div className="search-suggestions-dropdown">
                                    {searchResults.map(food => (
                                        <div
                                            key={food._id}
                                            className="suggestion-item"
                                            onClick={() => handleSelectFood(food)}
                                        >
                                            <strong>{food.name}</strong>
                                            <span className="suggestion-desc">({food.calories} kcal, P: {food.protein}g, C: {food.carbs}g, F: {food.fat}g per 100g)</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <hr style={{ borderColor: '#27272a', margin: '20px 0' }} />

                        {error && <p style={{ color: '#ef4444', marginBottom: '12px' }}>{error}</p>}

                        {selectedFood && (
                            <p className="selected-badge">
                                Selected: <strong>{selectedFood.name}</strong> (Portion macros auto-calculate below)
                            </p>
                        )}

                        {/* Logger Form */}
                        <form className="auth-form" onSubmit={handleAddLog}>
                            <Input
                                id="food-name"
                                label="Food Name"
                                placeholder="e.g. Banana, Chicken Sandwich"
                                value={foodName}
                                onChange={(e) => {
                                    setFoodName(e.target.value)
                                    if (selectedFood && e.target.value !== selectedFood.name) {
                                        setSelectedFood(null) // Break connection to auto-calc if they customize name
                                    }
                                }}
                            />
                            <Input
                                id="food-amount"
                                label="Portion size (grams)"
                                type="number"
                                placeholder="100"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                            />

                            <div className="macro-input-grid">
                                <Input
                                    id="food-calories"
                                    label="Calories (kcal)"
                                    type="number"
                                    placeholder="0"
                                    value={calories}
                                    onChange={(e) => setCalories(e.target.value)}
                                />
                                <Input
                                    id="food-protein"
                                    label="Protein (g)"
                                    type="number"
                                    step="0.1"
                                    placeholder="0"
                                    value={protein}
                                    onChange={(e) => setProtein(e.target.value)}
                                />
                                <Input
                                    id="food-carbs"
                                    label="Carbs (g)"
                                    type="number"
                                    step="0.1"
                                    placeholder="0"
                                    value={carbs}
                                    onChange={(e) => setCarbs(e.target.value)}
                                />
                                <Input
                                    id="food-fat"
                                    label="Fat (g)"
                                    type="number"
                                    step="0.1"
                                    placeholder="0"
                                    value={fat}
                                    onChange={(e) => setFat(e.target.value)}
                                />
                            </div>

                            <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                                <Button type="submit" style={{ flex: 1 }}>Log Food</Button>
                                {(foodName || selectedFood) && (
                                    <Button variant="secondary" onClick={handleResetForm}>Clear</Button>
                                )}
                            </div>
                        </form>
                    </Card>
                </div>

                {/* Calorie Reference Chart Column (health guide) */}
                <div className="calorie-chart-column">
                    <Card style={{ height: '100%', display: 'flex', flexDirection: 'column', maxHeight: '550px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                            <h3 style={{ color: 'white', margin: 0 }}>Calorie Chart</h3>
                            <span style={{ fontSize: '11px', color: '#818cf8', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Health Guide</span>
                        </div>
                        <p style={{ color: '#64748b', fontSize: '13px', margin: '0 0 16px 0', lineHeight: '1.4' }}>
                            Click <FiPlus style={{ display: 'inline', verticalAlign: 'middle', color: '#6366f1' }} /> next to any item to autofill its values.
                        </p>

                        <div className="search-input-wrapper" style={{ marginBottom: '16px' }}>
                            <FiSearch className="search-icon-svg" />
                            <input
                                type="text"
                                placeholder="Filter calorie chart..."
                                className="search-input-field"
                                value={chartFilter}
                                onChange={(e) => setChartFilter(e.target.value)}
                            />
                        </div>

                        <div className="calorie-chart-scrollable" style={{ overflowY: 'auto', flex: 1, paddingRight: '4px' }}>
                            {filteredChartData.map((catGroup, idx) => (
                                <div key={catGroup.category} style={{ marginBottom: '20px' }}>
                                    <h4 className="calorie-chart-cat-header">{catGroup.category}</h4>
                                    <table className="calorie-chart-table">
                                        <thead>
                                            <tr>
                                                <th>Food Item</th>
                                                <th>Measure</th>
                                                <th style={{ textAlign: 'right' }}>Calories</th>
                                                <th style={{ width: '40px' }}></th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {catGroup.items.map((item, itemIdx) => (
                                                <tr key={itemIdx} className="calorie-chart-row">
                                                    <td className="food-name-td">{item.name}</td>
                                                    <td className="measure-td">{item.measure}</td>
                                                    <td className="calories-td" style={{ textAlign: 'right' }}>{item.calories}</td>
                                                    <td style={{ textAlign: 'right' }}>
                                                        <button
                                                            type="button"
                                                            className="chart-add-btn"
                                                            title="Autofill this item"
                                                            onClick={() => handleAutofillFromChart(item)}
                                                        >
                                                            <FiPlus size={14} />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ))}
                            {filteredChartData.length === 0 && (
                                <p style={{ color: '#71717a', textAlign: 'center', marginTop: '20px' }}>No matching food items found.</p>
                            )}
                        </div>
                    </Card>
                </div>

                {/* Daily Log History Column (Logged Items) */}
                <div className="right-column">
                    <Card style={{ minHeight: '100%' }}>
                        <h3 style={{ color: 'white', marginBottom: '16px' }}>Logged Items</h3>

                        {logs.length === 0 ? (
                            <p style={{ color: '#71717a' }}>No food logged for this date.</p>
                        ) : (
                            <div className="logs-list">
                                {logs.map((log) => (
                                    <div key={log._id} className="logged-item-card">
                                        <div className="log-main-info">
                                            <div>
                                                <h4 style={{ color: 'white', margin: '0 0 4px 0', fontSize: '16px' }}>{log.name}</h4>
                                                <p style={{ color: '#a1a1aa', fontSize: '13px', margin: 0 }}>Portion: {log.amount}g • {log.calories} kcal</p>
                                            </div>
                                            <button className="delete-icon-btn" onClick={() => handleDeleteLog(log._id)}>
                                                <FiTrash2 size={16} />
                                            </button>
                                        </div>
                                        <div className="log-macros-bar">
                                            <span>P: {Math.round(log.protein)}g</span>
                                            <span>C: {Math.round(log.carbs)}g</span>
                                            <span>F: {Math.round(log.fat)}g</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </Card>
                </div>
            </div>
        </div>
    )
}
