# ♻️ EcoBin: Intelligent E-Waste Recovery & Reward Ecosystem

EcoBin is a smart, campus-wide IoT-enabled e-waste circular recovery and reward system designed to incentivize proper electronics disposal. When students deposit electronic waste in an EcoBin, integrated sensors and microcontrollers (ESP32) validate the type of e-waste and transmit the details to the MERN backend. The student is instantly rewarded with **Green Credits**, which can be redeemed for various campus benefits.

---

## ✨ Premium Features & Wow Factors

- 🟢 **Enterprise-Grade Security**: JWT Authentication with RBAC, Helmet security headers, rate-limiting, and request validation using `express-validator`.
- 📱 **Startup-Quality UI/UX**: Inspired by **Stripe**, **Apple**, and **Zomato**, featuring glassmorphism, fluid Framer Motion transitions, and a mobile-first responsive layout.
- ⚙️ **Advanced IoT Simulator 2.0**: Enhanced ESP32 simulation with visual "Data Transmission" overlays showing real-time JWT telemetry and encrypted payload injection.
- 🔍 **Mock QR Scanner**: Fully interactive QR authentication UI for validating physical bin proximity before disposal.
- 📊 **Dynamic Analytics Dashboard**: Interactive charts (Recharts) tracking recycling trends, carbon offsets, and toxic chemical diversion.
- 🧪 **Interactive Eco-Impact Calculator**: Real-time slider to visualize the environmental benefits of your recycling efforts (CO2, Water, Energy).
- 🤖 **Intelligent EcoBot AI**: Enhanced Support companion with context-aware logic and simulated "thinking" processes.
- 💼 **Admin Management Suite**: Full control over users (RBAC), reward catalog, bin resets, and professional **CSV Sustainability Report** exports.

---

## 🛠️ Modern Tech Stack

- **Frontend**: React 19 (Vite), Tailwind CSS 4, Framer Motion, Lucide Icons, Recharts, Axios.
- **Backend**: Node.js, Express.js, MongoDB (Mongoose), JWT, Bcrypt.js, Helmet, Morgan.
- **Database**: Local MongoDB / Atlas Cluster, with automatic fallback to `mongodb-memory-server` for instant demos.

---

## 📂 Project Architecture

```
EcoBin/
├── backend/
│   ├── config/                # Database and service configurations
│   ├── controllers/           # Business logic (Auth, User, IoT, Admin)
│   ├── middleware/            # JWT, RBAC, Validation, Error Handling
│   ├── models/                # Mongoose Schemas (User, Bin, History, Reward)
│   ├── routes/                # REST API Endpoint definitions
│   ├── utils/                 # Email, Calculators, Helpers
│   └── server.js              # Entrypoint with security & logging
│
└── frontend/
    ├── src/
    │   ├── components/        # Reusable UI (Scanner, Nav, EcoCalculator)
    │   ├── context/           # Auth, Notifications, Theme providers
    │   ├── layouts/           # Page shell wrappers with transitions
    │   ├── pages/             # Dashboard, Leaderboard, Rewards, Support...
    │   ├── services/          # API client with interceptors
    │   └── App.jsx            # Main Router & Application Map
```

---

## 🚀 Rapid Deployment Guide

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+)
- [MongoDB](https://www.mongodb.com/try/download/community) (Optional - auto-managed fallback included!)

### 1. Setup Backend
```bash
cd backend
npm install
# Create .env based on .env.example
npm run dev
```

### 2. Setup Frontend
```bash
cd frontend
npm install
npm run dev
```
*Vite will launch on `http://localhost:5173/`.*

---

## 🔑 Demo Access Credentials

| Account Type | Email | Password | Role |
| :--- | :--- | :--- | :--- |
| **Student** | `student@ecobin.com` | `studentpassword123` | Student Access |
| **Admin** | `admin@ecobin.com` | `adminpassword123` | Director Access |

---

## ♻️ Eco-Metrics Calibration

Rewards are calculated based on standard e-waste averages:
- 💻 **Laptops**: `+250 credits` (2.0 kg)
- 📱 **Phones**: `+100 credits` (0.2 kg)
- 🔌 **Cables**: `+25 credits` (0.1 kg)
- 🔋 **Batteries**: `+15 credits` (0.05 kg)

---
*Built with 💚 for the Future of Campus Sustainability.*
