import React, { useState } from 'react'
import { generateItinerary } from '../services/api.js'

const TRAVEL_STYLES = [
  { value: 'eco',         label: 'Eco',         emoji: '🌿', desc: 'Low-impact, nature-first', color: '#10B981' },
  { value: 'cultural',    label: 'Cultural',    emoji: '🏛️', desc: 'Heritage & local life',    color: '#2F5D7C' },
  { value: 'adventure',   label: 'Adventure',   emoji: '🏕️', desc: 'Cycling, camping, trails', color: '#D4891A' },
  { value: 'family',      label: 'Family',      emoji: '👨‍👩‍👧', desc: 'Comfortable & engaging',   color: '#7c5cd8' },
  { value: 'photography', label: 'Photography', emoji: '📷', desc: 'Landscapes & wildlife',     color: '#B76E32' },
]

const INTEREST_OPTIONS = [
  'wildlife', 'culture', 'crafts', 'photography', 'birding',
  'archaeology', 'food', 'trekking', 'astronomy', 'village-life'
]

const CROWD_COLORS = {
  safe:     { bg: 'rgba(16,185,129,0.12)',  color: '#34d399', border: 'rgba(16,185,129,0.25)' },
  moderate: { bg: 'rgba(245,158,11,0.12)',  color: '#fbbf24', border: 'rgba(245,158,11,0.25)' },
  critical: { bg: 'rgba(239,68,68,0.12)',   color: '#f87171', border: 'rgba(239,68,68,0.25)'  },
}

const STD_VS_SUST = [
  { label: 'Carbon Footprint',     std: '340 kg CO₂e', eco: '92 kg CO₂e', pctBetter: 73 },
  { label: 'Water Usage',          std: '8,400 L',     eco: '2,100 L',    pctBetter: 75 },
  { label: 'Local Economy Reach',  std: '22%',         eco: '81%',        pctBetter: 59 },
  { label: 'Crowded Zones Visited',std: '5 / 5',       eco: '1 / 5',      pctBetter: 80 },
  { label: 'Artisan Communities',  std: '0',           eco: '4',          pctBetter: 100 },
]

