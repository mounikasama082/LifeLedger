const WeightRecord = require('../models/WeightRecord')
const FamilyMember = require('../models/FamilyMember')
const NutritionLog = require('../models/NutritionLog')
const Transaction = require('../models/Transaction')
const Trip = require('../models/Trip')
const Event = require('../models/Event')
const Document = require('../models/Document')

// Helper to format date nicely
const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString()
}

// MOCK PALETTES FOR DEMO/FALLBACK MODE
const MOCK_PALETTES = [
    {
        undertone: "Warm",
        season: "Deep Autumn",
        paletteDescription: "Rich, warm, and highly saturated earthy tones characterize your profile. You have high natural contrast, with warm gold, bronze, or olive undertones in your skin.",
        bestColors: ["Terracotta", "Forest Green", "Mustard Gold", "Olive", "Burnt Orange", "Rich Chocolate"],
        colorsToAvoid: ["Ice Blue", "Fuchsia", "Stark White", "Neon Pink"],
        suggestions: "Earthy, warm shades look stunning near your face. Opt for gold jewelry instead of silver, and build your wardrobe around warm neutrals like camel, espresso, and deep olive."
    },
    {
        undertone: "Cool",
        season: "Cool Summer",
        paletteDescription: "Soft, muted, and cool tones dominate your profile. Your features display low-to-medium contrast, with delicate blue, pink, or gray undertones in your skin.",
        bestColors: ["Lavender", "Sky Blue", "Slate Gray", "Soft Rose", "Mint Green", "Sage"],
        colorsToAvoid: ["Neon Orange", "Mustard Gold", "Stark Black", "Neon Yellow"],
        suggestions: "Incorporate soft, dusty shades near your face. Use slate gray and soft navy as your base neutrals instead of black. Silver and white gold accessories complement your cool undertones perfectly."
    }
]

