import axios from 'axios'

const BASE = '/api'

const api = axios.create({
  baseURL: BASE,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
})

// ── Tourist Load Forecasting ──────────────────────────────────────────────────
export const forecastTouristLoad = (payload) =>
  api.post('/tourist-load/forecast', payload).then(r => r.data)

// ── Sustainable Itinerary ─────────────────────────────────────────────────────
export const generateItinerary = (payload) =>
  api.post('/itinerary/generate', payload).then(r => r.data)

// ── Ecological Carrying Capacity ──────────────────────────────────────────────
export const getAllZones = () =>
  api.get('/capacity/zones').then(r => r.data)

export const checkCapacity = (payload) =>
  api.post('/capacity/check', payload).then(r => r.data)

// ── Artisan & Community ───────────────────────────────────────────────────────
export const searchArtisans = (payload) =>
  api.post('/artisans/search', payload).then(r => r.data)

export const getAllArtisans = () =>
  api.get('/artisans/all').then(r => r.data)

// ── Dashboard ─────────────────────────────────────────────────────────────────
export const getDashboard = (payload = { period: 'current_month' }) =>
  api.post('/dashboard/report', payload).then(r => r.data)

export const getQuickDashboard = () =>
  api.get('/dashboard/quick').then(r => r.data)

// ── AI Command Bar ────────────────────────────────────────────────────────────
export const askAI = (payload) =>
  api.post('/ai/ask', payload).then(r => r.data)
