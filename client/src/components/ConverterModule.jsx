import { useState, useEffect } from 'react'
import Card from './Card'
import Input from './Input'
import { FiRefreshCw, FiArrowRight } from 'react-icons/fi'

export default function ConverterModule() {
    const [activeTab, setActiveTab] = useState('length')
    const [inputValue, setInputValue] = useState('1')
    const [fromUnit, setFromUnit] = useState('')
    const [toUnit, setToUnit] = useState('')
    const [result, setResult] = useState('')

    // Conversion Rates & Specs
    const specs = {
        length: {
            units: ['m', 'km', 'cm', 'mm', 'mile', 'yard', 'foot', 'inch'],
            labels: {
                m: 'Meters (m)',
                km: 'Kilometers (km)',
                cm: 'Centimeters (cm)',
                mm: 'Millimeters (mm)',
                mile: 'Miles (mi)',
                yard: 'Yards (yd)',
                foot: 'Feet (ft)',
                inch: 'Inches (in)'
            },
            rates: {
                m: 1,
                km: 1000,
                cm: 0.01,
                mm: 0.001,
                mile: 1609.344,
                yard: 0.9144,
                foot: 0.3048,
                inch: 0.0254
            }
        },
        weight: {
            units: ['kg', 'g', 'mg', 'lb', 'oz'],
            labels: {
                kg: 'Kilograms (kg)',
                g: 'Grams (g)',
                mg: 'Milligrams (mg)',
                lb: 'Pounds (lb)',
                oz: 'Ounces (oz)'
            },
            rates: {
                kg: 1000,
                g: 1,
                mg: 0.001,
                lb: 453.59237,
                oz: 28.349523
            }
        },
        area: {
            units: ['sq m', 'sq km', 'sq mile', 'acre', 'hectare'],
            labels: {
                'sq m': 'Square Meters (m²)',
                'sq km': 'Square Kilometers (km²)',
                'sq mile': 'Square Miles (mi²)',
                acre: 'Acres (ac)',
                hectare: 'Hectares (ha)'
            },
            rates: {
                'sq m': 1,
                'sq km': 1000000,
                'sq mile': 2589988.11,
                acre: 4046.8564,
                hectare: 10000
            }
        },
        volume: {
            units: ['l', 'ml', 'gal', 'qt', 'pt', 'cup'],
            labels: {
                l: 'Liters (L)',
                ml: 'Milliliters (mL)',
                gal: 'Gallons (gal)',
                qt: 'Quarts (qt)',
                pt: 'Pints (pt)',
                cup: 'Cups'
            },
            rates: {
                l: 1,
                ml: 0.001,
                gal: 3.78541,
                qt: 0.946353,
                pt: 0.473176,
                cup: 0.24
            }
        },
        temperature: {
            units: ['C', 'F', 'K'],
            labels: {
                C: 'Celsius (°C)',
                F: 'Fahrenheit (°F)',
                K: 'Kelvin (K)'
            }
        },
        currency: {
            units: ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'INR'],
            labels: {
                USD: 'US Dollar ($)',
                EUR: 'Euro (€)',
                GBP: 'British Pound (£)',
                JPY: 'Japanese Yen (¥)',
                CAD: 'Canadian Dollar (C$)',
                AUD: 'Australian Dollar (A$)',
                INR: 'Indian Rupee (₹)'
            },
            rates: {
                USD: 1,
                EUR: 0.92,
                GBP: 0.79,
                JPY: 155.20,
                CAD: 1.36,
                AUD: 1.51,
                INR: 83.50
            }
        }
    }

    // Set default units when changing tabs
    useEffect(() => {
        const defaultUnits = specs[activeTab].units
        setFromUnit(defaultUnits[0])
        setToUnit(defaultUnits[1])
    }, [activeTab])

    // Calculate conversions
    useEffect(() => {
        if (!fromUnit || !toUnit || inputValue === '') {
            setResult('')
            return
        }

        const numVal = parseFloat(inputValue)
        if (isNaN(numVal)) {
            setResult('Invalid Input')
            return
        }

        setResult(performConversion(numVal, fromUnit, toUnit, activeTab))
    }, [inputValue, fromUnit, toUnit, activeTab])

    const performConversion = (val, from, to, type) => {
        if (from === to) return val.toString()

        if (type === 'temperature') {
            if (from === 'C' && to === 'F') return (val * 9 / 5 + 32).toFixed(2)
            if (from === 'C' && to === 'K') return (val + 273.15).toFixed(2)
            if (from === 'F' && to === 'C') return ((val - 32) * 5 / 9).toFixed(2)
            if (from === 'F' && to === 'K') return ((val - 32) * 5 / 9 + 273.15).toFixed(2)
            if (from === 'K' && to === 'C') return (val - 273.15).toFixed(2)
            if (from === 'K' && to === 'F') return ((val - 273.15) * 9 / 5 + 32).toFixed(2)
        } else {
            // General multiplicative conversion
            const rates = specs[type].rates
            const valueInBase = val * rates[from]
            const finalVal = valueInBase / rates[to]
            return finalVal >= 0.001 ? finalVal.toLocaleString(undefined, { maximumFractionDigits: 4 }) : finalVal.toExponential(4)
        }
    }

    const swapUnits = () => {
        const temp = fromUnit
        setFromUnit(toUnit)
        setToUnit(temp)
    }

    return (
        <div className="converter-module-container">
            {/* Conversion Type Sub-Tabs */}
            <div className="travel-tabs">
                {Object.keys(specs).map(tab => (
                    <button
                        key={tab}
                        className={`travel-tab-btn ${activeTab === tab ? 'active' : ''}`}
                        onClick={() => setActiveTab(tab)}
                        style={{ textTransform: 'capitalize' }}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            <div className="travel-grid-workspace">
                {/* Left Side: Active Calculator */}
                <div className="left-section">
                    <Card>
                        <div className="converter-calc-layout">
                            <div className="converter-input-side">
                                <Input
                                    id="convert-val"
                                    label="Source Value"
                                    type="number"
                                    value={inputValue}
                                    onChange={(e) => setInputValue(e.target.value)}
                                    placeholder="Enter value"
                                />

                                <div className="form-group">
                                    <label htmlFor="convert-from-unit">From</label>
                                    <select
                                        id="convert-from-unit"
                                        className="select-custom"
                                        value={fromUnit}
                                        onChange={(e) => setFromUnit(e.target.value)}
                                        style={{ width: '100%' }}
                                    >
                                        {specs[activeTab].units.map(u => (
                                            <option key={u} value={u}>{specs[activeTab].labels[u]}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Swap Button */}
                            <div className="converter-swap-wrapper">
                                <button className="nav-arrow-btn" onClick={swapUnits} title="Swap Units" style={{ transform: 'rotate(90deg)' }}>
                                    <FiRefreshCw size={18} />
                                </button>
                            </div>

                            <div className="converter-input-side">
                                <div className="form-group" style={{ marginBottom: '24px' }}>
                                    <label>Result</label>
                                    <div className="converter-result-box">
                                        {result !== '' ? result : '--'}
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label htmlFor="convert-to-unit">To</label>
                                    <select
                                        id="convert-to-unit"
                                        className="select-custom"
                                        value={toUnit}
                                        onChange={(e) => setToUnit(e.target.value)}
                                        style={{ width: '100%' }}
                                    >
                                        {specs[activeTab].units.map(u => (
                                            <option key={u} value={u}>{specs[activeTab].labels[u]}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>
                    </Card>
                </div>

                {/* Right Side: Quick Reference Grid */}
                <div className="right-section">
                    <Card>
                        <h3 style={{ color: 'white', marginBottom: '16px' }}>Quick Reference Grid</h3>
                        <p style={{ color: '#71717a', fontSize: '13px', marginBottom: '16px' }}>
                            Values mapped instantly from <strong>{inputValue || '0'} {fromUnit}</strong>:
                        </p>

                        <div className="reference-conversion-grid">
                            {specs[activeTab].units.map(unit => {
                                const valNum = parseFloat(inputValue) || 0
                                const converted = performConversion(valNum, fromUnit, unit, activeTab)
                                return (
                                    <div key={unit} className="ref-conversion-row">
                                        <span className="ref-unit-label">{specs[activeTab].labels[unit].split(' (')[0]}</span>
                                        <div className="ref-unit-val-wrapper">
                                            <FiArrowRight size={12} style={{ color: '#71717a', marginRight: '6px' }} />
                                            <strong style={{ color: fromUnit === unit ? '#818cf8' : 'white' }}>{converted}</strong>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    )
}