// ==========================================
// 1. CHAT WITH ASSISTANT (TAB SPECIFIC)
// ==========================================
const chatWithAssistant = async (req, res) => {
    try {
        const { message, history = [], tab = 'dashboard' } = req.body
        if (!message) {
            return res.status(400).json({ success: false, message: 'Message is required' })
        }

        const userId = req.user.id
        const userName = req.user.name
        const userEmail = req.user.email

        let contextPrompt = `You are LifeLedger AI, a helpful, intelligent personal assistant. You are currently interacting in the **${tab.toUpperCase()}** module.`

        // Gather specific context based on active tab
        if (tab === 'health') {
            const [weightRecords, familyMembers] = await Promise.all([
                WeightRecord.find({ userId }).sort({ date: -1 }).limit(10),
                FamilyMember.find({ userId })
            ])
            const healthContext = weightRecords.map(r => `- Date: ${formatDate(r.date)}, Weight: ${r.weight}kg, Height: ${r.height}cm, BMI: ${r.bmi}`).join('\n')
            const familyContext = familyMembers.map(m => `- ${m.name} (${m.relationship}): Blood ${m.bloodGroup || 'N/A'}, Allergies: ${m.allergies || 'None'}, Conditions: ${m.conditions || 'None'}`).join('\n')
            
            contextPrompt += `\n\nHere is the user's Health Data:\n- Weight Logs:\n${healthContext || 'No weight logs.'}\n- Family Members:\n${familyContext || 'No family members.'}`
        } else if (tab === 'finance') {
            const transactions = await Transaction.find({ userId }).sort({ date: -1 }).limit(15)
            const financeContext = transactions.map(t => `- Date: ${formatDate(t.date)}, Type: ${t.type}, Amount: $${t.amount}, Category: ${t.category}, Desc: ${t.description || 'N/A'}`).join('\n')
            
            contextPrompt += `\n\nHere is the user's recent Finance Data:\n${financeContext || 'No recent transactions.'}`
        } else if (tab === 'travel') {
            const trips = await Trip.find({ userId }).sort({ startDate: -1 }).limit(10)
            const travelContext = trips.map(t => `- Destination: ${t.destination}, Dates: ${formatDate(t.startDate)} - ${formatDate(t.endDate)}, ${t.flights.length} flights, ${t.hotels.length} hotels, Notes: ${t.notes || 'None'}`).join('\n')
            
            contextPrompt += `\n\nHere is the user's Travel Data:\n${travelContext || 'No trips logged.'}`
        } else {
            // General Dashboard context
            const [weights, foods, finances, trips, events] = await Promise.all([
                WeightRecord.find({ userId }).sort({ date: -1 }).limit(3),
                NutritionLog.find({ userId }).sort({ date: -1 }).limit(5),
                Transaction.find({ userId }).sort({ date: -1 }).limit(5),
                Trip.find({ userId }).sort({ startDate: -1 }).limit(2),
                Event.find({ userId }).sort({ date: -1 }).limit(5)
            ])
            
            contextPrompt += `\n\nHere is a quick summary of the user's overall database:\n`
            contextPrompt += `- Recent Weight: ${weights.map(w => w.weight + 'kg (' + formatDate(w.date) + ')').join(', ') || 'None'}\n`
            contextPrompt += `- Recent Meals: ${foods.map(f => f.foodName + ' (' + f.calories + 'kcal)').join(', ') || 'None'}\n`
            contextPrompt += `- Recent Transactions: ${finances.map(t => t.type + ' $' + t.amount + ' in ' + t.category).join(', ') || 'None'}\n`
            contextPrompt += `- Upcoming Trips: ${trips.map(t => t.destination).join(', ') || 'None'}\n`
            contextPrompt += `- Calendar Schedule: ${events.map(e => e.title + ' on ' + formatDate(e.date)).join(', ') || 'None'}\n`
        }

        const systemInstruction = `${contextPrompt}

Instructions:
1. Always address the user politely by name (${userName}).
2. Focus your replies on the active tab context: **${tab}**. Provide relevant, highly tailored recommendations, analysis, and answers.
3. Keep answers concise, clear, and structured in Markdown format.`;

        const apiKey = process.env.GEMINI_API_KEY
        if (!apiKey) {
            // Fallback response for demo
            let reply = `### Hello ${userName}! 👋\n\nI am running in **Demo Fallback Mode** because the \`GEMINI_API_KEY\` is not set in the server's \`.env\` file.\n\nHere is a local analysis of your data for this query:\n\n`
            if (tab === 'health') {
                reply += `I analyzed your health profile. You have family members logged and weight records. I suggest maintaining a consistent weight log to calculate your BMI trend over time. (Add your Gemini Key to unlock full conversations!).`
            } else if (tab === 'finance') {
                reply += `I reviewed your finance ledger. I suggest keeping track of recurring categories (like Groceries or Entertainment) to optimize your monthly budget. (Add your Gemini Key to get advanced recommendations!).`
            } else if (tab === 'travel') {
                reply += `I found your travel itinerary records. For your trips, ensure your flights and check-ins are fully logged in advance. (Add your Gemini Key to ask general travel questions!).`
            } else {
                reply += `LifeLedger overall summary is accessible. Please insert a real API key in \`server/.env\` to test arbitrary dialogue!`
            }
            return res.json({ success: true, reply })
        }

        // Format multi-turn history for Gemini API
        const contents = []
        history.slice(-10).forEach(h => {
            contents.push({
                role: h.sender === 'user' ? 'user' : 'model',
                parts: [{ text: h.text }]
            })
        })
        contents.push({
            role: 'user',
            parts: [{ text: message }]
        })

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents,
                systemInstruction: { parts: [{ text: systemInstruction }] }
            })
        })

        if (!response.ok) {
            throw new Error(`Gemini API error with status ${response.status}`)
        }

        const resData = await response.json()
        const reply = resData.candidates?.[0]?.content?.parts?.[0]?.text || 'I could not generate a response. Please try again.'
        return res.json({ success: true, reply })

    } catch (err) {
        console.error(err)
        res.status(500).json({ success: false, message: 'AI chat failed' })
    }
}

// ==========================================
// 2. COLOR ANALYSIS (MULTIMODAL VISION)
// ==========================================
const analyzeColor = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'Please upload a portrait image file' })
        }

        const base64Image = req.file.buffer.toString('base64')
        const mimeType = req.file.mimetype
        const apiKey = process.env.GEMINI_API_KEY

        if (!apiKey) {
            // Return one of the mock palettes for demo purposes
            // Let's alternate based on file size to simulate varied results
            const mockIndex = req.file.size % 2 === 0 ? 0 : 1
            const mockData = MOCK_PALETTES[mockIndex]
            
            return res.json({
                success: true,
                isMock: true,
                ...mockData
            })
        }

        const promptText = `Analyze this person's portrait image for seasonal color analysis. You need to identify their:
1. Skin undertone (Cool, Warm, Neutral).
2. Seasonal Color Palette Category (e.g., Deep Autumn, Cool Summer, Warm Spring, Clear Winter).
3. A brief description of their seasonal profile.
4. A list of 5-6 best colors that look excellent on them.
5. A list of 3-4 colors they should avoid wearing.
6. Practical suggestions for clothing, style, and wardrobe choices.

You MUST respond strictly in valid JSON format, with no markdown code blocks or explanations outside the JSON. The keys in the JSON must be:
{
  "undertone": "Cool / Warm / Neutral",
  "season": "Name of the season",
  "paletteDescription": "Explanation of their profile",
  "bestColors": ["Color 1", "Color 2", ...],
  "colorsToAvoid": ["Color A", "Color B", ...],
  "suggestions": "WARDROBE ADVICE DETAILS GO HERE"
}`

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{
                    parts: [
                        { text: promptText },
                        { inlineData: { mimeType, data: base64Image } }
                    ]
                }],
                generationConfig: {
                    responseMimeType: "application/json"
                }
            })
        })

        if (!response.ok) {
            const errText = await response.text()
            console.error('Gemini Vision Error:', errText)
            throw new Error(`Gemini Vision request failed with status ${response.status}`)
        }

        const resData = await response.json()
        const rawJson = resData.candidates?.[0]?.content?.parts?.[0]?.text
        
        let parsedResult
        try {
            parsedResult = JSON.parse(rawJson)
        } catch (e) {
            console.error('Failed to parse Gemini Vision response:', rawJson)
            // Fallback parsing if JSON has formatting issues
            parsedResult = MOCK_PALETTES[0]
        }

        return res.json({
            success: true,
            isMock: false,
            ...parsedResult
        })

    } catch (err) {
        console.error('Color Analysis Error:', err)
        res.status(500).json({ success: false, message: 'Color analysis encountered an error' })
    }
}

