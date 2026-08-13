# 📋 LifeLedger

> **Your AI-Powered Personal Command Center.** A premium, modern dashboard designed to unify and simplify daily life management.

LifeLedger is a digital command center built to streamline personal organization, financial tracking, health metrics, and secure document storage. Inspired by the clean, minimal interfaces of modern platforms like Linear and Stripe, LifeLedger combines a glassmorphic aesthetic with intelligent AI assistance to turn raw logs into actionable daily insights.

---

## 🌟 Key Benefits

*   **Single Source of Truth:** Consolidate your calendars, finances, fitness logs, and files into one centralized interface.
*   **AI-Driven Intelligence:** Talk directly to your data. LifeLedger uses natural language processing to answer queries about spending habits, health patterns, and itineraries.
*   **Visual Analytics:** Make sense of data instantly using interactive charts powered by Recharts (cash flow trends, expense breakdowns, weight tracking).
*   **Keyboard-First Navigation:** Use the global command palette (`Ctrl + K` / `Cmd + K`) to navigate features and search records instantly.
*   **Secure Document Storage:** Upload and retrieve files (receipts, health records, travel documents) with secure cloud integrations.

---

## 🛠️ System Architecture & Implementation

LifeLedger is built using the **MERN** stack (MongoDB, Express, React, Node.js) with a decoupled client-server architecture.

```mermaid
graph TD
    Client[React SPA Client] -->|HTTP / JSON Web Tokens| Server[Express API Server]
    Server -->|Mongoose ODM| DB[(MongoDB Atlas)]
    Server -->|SDK| Cloudinary[(Cloudinary Storage)]
    Server -->|API Queries| Gemini[Gemini AI Engine]
```

### Backend Services & Integrations
*   **Express REST API:** Handles data modeling, user authentication, and secure request routing.
*   **MongoDB Atlas:** Document-based storage hosting structured user records (transactions, events, nutrition logs).
*   **Cloudinary Storage:** Securely hosts binary files and documents uploaded via server-side middleware.
*   **Gemini AI Engine:** Decodes natural language queries against user collections to serve analytical responses.

---

## 🚀 Features & Modules

### 📊 Consolidated Dashboard
*   Get a high-level overview of your day, containing active wellness statistics, financial metrics, upcoming travel, and calendar events in real-time.

### 💳 Financial Analytics (Flagship)
*   Log income, expenses, and savings targets.
*   Filter, edit, and delete transactions using an interactive ledger.
*   Visualize financial health with responsive charts (Cash Flow, Categories, Monthly comparisons).

### 🩺 Health & Wellness Tracker
*   Log weight variations and calculate BMI.
*   Track historical health trends with progression graphs.
*   Manage profiles and vital records for family members.

### 🍎 Calorie & Nutrition Diary
*   Record meals, calorie counts, and macronutrients (proteins, carbs, fats).
*   Keep daily totals synchronized against health goals.

### ✈️ Travel Coordinator
*   Plan complete itineraries including flights, lodging details, and checklist items.
*   Interactive timeline view mapping out trip progression.

### 📅 Event Calendar
*   Schedule, categorize, and count down to important appointments, deadlines, and tasks.

### 📁 Secure Document Manager
*   Upload documents (tickets, prescriptions, receipts) directly through a drag-and-drop system connected to Cloudinary.

### 🔄 Utility Hub
*   Live converter for temperature, area, volume, length, and weight.
*   Currency converter utilizing real-time exchange rates.

---

## 💻 Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React, Vite, Tailwind CSS, Recharts, React Icons, React Router DOM |
| **Backend** | Node.js, Express.js, JWT, bcrypt, Multer |
| **Storage & Services** | MongoDB (Atlas), Cloudinary API, Gemini AI API |

---

## 📂 Project Structure

```text
LifeLedger/
├── client/                 # React Frontend (Vite)
│   ├── src/
│   │   ├── components/     # Feature components (Finance, AI, Health, etc.)
│   │   ├── App.jsx         # Routes & layout definition
│   │   └── index.css       # Design tokens, typography & CSS animations
│   └── package.json
│
└── server/                 # Express Backend API
    ├── src/
    │   ├── controllers/    # Route controllers & database logic
    │   ├── models/         # Mongoose Schemas (User, Transaction, etc.)
    │   ├── routes/         # API Endpoint routes
    │   ├── middleware/     # Auth checks & file processing middleware
    │   └── server.js       # App entrypoint
    └── package.json
```

---

## ⚙️ Installation & Setup

### Prerequisites
*   **Node.js** (v18+ recommended)
*   **MongoDB Atlas** account or local MongoDB instance
*   **Cloudinary** account credentials
*   **Gemini API Key**

### 1. Clone & Install
```bash
git clone https://github.com/your-username/LifeLedger.git
cd LifeLedger
```

### 2. Configure & Run Backend
Navigate to the `/server` folder and create a `.env` file:
```bash
cd server
```

Define the following environment variables:
```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/lifeledger
JWT_SECRET=your_jwt_signing_secret
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
GEMINI_API_KEY=your_gemini_api_key
```

Install dependencies and boot the service:
```bash
npm install
npm start
```

### 3. Configure & Run Frontend
In a separate terminal window, open the `/client` directory:
```bash
cd client
npm install
npm run dev
```

The application will be served locally at `http://localhost:5173`. Make sure the Express API on port `5000` is active.

---

## 🎨 UI/UX Design System
*   **Dark Mode First:** Crafted utilizing a custom Zinc-based design palette.
*   **Glassmorphism:** Uses translucent backgrounds, soft dropshadows, and ultra-thin borders for a clean desktop dashboard feel.
*   **Fully Responsive:** Layouts automatically scale from desktop resolutions down to mobile screens.