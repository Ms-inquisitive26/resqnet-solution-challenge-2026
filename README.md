# 🆘 ResQNet — AI-Powered Crisis Response Platform

> **Google Solution Challenge 2026** | Rapid Crisis Response (Open Innovation)

ResQNet is a real-time crisis coordination platform that connects citizens, first responders, and NGOs during disasters. It uses **Google Gemini AI** for intelligent triage and **Firebase** for real-time data sync.

---

## 🚀 Live Demo
(https://resqnet-solution-challenge-2026.vercel.app/)

## 📹 Demo Video
(https://www.youtube.com/watch?v=qQSXX_81XjI)

---

## ✨ Features

- 🗺️ **Live Crisis Map** — Real-time incident markers with severity levels across India
- 🤖 **Gemini AI Triage** — Automatic severity scoring (1–10) + resource recommendations
- 📢 **Multilingual Alerts** — Broadcast in 8+ Indian languages (English, Hindi, Telugu, Tamil, Bengali, Marathi, Kannada, Gujarati)
- 🔥 **Real-time Sync** — Firebase Firestore keeps all users updated instantly
- 📊 **Command Dashboard** — Live stats on critical incidents, affected people, and resources

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite |
| Styling | Tailwind CSS |
| Maps | Leaflet.js + React-Leaflet |
| AI | Google Gemini 2.0 Flash |
| Database | Firebase Firestore |
| Deployment | Vercel |

---

## ⚙️ Setup & Run Locally

### 1. Clone the repository
```bash
git clone https://github.com/YOUR_USERNAME/resqnet.git
cd resqnet
```

### 2. Install dependencies
```bash
npm install
```

### 3. Set up environment variables
```bash
cp .env.example .env
```
Fill in `.env` with your keys (see below).

### 4. Get your API keys

**Gemini API Key:**
1. Go to https://aistudio.google.com/app/apikey
2. Click "Create API Key"
3. Copy and paste into `VITE_GEMINI_API_KEY`

**Firebase Config:**
1. Go to https://console.firebase.google.com
2. Create a new project → Add Web App
3. Go to Project Settings → Your Apps → Config
4. Copy all values into `.env`
5. Enable **Firestore Database** (test mode for MVP)

### 5. Run the app
```bash
npm run dev
```

Open http://localhost:5173

---

## 🚀 Deploy to Vercel (Free)

1. Push code to GitHub
2. Go to https://vercel.com → New Project → Import your repo
3. Add all `.env` variables in Vercel's Environment Variables settings
4. Deploy!

---

## 🗄️ Firebase Firestore Setup

1. Create a Firestore Database in **test mode**
2. The `incidents` collection is auto-created on first report
3. Each document structure:
```json
{
  "type": "Flood",
  "description": "...",
  "lat": 17.385,
  "lng": 78.486,
  "injured": 50,
  "language": "Telugu",
  "status": "active",
  "triage": {
    "severity": "critical",
    "score": 9,
    "summary": "...",
    "resources": ["NDRF", "Ambulance"],
    "immediateAction": "..."
  },
  "createdAt": "Timestamp"
}
```

---

## 🌍 SDG Alignment

- **SDG 11** — Sustainable Cities and Communities
- **SDG 13** — Climate Action
- **SDG 3** — Good Health and Well-being

## 👥 Team & Contribution

**Team:** ResQNet | Google Solution Challenge 2026

**My Role: End-to-End Technical Development**

Although developed as a team project, I independently handled the end-to-end technical implementation of ResQNet, bringing the platform from concept to a working application.

My work covered:
- Frontend development using React and Tailwind CSS.
- Interactive crisis mapping with Leaflet.
- Gemini AI integration for incident triage.
- Firebase Firestore integration for real-time data synchronization.
- Implementation of the platform's core features and overall functionality.
Contributed to the end-to-end development of the platform, from implementation and AI integration to real-time data synchronization and user-facing features.

## 🖥️ Application Preview

### Dashboard
![ResQNet Dashboard](screenshots/dashboard.png)

### Report a Crisis
![Crisis Reporting Form](screenshots/report-crisis.png)

### About ResQNet
![About Page](screenshots/About.png)
---

## 👥 Team

Team: ResQNet | Google Solution Challenge 2026
