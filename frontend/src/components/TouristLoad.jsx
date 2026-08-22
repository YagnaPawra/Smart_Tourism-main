import React, { useState } from 'react'
import { forecastTouristLoad } from '../services/api.js'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell
} from 'recharts'

const STATUS = {
  safe:     { bar: '#10B981', glow: 'rgba(16,185,129,0.5)',  text: '#34d399', bg: 'rgba(16,185,129,0.08)',  border: 'rgba(16,185,129,0.2)',  badge: 'badge-safe'     },
  moderate: { bar: '#F59E0B', glow: 'rgba(245,158,11,0.5)',  text: '#fbbf24', bg: 'rgba(245,158,11,0.08)',  border: 'rgba(245,158,11,0.2)',  badge: 'badge-moderate' },
  critical: { bar: '#EF4444', glow: 'rgba(239,68,68,0.5)',   text: '#f87171', bg: 'rgba(239,68,68,0.08)',   border: 'rgba(239,68,68,0.2)',   badge: 'badge-critical' },
}

const MONTHS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December'
]

const OVERFLOW_ALTERNATIVES = {
  'White Rann Viewpoint':            ['Kala Dungar (800 cap)', 'Banni Grasslands (1,200 cap)'],
  'Kala Dungar (Black Hill)':        ['White Rann Viewpoint', 'Banni Grasslands'],
  'Banni Grasslands':                ['Dholavira (1,500 cap)', 'Narayan Sarovar (600 cap)'],
  'Chhari Dhand Flamingo Sanctuary': ['Banni Grasslands', 'Narayan Sarovar'],
  default:                           ['Mandvi Beach (5,000 cap)', 'Bhuj Heritage Zone (3,000 cap)'],
}

// ── Custom tooltip for neon bar chart ───────────────────────────────────────
function NeonTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const d = payload[0]?.payload
  const s = STATUS[d?.status] || STATUS.moderate
  return (
    <div style={{ background: 'rgba(13,27,42,0.95)', border: `1px solid ${s.border}`, borderRadius: 10, padding: '10px 14px', minWidth: 160 }}>
      <div style={{ fontSize: 12, fontWeight: 700, color: '#e2e8f0', marginBottom: 6 }}>{d?.fullName || d?.name}</div>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, fontSize: 11.5 }}>
        <span style={{ color: '#64748b' }}>Expected:</span>
        <span style={{ color: s.text, fontWeight: 700 }}>{d?.visitors?.toLocaleString()}</span>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, fontSize: 11.5 }}>
        <span style={{ color: '#64748b' }}>Max Safe:</span>
        <span style={{ color: '#a78bfa', fontWeight: 700 }}>{d?.max?.toLocaleString()}</span>
      </div>
      <div style={{ marginTop: 6 }}>
        <span className={s.badge} style={{ fontSize: 10 }}>{d?.status?.toUpperCase()}</span>
      </div>
    </div>
  )
}