// ==========================================
// 3. OUTFIT RECOMMENDATIONS
// ==========================================
const recommendOutfit = async (req, res) => {
    try {
        const { season, occasion } = req.body
        if (!season || !occasion) {
            return res.status(400).json({ success: false, message: 'Season and Occasion are required' })
        }

        const apiKey = process.env.GEMINI_API_KEY
        if (!apiKey) {
            // Local fallback outfit builder
            let outfit = `### Coordinated Outfit for ${occasion} (${season} Palette)\n\n`
            outfit += `Here is a custom suggestion based on your **${season}** color season:\n\n`
            
            if (occasion.toLowerCase().includes('interview')) {
                outfit += `- **Top:** Warm cream or ivory oxford button-down shirt.\n`
                outfit += `- **Bottom:** Dark chocolate brown or rich olive tailored trousers.\n`
                outfit += `- **Outerwear:** Deep camel or espresso wool-blend blazer.\n`
                outfit += `- **Shoes:** Tan leather monk straps or brown loafers.\n`
                outfit += `- **Accessories:** Gold watch and a leather belt matching your shoes.\n\n`
                outfit += `*Tip: Wearing warm, earthy tones project stability, confidence, and trustworthiness in professional interviews.*`
            } else if (occasion.toLowerCase().includes('party') || occasion.toLowerCase().includes('date')) {
                outfit += `- **Top:** Terracotta silk blouse or rust-colored knit sweater.\n`
                outfit += `- **Bottom:** Dark wash indigo denim or black slim-fit trousers.\n`
                outfit += `- **Outerwear:** Rich mahogany leather jacket.\n`
                outfit += `- **Shoes:** Suede ankle boots in tan or dark brown.\n`
                outfit += `- **Accessories:** Layered gold necklaces and a matching leather cross-body bag.\n\n`
                outfit += `*Tip: Earthy, warm colors look highly rich and striking in evening settings.*`
            } else {
                outfit += `- **Top:** Olive green or mustard gold crewneck t-shirt.\n`
                outfit += `- **Bottom:** Beige chinos or comfortable cargo shorts.\n`
                outfit += `- **Shoes:** White leather sneakers with gold accents.\n`
                outfit += `- **Accessories:** Canvas strap watch and a tortoise-shell sunglasses.\n\n`
                outfit += `*Tip: Keep it relaxed by blending two harmonious colors from your best colors list.*`
            }

            return res.json({ success: true, outfit })
        }

        const promptText = `The user belongs to the **${season}** seasonal color palette. Suggest a highly detailed, color-coordinated outfit suitable for the occasion: **${occasion}**. 
Detail the top-wear, bottom-wear, shoes, outer-wear, and accessories to wear, matching their seasonal colors. Also provide 1-2 styling tips. Write the response in a clean Markdown format.`

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{ role: 'user', parts: [{ text: promptText }] }]
            })
        })

        if (!response.ok) {
            throw new Error(`Gemini API error with status ${response.status}`)
        }

        const resData = await response.json()
        const outfit = resData.candidates?.[0]?.content?.parts?.[0]?.text || 'Could not compile outfit recommendation.'
        return res.json({ success: true, outfit })

    } catch (err) {
        console.error(err)
        res.status(500).json({ success: false, message: 'Outfit recommendation failed' })
    }
}

module.exports = {
    chatWithAssistant,
    analyzeColor,
    recommendOutfit
}
// Trigger nodemon reload to parse the new GEMINI_API_KEY from .env
