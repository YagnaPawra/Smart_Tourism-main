# 🌿 Smart Rann of Kutch — Eco-Tourism & Carrying Capacity Planner

An **Agentic AI Platform** powered by **IBM Granite LLM** + **IBM Cloud** that manages tourist load, recommends sustainable travel itineraries, and protects the ecologically sensitive Kutch region.

---

## 🏗️ Architecture

```
┌──────────────────────────────────────────────────────────┐
│               React Frontend Dashboard                    │
│  (Tourist Load | Itinerary | Capacity | Artisans | Impact)│
└────────────────────────┬─────────────────────────────────┘
                         │ REST API
┌────────────────────────▼─────────────────────────────────┐
│              FastAPI Backend (Python)                     │
│  ┌─────────────────────────────────────────────────────┐ │
│  │              IBM Granite LLM Layer                  │ │
│  │         (IBM WatsonX AI via IBM Cloud)              │ │
│  └─────────────────────────────────────────────────────┘ │
│  ┌──────────┐ ┌───────────┐ ┌─────────┐ ┌───────────┐   │
│  │ Tourist  │ │Sustainable│ │Ecological│ │  Artisan  │   │
│  │  Load    │ │Itinerary  │ │Carrying  │ │Community  │   │
│  │Forecast  │ │   Agent   │ │Capacity  │ │  Linkage  │   │
│  │  Agent   │ │           │ │  Agent   │ │   Agent   │   │
│  └──────────┘ └───────────┘ └─────────┘ └───────────┘   │
│  ┌────────────────────────────────────────────────────┐  │
│  │         Tourism Impact Dashboard Agent             │  │
│  └────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────┘
```

---

## 🤖 AI Agents

| Agent | Role |
|-------|------|
| **Tourist Load Forecasting Agent** | Forecasts visitor counts, peak periods, and zone-wise crowd density |
| **Sustainable Itinerary Recommendation Agent** | Recommends eco-friendly routes, lesser-known sites, and responsible travel plans |
| **Ecological Carrying Capacity Agent** | Monitors fragile zones, enforces visitor caps, triggers alerts |
| **Local Artisan & Community Linkage Agent** | Connects tourists with local craftsmen, homestays, and cultural experiences |
| **Tourism Impact Dashboard Agent** | Aggregates metrics, generates sustainability reports and real-time alerts |

---

## 🚀 Quick Start

### Backend
```bash
cd backend
pip install -r requirements.txt
cp .env.example .env   # Add your IBM WatsonX credentials
uvicorn main:app --reload --port 8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

---

---

## 📁 Project Structure

```
├── backend/
│   ├── main.py                    # FastAPI app entry point
│   ├── requirements.txt
│   ├── .env.example
│   ├── agents/
│   │   ├── tourist_load_agent.py
│   │   ├── itinerary_agent.py
│   │   ├── carrying_capacity_agent.py
│   │   ├── artisan_community_agent.py
│   │   └── dashboard_agent.py
│   ├── services/
│   │   ├── granite_llm.py         # IBM Granite LLM client
│   │   └── data_service.py        # Mock data & analytics
│   └── models/
│       └── schemas.py             # Pydantic models
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── main.jsx
│       ├── components/
│       │   ├── Dashboard.jsx
│       │   ├── TouristLoad.jsx
│       │   ├── ItineraryPlanner.jsx
│       │   ├── CarryingCapacity.jsx
│       │   ├── ArtisanCommunity.jsx
│       │   └── ImpactReport.jsx
│       └── services/
│           └── api.js
└── README.md
```

---

## 🌍 Technology Stack

- **AI/LLM**: IBM Granite 13B Instruct v2 via IBM WatsonX
- **Backend**: Python 3.11 + FastAPI
- **Frontend**: React 18 + Vite + TailwindCSS
- **Cloud**: IBM Cloud (WatsonX AI)
- **Data**: Kutch/Rann tourism datasets (simulated + real patterns)

---

## 📊 Key Features

- Real-time tourist load forecasting with zone-level granularity
- AI-powered sustainable itinerary generation using Granite LLM
- Ecological zone carrying capacity enforcement with alerts
- Local artisan discovery and community linkage
- Impact dashboard with carbon footprint, water stress, and biodiversity indices
