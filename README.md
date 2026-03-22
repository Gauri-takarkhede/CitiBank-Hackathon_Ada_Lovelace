# 💸 FinWise — AI-Powered Financial Management Platform

> 🏆 Built for hackathon · 2nd Place National (400+ teams) · MERN Stack + Gemini AI + Plaid Open Banking

---

## 🚀 Quick Start (5 minutes)

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)

### 1. Clone & Install

```bash
git clone <repo-url>
cd finwise
npm run install:all
```

### 2. Configure Environment

```bash
cp server/.env.example server/.env
```

Edit `server/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/finwise
JWT_SECRET=your_secret_here

# Optional — app works in DEMO MODE without these
GEMINI_API_KEY=your_gemini_key         # aistudio.google.com
PLAID_CLIENT_ID=your_plaid_client_id   # dashboard.plaid.com
PLAID_SECRET=your_plaid_sandbox_secret
PLAID_ENV=sandbox
```

> ⚡ **Demo Mode**: The app fully works WITHOUT any API keys — all data is simulated with realistic Indian financial mock data.

### 3. Run

```bash
npm run dev
```

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

---

## ✨ Features

### 🔐 Auth System

- JWT-based authentication
- Secure password hashing (bcrypt)
- Protected routes

### 📋 Financial Onboarding (5-Step Wizard)

- Income, savings, expenses baseline
- Goal setting with target amount & deadline
- Risk appetite assessment (Conservative / Moderate / Aggressive)
- Investment preference selection (12 options)
- Personal details (dependents, tax bracket, insurance)

### 📊 Dashboard

- Cash flow trend chart (6-month view)
- Spend by category donut chart
- Goal progress tracker with timeline
- Necessary vs unnecessary spend analysis
- Plaid bank account linking (OAuth flow)

### 💳 Transactions Page

- AI-tagged transactions (Necessary ✅ / Avoidable ⚠️)
- Search, filter, sort
- Necessity reason for every transaction
- "You could save X" insight banner

### 🧠 AI Insights (Gemini 1.5 Flash)

- Financial health score (0-100)
- Personalized insight cards (warnings, tips, goal tracking, alerts)
- 50:30:20 custom monthly plan
- Recommended Indian mutual funds (based on risk profile)
- Live AI chat with context-aware responses
- Quick question shortcuts

### 📍 Location Alerts

- Real-time geolocation monitoring
- High-spend zone detection (500m radius)
- Goal-impact messaging ("spending here delays your goal by X days")
- Spending heatmap (top 5 zones by spend)
- Savings calculator if high-risk zones avoided
- Map visualization (requires Google Maps API key)

---

## 🏗️ Architecture

```
finwise/
├── server/                    # Express.js + MongoDB
│   ├── index.js               # App entry, middleware setup
│   ├── models/
│   │   └── User.js            # User schema with financialProfile embedded
│   ├── middleware/
│   │   └── auth.js            # JWT verification
│   └── routes/
│       ├── auth.js            # Register, login, /me
│       ├── plaid.js           # Link token, token exchange, transactions
│       ├── ai.js              # Gemini insights + chat
│       ├── user.js            # Profile update
│       └── alerts.js          # Location check, spending heatmap
│
└── client/                    # React 18
    └── src/
        ├── context/
        │   └── AuthContext.jsx  # Auth state + API instance
        ├── components/
        │   └── Layout.jsx       # Sidebar navigation
        └── pages/
            ├── AuthPage.jsx        # Login / Register
            ├── OnboardingPage.jsx  # 5-step financial profile wizard
            ├── DashboardPage.jsx   # Main overview
            ├── TransactionsPage.jsx # AI-flagged transactions
            ├── InsightsPage.jsx    # AI insights + chat
            └── AlertsPage.jsx      # Location-based alerts
```

---

## 🔌 API Integrations

### Plaid (Open Banking)

| Endpoint                       | Method | Description                 |
| ------------------------------ | ------ | --------------------------- |
| `/api/plaid/create-link-token` | POST   | Generate Plaid Link token   |
| `/api/plaid/exchange-token`    | POST   | OAuth token exchange        |
| `/api/plaid/transactions`      | GET    | Fetch + AI-tag transactions |

### Gemini 1.5 Flash (AI)

| Endpoint           | Method | Description                                |
| ------------------ | ------ | ------------------------------------------ |
| `/api/ai/insights` | POST   | Generate financial health score + insights |
| `/api/ai/chat`     | POST   | Context-aware financial advisor chat       |

### Location Alerts

| Endpoint                       | Method | Description                         |
| ------------------------------ | ------ | ----------------------------------- |
| `/api/alerts/check-location`   | POST   | Check if user near high-spend zones |
| `/api/alerts/spending-heatmap` | GET    | Top spending locations              |

---

## 🧪 Demo Credentials

Register any account and skip real API setup — the app uses:

- 15 mock transactions (Pune locations, INR amounts)
- AI mock responses if no Gemini key
- Simulated location alerts for Koregaon Park, FC Road, Magarpatta

---

## 💡 What Makes FinWise Different

1. **Goal-aware spending**: Every transaction is evaluated against your personal savings goal
2. **Contextual location alerts**: Not just "you're near a café" but "spending here delays your home loan goal by 3 days"
3. **Indian-first design**: INR, Indian mutual funds, Indian locations, Indian tax brackets
4. **Graceful degradation**: Full demo mode without any paid API keys — great for judging
5. **Production-grade UX**: Collapsible sidebar, real-time updates, toast notifications

---

## 🛠️ Tech Stack

| Layer        | Technology                          |
| ------------ | ----------------------------------- |
| Frontend     | React 18, React Router v6, Recharts |
| Backend      | Express.js, Node.js ESM             |
| Database     | MongoDB + Mongoose                  |
| Auth         | JWT + bcrypt                        |
| Open Banking | Plaid API                           |
| AI           | Google Gemini 2.5 Flash             |

---

## 👥 Team

Built with ❤️ for the hackathon · National 2nd Place (400+ teams)