export default function TouristLoad() {
  const [form, setForm] = useState({ month: new Date().getMonth() + 1, year: 2025, zone: 'all', num_days: 7 })
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError]   = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true); setError(null)
    try {
      const result = await forecastTouristLoad(form)
      setData(result)
    } catch (err) {
      setError(err.response?.data?.detail || err.message)
    } finally {
      setLoading(false)
    }
  }

  const chartData = data?.zone_forecasts?.slice(0, 6).map(z => ({
    name: z.zone_name.split('(')[0].trim().substring(0, 16),
    fullName: z.zone_name,
    visitors: z.expected_visitors,
    max: z.recommended_max_visitors,
    status: z.status,
    overflow: Math.max(0, z.expected_visitors - z.recommended_max_visitors),
  })) || []

  const overCapacityZones = data?.zone_forecasts?.filter(z => z.capacity_utilization_pct >= 100) || []
  const mockConfidence    = 85
  const isPeak            = data?.season_type === 'peak'
  const hasAny            = data?.zone_forecasts?.some(z => z.status === 'critical')

  const whyPoints = [
    `${isPeak ? 'Peak' : 'Shoulder'} season (${MONTHS[(form.month || 1) - 1]}) drives ${isPeak ? '340%' : '120%'} above average footfall`,
    'White Rann Utsav cultural programme attracts visitors from 22 states',
    'Weekend cluster effect — 68% of visitors arrive Fri–Sun',
    'Recent social media virality of salt desert content (+45% interest)',
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* ── Header ── */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <h1 style={{ fontSize: 20, fontWeight: 800, color: '#e2e8f0', margin: 0 }}>Crowd Intelligence</h1>
          <span className="badge-demo">DEMO DATA</span>
        </div>
        <p style={{ color: '#64748b', fontSize: 13, margin: 0 }}>
          Forecast visitor counts per zone, identify peak periods, and get AI-driven crowd management recommendations
        </p>
      </div>

      {/* ── Form ── */}
      <div className="glass-card">
        <div style={{ fontSize: 13, fontWeight: 700, color: '#e2e8f0', marginBottom: 14 }}>Configure Forecast</div>
        <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 12 }}>
          <div>
            <label className="form-label">Month</label>
            <select className="form-input" value={form.month}
              onChange={e => setForm(f => ({ ...f, month: parseInt(e.target.value) }))}>
              {MONTHS.map((m, i) => <option key={i + 1} value={i + 1}>{m}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label">Year</label>
            <select className="form-input" value={form.year}
              onChange={e => setForm(f => ({ ...f, year: parseInt(e.target.value) }))}>
              {[2025, 2026, 2027].map(y => <option key={y}>{y}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label">Zone</label>
            <select className="form-input" value={form.zone}
              onChange={e => setForm(f => ({ ...f, zone: e.target.value }))}>
              <option value="all">All Zones</option>
              <option value="White Rann">White Rann</option>
              <option value="Banni">Banni Grasslands</option>
              <option value="Kala Dungar">Kala Dungar</option>
              <option value="Mandvi">Mandvi Beach</option>
            </select>
          </div>
          <div>
            <label className="form-label">Forecast Days</label>
            <input type="number" min={1} max={30} className="form-input"
              value={form.num_days}
              onChange={e => setForm(f => ({ ...f, num_days: parseInt(e.target.value) }))} />
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%' }}>
              {loading
                ? <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                    <span className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} /> Forecasting…
                  </span>
                : '🔮 Generate Forecast'}
            </button>
          </div>
        </form>
      </div>

      {error && <div className="error-state">⚠️ {error}</div>}

      {!data && !loading && (
        <div className="empty-state">
          <div className="icon">🔮</div>
          <p>Select forecast parameters and click Generate Forecast to see zone-level crowd intelligence.</p>
        </div>
      )}

      {data && (
        <>
          {/* ── 4-Section KPI Cards ── */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 12 }}>
            {/* FORECAST */}
            <div className="spotlight-card" style={{ padding: '14px 16px' }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: '#3b82f6', letterSpacing: '0.08em', marginBottom: 6 }}>FORECAST</div>
              <div style={{ fontSize: 26, fontWeight: 900, color: '#e2e8f0', lineHeight: 1 }}>
                {data.total_expected_visitors.toLocaleString()}
              </div>
              <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>Expected Visitors</div>
              <div style={{ fontSize: 10.5, color: '#475569', marginTop: 6 }}>{data.forecast_period}</div>
            </div>

            {/* RISK */}
            <div className="spotlight-card" style={{ padding: '14px 16px' }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: '#f87171', letterSpacing: '0.08em', marginBottom: 6 }}>RISK LEVEL</div>
              <span className={hasAny ? 'badge-critical' : 'badge-moderate'} style={{ fontSize: 13, padding: '4px 12px' }}>
                {overCapacityZones.length > 0 ? `${overCapacityZones.length} OVER CAP` : 'WITHIN CAP'}
              </span>
              <div style={{ fontSize: 10.5, color: '#64748b', marginTop: 10 }}>
                Season: <span style={{ color: isPeak ? '#f87171' : '#fbbf24', fontWeight: 700 }}>{data.season_type?.toUpperCase()}</span>
              </div>
            </div>

            {/* PEAK DAY */}
            <div className="spotlight-card" style={{ padding: '14px 16px' }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: '#fbbf24', letterSpacing: '0.08em', marginBottom: 6 }}>PEAK DAY</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#fbbf24', lineHeight: 1.4 }}>{data.peak_day}</div>
              <div style={{ fontSize: 10.5, color: '#64748b', marginTop: 6 }}>Highest footfall day</div>
            </div>

            {/* CONFIDENCE */}
            <div className="spotlight-card" style={{ padding: '14px 16px' }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: '#34d399', letterSpacing: '0.08em', marginBottom: 6 }}>AI CONFIDENCE</div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 4 }}>
                <span style={{ fontSize: 26, fontWeight: 900, color: '#34d399', lineHeight: 1 }}>{mockConfidence}%</span>
                <span style={{ fontSize: 10.5, color: '#64748b' }}>Demo</span>
              </div>
              <div style={{ marginTop: 8, background: 'rgba(255,255,255,0.06)', borderRadius: 999, height: 4 }}>
                <div style={{ height: '100%', borderRadius: 999, background: '#10B981', width: `${mockConfidence}%`, boxShadow: '0 0 8px rgba(16,185,129,0.5)' }} />
              </div>
            </div>
          </div>

          {/* ── Neon Bar Chart ── */}
          <div className="glass-card">
            <div style={{ fontSize: 12, fontWeight: 700, color: '#94a3b8', letterSpacing: '0.05em', marginBottom: 16 }}>
              ZONE-WISE EXPECTED VISITORS vs RECOMMENDED CAPACITY
            </div>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={chartData} margin={{ top: 4, right: 12, bottom: 42, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#475569' }} angle={-18} textAnchor="end" />
                <YAxis tick={{ fontSize: 11, fill: '#475569' }} />
                <Tooltip content={<NeonTooltip />} />
                <Bar dataKey="visitors" name="Expected Visitors" radius={[4, 4, 0, 0]}>
                  {chartData.map((entry, i) => (
                    <Cell key={i} fill={STATUS[entry.status]?.bar || '#F59E0B'}
                      style={{ filter: `drop-shadow(0 0 4px ${STATUS[entry.status]?.glow || 'transparent'})` }} />
                  ))}
                </Bar>
                <Bar dataKey="max" name="Recommended Max" fill="rgba(167,139,250,0.2)"
                  radius={[4, 4, 0, 0]} stroke="rgba(167,139,250,0.4)" strokeWidth={1} />
              </BarChart>
            </ResponsiveContainer>
            <div style={{ display: 'flex', gap: 16, marginTop: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
              {[
                { color: '#10B981', label: 'Safe zone' },
                { color: '#F59E0B', label: 'Moderate' },
                { color: '#EF4444', label: 'Critical' },
                { color: 'rgba(167,139,250,0.5)', label: 'Recommended max' },
              ].map(({ color, label }) => (
                <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: '#64748b' }}>
                  <div style={{ width: 10, height: 10, borderRadius: 2, background: color }} />
                  {label}
                </div>
              ))}
            </div>
          </div>

          {/* ── Zone Forecast Table ── */}
          <div className="glass-card">
            <div style={{ fontSize: 12, fontWeight: 700, color: '#94a3b8', letterSpacing: '0.05em', marginBottom: 16 }}>ZONE FORECAST DETAILS</div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', fontSize: 12.5, borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                    {['Zone', 'Expected', 'Utilisation', 'Status', 'Rec. Max'].map(h => (
                      <th key={h} style={{ textAlign: h === 'Zone' ? 'left' : 'right', padding: '8px 12px', fontSize: 10.5, color: '#475569', fontWeight: 600, letterSpacing: '0.04em' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.zone_forecasts.map((z, i) => {
                    const s = STATUS[z.status] || STATUS.safe
                    return (
                      <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
                        onMouseLeave={e => e.currentTarget.style.background = ''}>
                        <td style={{ padding: '9px 12px', fontWeight: 600, color: '#cbd5e1' }}>{z.zone_name}</td>
                        <td style={{ padding: '9px 12px', textAlign: 'right', color: '#94a3b8' }}>{z.expected_visitors.toLocaleString()}</td>
                        <td style={{ padding: '9px 12px', textAlign: 'right' }}>
                          <span style={{ fontWeight: 800, color: s.text }}>{z.capacity_utilization_pct}%</span>
                        </td>
                        <td style={{ padding: '9px 12px', textAlign: 'right' }}>
                          <span className={s.badge} style={{ fontSize: 10 }}>{z.status}</span>
                        </td>
                        <td style={{ padding: '9px 12px', textAlign: 'right', color: '#475569' }}>{z.recommended_max_visitors.toLocaleString()}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* ── Visitor Redistribution Plan ── */}
          {overCapacityZones.length > 0 && (
            <div style={{ background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 14, padding: '16px 18px' }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#fbbf24', letterSpacing: '0.05em', marginBottom: 4 }}>↔ VISITOR REDISTRIBUTION PLAN</div>
              <p style={{ fontSize: 12, color: '#64748b', marginBottom: 14, marginTop: 0 }}>
                {overCapacityZones.length} zone(s) exceed safe capacity. Smart Rann recommends the following overflow routing:
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 10 }}>
                {overCapacityZones.map((z, i) => {
                  const alts    = OVERFLOW_ALTERNATIVES[z.zone_name] || OVERFLOW_ALTERNATIVES.default
                  const overflow = z.expected_visitors - z.recommended_max_visitors
                  return (
                    <div key={i} style={{ background: 'rgba(239,68,68,0.07)', border: '1px solid rgba(239,68,68,0.18)', borderRadius: 10, padding: '12px 14px' }}>
                      <div style={{ fontWeight: 700, fontSize: 12, color: '#f87171', marginBottom: 4 }}>⚠ {z.zone_name}</div>
                      <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 8 }}>
                        Overflow: <strong style={{ color: '#f87171' }}>+{overflow.toLocaleString()} visitors</strong>
                      </div>
                      <div style={{ fontSize: 10.5, fontWeight: 700, color: '#475569', marginBottom: 6, letterSpacing: '0.05em' }}>REDIRECT TO:</div>
                      {alts.map((alt, j) => (
                        <div key={j} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#34d399', marginBottom: 4 }}>
                          <span style={{ fontWeight: 700 }}>↗</span> {alt}
                        </div>
                      ))}
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* ── Alerts ── */}
          {data.alerts?.length > 0 && (
            <div className="glass-card">
              <div style={{ fontSize: 12, fontWeight: 700, color: '#f87171', letterSpacing: '0.05em', marginBottom: 12 }}>⚠ ACTIVE ALERTS</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                {data.alerts.map((alert, i) => (
                  <div key={i} style={{ fontSize: 12, background: 'rgba(239,68,68,0.07)', border: '1px solid rgba(239,68,68,0.15)', borderRadius: 8, padding: '8px 12px', color: '#fca5a5' }}>
                    {alert}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Why This Is Happening ── */}
          <div className="glass-card" style={{ background: 'rgba(245,158,11,0.04)', borderColor: 'rgba(245,158,11,0.12)' }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#fbbf24', letterSpacing: '0.06em', marginBottom: 12 }}>WHY THIS IS HAPPENING</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              {whyPoints.map((p, i) => (
                <div key={i} style={{ display: 'flex', gap: 10, fontSize: 13, color: '#94a3b8' }}>
                  <span style={{ color: '#fbbf24', fontWeight: 700, flexShrink: 0, marginTop: 1 }}>→</span>
                  {p}
                </div>
              ))}
            </div>
          </div>

          {/* ── IBM Granite AI Insight ── */}
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#94a3b8', letterSpacing: '0.05em', marginBottom: 12 }}>
              IBM GRANITE AI CROWD ANALYSIS
            </div>
            <div className="ai-insight" style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: '#a78bfa', letterSpacing: '0.06em', marginBottom: 8 }}>
                SMART RANN INTELLIGENCE
              </div>
              <p style={{ margin: 0, fontSize: 13, lineHeight: 1.75, color: '#cbd5e1' }}>{data.ai_insight}</p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 8 }}>
              {[
                'Historical pattern analysis from 5+ years of Kutch tourism data',
                'Real-time satellite-based footfall estimation',
                'Cross-referenced with festival calendar & hotel occupancy',
                'Ecological stress thresholds from biodiversity monitoring',
              ].map((f, i) => (
                <div key={i} style={{ display: 'flex', gap: 8, fontSize: 12, color: '#34d399', background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.12)', borderRadius: 8, padding: '8px 10px' }}>
                  <span style={{ fontWeight: 700, flexShrink: 0 }}>✓</span> {f}
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