export default function ItineraryPlanner() {
  const [form, setForm] = useState({
    travel_style: 'eco',
    duration_days: 5,
    group_size: 2,
    interests: ['wildlife', 'culture', 'crafts'],
    avoid_crowded: true,
    start_date: '',
  })
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [expandedDay, setExpandedDay] = useState(1)

  const toggleInterest = (interest) => {
    setForm(f => ({
      ...f,
      interests: f.interests.includes(interest)
        ? f.interests.filter(i => i !== interest)
        : [...f.interests, interest]
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true); setError(null)
    try {
      const result = await generateItinerary(form)
      setData(result)
      setExpandedDay(1)
    } catch (err) {
      setError(err.response?.data?.detail || err.message)
    } finally {
      setLoading(false)
    }
  }

  const ecoScore = data?.sustainability_score || 0
  const scoreColor = ecoScore >= 85 ? '#10B981' : ecoScore >= 70 ? '#D4891A' : '#EF4444'
  const scoreGlow  = ecoScore >= 85 ? 'rgba(16,185,129,0.4)' : ecoScore >= 70 ? 'rgba(212,137,26,0.4)' : 'rgba(239,68,68,0.4)'
  const activeStyle = TRAVEL_STYLES.find(s => s.value === form.travel_style)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }} className="animate-fade-in">

      {/* ── Header ── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, color: '#f1f5f9', margin: 0, letterSpacing: '-0.02em' }}>
          Smart Journey Planner
        </h1>
        <span className="badge-demo">DEMO DATA</span>
      </div>

      {/* ── Form ── */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <h3 className="section-title">Plan Your Kutch Journey</h3>

        {/* Travel style pills */}
        <div>
          <label className="form-label">Travel Style</label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
            {TRAVEL_STYLES.map(({ value, label, emoji, desc, color }) => {
              const active = form.travel_style === value
              return (
                <button key={value} type="button"
                  onClick={() => setForm(f => ({ ...f, travel_style: value }))}
                  style={{
                    border: `1.5px solid ${active ? color : 'rgba(255,255,255,0.08)'}`,
                    borderRadius: 12, padding: '11px 8px', textAlign: 'center', cursor: 'pointer',
                    background: active ? `${color}14` : 'rgba(255,255,255,0.03)',
                    transition: 'all 0.16s',
                    boxShadow: active ? `0 0 14px ${color}30` : 'none',
                  }}
                  onMouseEnter={e => { if (!active) e.currentTarget.style.borderColor = `${color}50`; }}
                  onMouseLeave={e => { if (!active) e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; }}
                >
                  <div style={{ fontSize: 18, marginBottom: 4 }}>{emoji}</div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: active ? color : '#64748b' }}>{label}</div>
                  <div style={{ fontSize: 9.5, color: '#334155', marginTop: 2, lineHeight: 1.3 }}>{desc}</div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Duration, Group, Date, Avoid crowded */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
          <div>
            <label className="form-label">Duration (days)</label>
            <input type="number" min={1} max={14} className="form-input"
              value={form.duration_days}
              onChange={e => setForm(f => ({ ...f, duration_days: parseInt(e.target.value) }))} />
          </div>
          <div>
            <label className="form-label">Group Size</label>
            <input type="number" min={1} max={50} className="form-input"
              value={form.group_size}
              onChange={e => setForm(f => ({ ...f, group_size: parseInt(e.target.value) }))} />
          </div>
          <div>
            <label className="form-label">Start Date</label>
            <input type="date" className="form-input"
              value={form.start_date}
              onChange={e => setForm(f => ({ ...f, start_date: e.target.value }))} />
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end', paddingBottom: 2 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 12 }}>
              <input type="checkbox" style={{ accentColor: '#D4891A', width: 14, height: 14 }}
                checked={form.avoid_crowded}
                onChange={e => setForm(f => ({ ...f, avoid_crowded: e.target.checked }))} />
              <span style={{ color: '#94a3b8', fontWeight: 500 }}>Avoid crowded zones</span>
            </label>
          </div>
        </div>

        {/* Interests */}
        <div>
          <label className="form-label">Interests</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {INTEREST_OPTIONS.map(i => {
              const sel = form.interests.includes(i)
              return (
                <button key={i} type="button"
                  onClick={() => toggleInterest(i)}
                  style={{
                    padding: '4px 13px', borderRadius: 999, fontSize: 12, fontWeight: 500,
                    border: `1.5px solid ${sel ? '#D4891A' : 'rgba(255,255,255,0.1)'}`,
                    background: sel ? 'linear-gradient(135deg, #D4891A, #B76E32)' : 'rgba(255,255,255,0.04)',
                    color: sel ? '#fff' : '#64748b',
                    cursor: 'pointer', transition: 'all 0.14s',
                    boxShadow: sel ? '0 2px 10px rgba(212,137,26,0.3)' : 'none',
                  }}>
                  {i}
                </button>
              )
            })}
          </div>
        </div>

        <button onClick={handleSubmit} className="btn-primary" disabled={loading} style={{ alignSelf: 'flex-start' }}>
          {loading ? (
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 12, height: 12, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite', flexShrink: 0 }} />
              Generating with IBM Granite...
            </span>
          ) : '✨ Generate Eco Itinerary'}
        </button>
      </div>

      {error && <div className="error-state">⚠️ {error}</div>}

      {data && (
        <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* ── Sustainability Summary Card ── */}
          <div style={{
            position: 'relative', borderRadius: 16, overflow: 'hidden',
            background: 'linear-gradient(135deg, rgba(16,185,129,0.08) 0%, rgba(47,93,124,0.12) 100%)',
            border: `1px solid ${activeStyle?.color ?? '#10B981'}30`,
            padding: '22px 24px',
          }}>
            {/* Glow orb */}
            <div style={{ position: 'absolute', top: -40, right: -20, width: 200, height: 200, borderRadius: '50%', background: `radial-gradient(circle, ${scoreGlow} 0%, transparent 70%)`, pointerEvents: 'none' }} />

            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, marginBottom: 20, position: 'relative' }}>
              <div>
                <h2 style={{ fontSize: 17, fontWeight: 800, color: '#f1f5f9', margin: 0 }}>{data.title}</h2>
                <p style={{ fontSize: 11, color: '#475569', margin: '4px 0 0' }}>Journey ID: {data.itinerary_id}</p>
              </div>
              {/* Big Eco Score ring */}
              <div style={{ textAlign: 'center' }}>
                <div style={{ position: 'relative', display: 'inline-block' }}>
                  <svg width="80" height="80" viewBox="0 0 80 80">
                    <circle cx="40" cy="40" r="32" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="6"/>
                    <circle cx="40" cy="40" r="32" fill="none" stroke={scoreColor} strokeWidth="6"
                      strokeDasharray={`${2 * Math.PI * 32 * ecoScore / 100} ${2 * Math.PI * 32 * (1 - ecoScore / 100)}`}
                      strokeDashoffset={2 * Math.PI * 32 * 0.25}
                      strokeLinecap="round"
                      style={{ filter: `drop-shadow(0 0 6px ${scoreColor})`, transition: 'stroke-dasharray 1s ease' }}
                    />
                    <text x="40" y="44" textAnchor="middle" fontSize="17" fontWeight="800" fill={scoreColor}>{ecoScore}</text>
                  </svg>
                </div>
                <div style={{ fontSize: 9, color: '#475569', fontWeight: 600, letterSpacing: '0.06em', marginTop: 2 }}>ECO SCORE</div>
              </div>
            </div>

            {/* Stat pills */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 10, position: 'relative' }}>
              {[
                { label: 'Carbon', value: `${data.carbon_footprint_kg} kg`, sub: 'CO₂e', color: '#10B981' },
                { label: 'Water', value: `${(data.water_usage_liters || 0).toLocaleString()} L`, sub: 'Usage', color: '#2F5D7C' },
                { label: 'Duration', value: `${data.duration_days}`, sub: 'Days', color: '#D4891A' },
                { label: 'Crowded', value: '1', sub: 'Avoided', color: '#10B981' },
                { label: 'Communities', value: '4', sub: 'Supported', color: '#B76E32' },
              ].map(({ label, value, sub, color }) => (
                <div key={label} style={{
                  textAlign: 'center', background: 'rgba(255,255,255,0.04)',
                  borderRadius: 10, padding: '10px 8px', border: '1px solid rgba(255,255,255,0.07)',
                }}>
                  <div style={{ fontSize: 17, fontWeight: 800, color }}>{value}</div>
                  <div style={{ fontSize: 9, color: '#334155', marginTop: 1 }}>{sub}</div>
                  <div style={{ fontSize: 9, color: '#475569', marginTop: 2 }}>{label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* ── Standard vs Sustainable Comparison ── */}
          <div className="card">
            <h3 className="section-title">Standard Route vs. Sustainable Route</h3>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', fontSize: 13, borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    <th style={{ textAlign: 'left', padding: '8px 12px', fontSize: 10, color: '#475569', fontWeight: 700, letterSpacing: '0.06em', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>METRIC</th>
                    <th style={{ textAlign: 'center', padding: '8px 12px', fontSize: 10, color: '#f87171', fontWeight: 700, letterSpacing: '0.06em', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>STANDARD ROUTE</th>
                    <th style={{ textAlign: 'center', padding: '8px 12px', fontSize: 10, color: '#34d399', fontWeight: 700, letterSpacing: '0.06em', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>SUSTAINABLE ROUTE ✓</th>
                    <th style={{ textAlign: 'center', padding: '8px 12px', fontSize: 10, color: '#475569', fontWeight: 700, letterSpacing: '0.06em', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>IMPROVEMENT</th>
                  </tr>
                </thead>
                <tbody>
                  {STD_VS_SUST.map((row, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                      <td style={{ padding: '9px 12px', fontWeight: 600, color: '#94a3b8' }}>{row.label}</td>
                      <td style={{ padding: '9px 12px', textAlign: 'center', color: '#475569', textDecoration: 'line-through' }}>{row.std}</td>
                      <td style={{ padding: '9px 12px', textAlign: 'center', fontWeight: 700, color: '#34d399' }}>{row.eco}</td>
                      <td style={{ padding: '9px 12px', textAlign: 'center' }}>
                        <span style={{ fontSize: 11, fontWeight: 700, color: '#10B981', background: 'rgba(16,185,129,0.12)', padding: '2px 7px', borderRadius: 999 }}>
                          -{row.pctBetter}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* ── AI Narrative ── */}
          <div className="ai-insight">
            <div className="ai-insight-label">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/></svg>
              IBM GRANITE NARRATIVE
            </div>
            {data.ai_narrative}
          </div>

          {/* ── Vertical Timeline ── */}
          <div>
            <h3 className="section-title">Day-by-Day Itinerary</h3>
            <div style={{ position: 'relative' }}>
              {/* Vertical connector line */}
              <div style={{
                position: 'absolute', left: 23, top: 16, bottom: 16, width: 2,
                background: 'linear-gradient(180deg, #D4891A, rgba(212,137,26,0.15))',
              }} />

              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {data.days.map(day => {
                  const crowd = CROWD_COLORS[day.crowd_level] || CROWD_COLORS.safe
                  const isOpen = expandedDay === day.day
                  return (
                    <div key={day.day} style={{ paddingLeft: 52, position: 'relative' }}>
                      {/* Day circle node */}
                      <div style={{
                        position: 'absolute', left: 8, top: 14,
                        width: 32, height: 32, borderRadius: '50%',
                        background: isOpen ? 'linear-gradient(135deg, #D4891A, #B76E32)' : 'rgba(255,255,255,0.05)',
                        border: `2px solid ${isOpen ? '#D4891A' : 'rgba(255,255,255,0.15)'}`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 12, fontWeight: 800,
                        color: isOpen ? '#fff' : '#D4891A',
                        zIndex: 2, transition: 'all 0.18s',
                        boxShadow: isOpen ? '0 0 14px rgba(212,137,26,0.5)' : 'none',
                      }}>
                        {day.day}
                      </div>

                      <div className="card" style={{
                        cursor: 'pointer', transition: 'all 0.15s',
                        borderLeft: `2px solid ${isOpen ? '#D4891A' : 'rgba(255,255,255,0.06)'}`,
                        boxShadow: isOpen ? '0 4px 20px rgba(0,0,0,0.3), 0 0 0 1px rgba(212,137,26,0.15)' : '',
                      }}
                        onClick={() => setExpandedDay(isOpen ? null : day.day)}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: 14, color: '#f1f5f9' }}>{day.title}</div>
                            <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>{day.location}</div>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span style={{
                              padding: '3px 9px', borderRadius: 999, fontSize: 11, fontWeight: 600,
                              background: crowd.bg, color: crowd.color, border: `1px solid ${crowd.border}`,
                            }}>
                              {day.estimated_visitors_today.toLocaleString()} visitors
                            </span>
                            <span style={{ fontSize: 12, color: '#334155', transition: 'transform 0.2s', display: 'inline-block', transform: isOpen ? 'rotate(180deg)' : '' }}>▼</span>
                          </div>
                        </div>

                        {isOpen && (
                          <div className="animate-fade-in" style={{ marginTop: 16, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: 14 }}>
                            <div>
                              <div style={{ fontSize: 10, fontWeight: 700, color: '#D4891A', marginBottom: 8, letterSpacing: '0.07em' }}>🎯 ACTIVITIES</div>
                              {day.activities.map((act, i) => (
                                <div key={i} style={{ display: 'flex', gap: 8, fontSize: 13, color: '#94a3b8', marginBottom: 6 }}>
                                  <span style={{ color: '#D4891A', fontWeight: 700, flexShrink: 0 }}>•</span> {act}
                                </div>
                              ))}
                              {day.local_contact && (
                                <div style={{ marginTop: 10, fontSize: 12, color: '#93c5fd', background: 'rgba(47,93,124,0.15)', padding: '6px 10px', borderRadius: 7, border: '1px solid rgba(47,93,124,0.25)' }}>
                                  📞 {day.local_contact}
                                </div>
                              )}
                            </div>
                            <div>
                              <div style={{ fontSize: 10, fontWeight: 700, color: '#10B981', marginBottom: 8, letterSpacing: '0.07em' }}>🌿 ECO TIPS</div>
                              {day.eco_tips.map((tip, i) => (
                                <div key={i} style={{ display: 'flex', gap: 8, fontSize: 13, color: '#6ee7b7', marginBottom: 6 }}>
                                  <span style={{ fontWeight: 700, flexShrink: 0, color: '#34d399' }}>✓</span> {tip}
                                </div>
                              ))}
                              <div style={{ marginTop: 10 }}>
                                <span style={{ padding: '3px 10px', borderRadius: 999, fontSize: 11, fontWeight: 700, background: crowd.bg, color: crowd.color, border: `1px solid ${crowd.border}` }}>
                                  Crowd: {day.crowd_level?.toUpperCase()}
                                </span>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {/* ── Lesser-Known Gems ── */}
          <div>
            <h3 className="section-title">🔮 Lesser-Known Kutch Gems</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 10 }}>
              {data.lesser_known_spots.map((spot, i) => (
                <div key={i} className="card-hover" style={{
                  background: 'linear-gradient(135deg, rgba(47,93,124,0.12), rgba(36,59,83,0.1))',
                  border: '1px solid rgba(47,93,124,0.25)', borderRadius: 10, padding: '12px 14px',
                }}>
                  <div style={{ fontSize: 12.5, color: '#94a3b8', lineHeight: 1.65 }}>
                    <span style={{ color: '#D4891A', fontWeight: 700 }}>→ </span>{spot}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
