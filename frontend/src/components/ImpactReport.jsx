import React, { useState } from 'react'
import { getDashboard } from '../services/api.js'
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer
} from 'recharts'

const PERIOD_OPTIONS = [
  { value: 'current_month', label: 'Current Month' },
  { value: 'last_30_days',  label: 'Last 30 Days'  },
  { value: 'ytd',           label: 'Year-to-Date'  },
]

const STATUS_COLORS = { good: '#10B981', warning: '#F59E0B', critical: '#EF4444' }
const STATUS_GLOW   = { good: 'rgba(16,185,129,0.4)', warning: 'rgba(245,158,11,0.4)', critical: 'rgba(239,68,68,0.4)' }

const TABS = [
  { id: 'environmental', label: 'Environmental'          },
  { id: 'community',     label: 'Community & Economic'   },
  { id: 'pressure',      label: 'Tourism Pressure'       },
  { id: 'performance',   label: 'Sustainability Score'   },
  { id: 'actions',       label: 'Priority Actions'       },
]

const PRIORITY_ACTIONS = [
  {
    n: 1, color: '#EF4444', title: 'Implement Timed-Entry at White Rann',
    desc: 'White Rann Viewpoint is at 118% capacity. Restrict entry to 6–9 AM and 4–6 PM slots. Estimated footfall reduction: 35%.',
    impact: 'High', urgency: 'Immediate',
  },
  {
    n: 2, color: '#F59E0B', title: 'Activate Visitor Redistribution Protocol',
    desc: 'Redirect 30% of overflow from White Rann to Banni Grasslands and Dholavira. Engage local guides for each route.',
    impact: 'High', urgency: '7 days',
  },
  {
    n: 3, color: '#3b82f6', title: 'Increase Community Homestay Promotion',
    desc: 'Only 22% of tourists currently use community homestays. Target 50% through OTA partnerships and QR-code discovery trails.',
    impact: 'Medium', urgency: '30 days',
  },
]

// ── Neon metric bar row ──────────────────────────────────────────────────────
function MetricBar({ label, value, unit, pct, status }) {
  const c = STATUS_COLORS[status] || '#F59E0B'
  const g = STATUS_GLOW[status]   || 'rgba(245,158,11,0.4)'
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
        <span style={{ fontSize: 12.5, color: '#94a3b8', fontWeight: 500 }}>{label}</span>
        <span style={{ fontSize: 13, fontWeight: 800, color: c }}>{typeof value === 'number' && value > 1000 ? value.toLocaleString() : value} {unit}</span>
      </div>
      <div className="neon-bar-track">
        <div className={`neon-bar-fill neon-bar-${status === 'good' ? 'safe' : status === 'warning' ? 'moderate' : 'critical'}`}
          style={{ width: `${Math.min(pct || 0, 100)}%`, boxShadow: `0 0 8px ${g}` }} />
      </div>
    </div>
  )
}

export default function ImpactReport() {
  const [period, setPeriod]       = useState('current_month')
  const [data, setData]           = useState(null)
  const [loading, setLoading]     = useState(false)
  const [error, setError]         = useState(null)
  const [activeTab, setActiveTab] = useState('environmental')

  const handleGenerate = async () => {
    setLoading(true); setError(null)
    try {
      const result = await getDashboard({ period })
      setData(result)
      setActiveTab('environmental')
    } catch (err) {
      setError(err.response?.data?.detail || err.message)
    } finally {
      setLoading(false)
    }
  }

  const radarData = data ? [
    { metric: 'Eco Score',    value: data.sustainable_tourists_pct,                               fullMark: 100 },
    { metric: 'Biodiversity', value: data.biodiversity_health_score * 10,                         fullMark: 100 },
    { metric: 'Employment',   value: Math.min((data.local_employment_count / 20000) * 100, 100),  fullMark: 100 },
    { metric: 'Carbon Saved', value: Math.min((data.carbon_saved_tonnes / 50) * 100, 100),        fullMark: 100 },
    { metric: 'Zone Safety',  value: Math.max(100 - (data.zones_at_capacity / 12) * 100, 0),      fullMark: 100 },
    { metric: 'Water Health', value: Math.max(100 - (data.water_stress_index * 10), 0),           fullMark: 100 },
  ] : []

  const envMetrics  = data?.key_metrics?.filter(m => ['Water','Biodiversity','Carbon','Zone','Eco'].some(k => m.metric_name.includes(k))) || []
  const commMetrics = data?.key_metrics?.filter(m => ['Employment','Revenue','Artisan','Community','Sustainable'].some(k => m.metric_name.includes(k))) || []

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* ── Header ── */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <h1 style={{ fontSize: 20, fontWeight: 800, color: '#e2e8f0', margin: 0 }}>Sustainability Impact</h1>
          <span className="badge-demo">DEMO DATA</span>
        </div>
        <p style={{ color: '#64748b', fontSize: 13, margin: 0 }}>
          Full tourism impact analytics — environmental, social, economic, and zone pressure
        </p>
      </div>

      {/* ── Controls ── */}
      <div className="glass-card">
        <div style={{ fontSize: 13, fontWeight: 700, color: '#e2e8f0', marginBottom: 14 }}>Generate Impact Report</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'flex-end' }}>
          <div>
            <label className="form-label">Reporting Period</label>
            <div style={{ display: 'flex', gap: 6 }}>
              {PERIOD_OPTIONS.map(p => (
                <button key={p.value} type="button" onClick={() => setPeriod(p.value)}
                  style={{
                    padding: '7px 14px', borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s',
                    border: `1.5px solid ${period === p.value ? 'rgba(245,158,11,0.5)' : 'rgba(255,255,255,0.08)'}`,
                    background: period === p.value ? 'rgba(245,158,11,0.15)' : 'rgba(255,255,255,0.04)',
                    color: period === p.value ? '#fbbf24' : '#64748b',
                    boxShadow: period === p.value ? '0 0 12px rgba(245,158,11,0.2)' : 'none',
                  }}>
                  {p.label}
                </button>
              ))}
            </div>
          </div>
          <button className="btn-primary" onClick={handleGenerate} disabled={loading}>
            {loading
              ? <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><span className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} /> Generating…</span>
              : '📊 Generate Report'}
          </button>
        </div>
      </div>

      {error && <div className="error-state">⚠️ {error}</div>}

      {!data && !loading && (
        <div className="empty-state">
          <div className="icon">📊</div>
          <p>Select a period and click Generate Report to see the full tourism impact analysis.</p>
        </div>
      )}

      {data && (
        <>
          {/* ── KPI Cards ── */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 12 }}>
            {[
              { label: 'Total Visitors',      value: data.total_visitors.toLocaleString(),              color: '#3b82f6' },
              { label: 'Revenue',             value: `₹${data.revenue_generated_crore_inr?.toFixed(1)} Cr`, color: '#10B981' },
              { label: 'Jobs Supported',      value: data.local_employment_count.toLocaleString(),      color: '#F59E0B' },
              { label: 'Sustainable %',       value: `${data.sustainable_tourists_pct}%`,               color: '#10B981' },
              { label: 'Water Stress',        value: `${data.water_stress_index}/10`,                   color: data.water_stress_index > 7 ? '#EF4444' : '#F59E0B' },
              { label: 'Biodiversity',        value: `${data.biodiversity_health_score}/10`,            color: data.biodiversity_health_score > 7 ? '#10B981' : '#F59E0B' },
            ].map(({ label, value, color }) => (
              <div key={label} className="spotlight-card" style={{ padding: '12px 14px' }}>
                <div style={{ fontSize: 20, fontWeight: 900, color, lineHeight: 1 }}>{value}</div>
                <div style={{ fontSize: 11, color: '#475569', marginTop: 5 }}>{label}</div>
              </div>
            ))}
          </div>

          {/* ── IBM Granite Executive Summary ── */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(15,23,42,0.95) 0%, rgba(30,27,75,0.9) 100%)',
            border: '1px solid rgba(167,139,250,0.25)', borderRadius: 16, padding: '20px 24px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
              <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(167,139,250,0.15)', border: '1px solid rgba(167,139,250,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>🤖</div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 800, color: '#E8C98A', letterSpacing: '0.06em' }}>IBM GRANITE EXECUTIVE SUMMARY</div>
                <div style={{ fontSize: 10.5, color: 'rgba(255,255,255,0.4)', marginTop: 1 }}>
                  AI-generated sustainability intelligence · {data.period} · {data.generated_at?.substring(0, 16)}
                </div>
              </div>
              <span className="badge-demo" style={{ marginLeft: 'auto', background: 'rgba(232,201,138,0.1)', color: '#E8C98A', borderColor: 'rgba(232,201,138,0.25)' }}>DEMO</span>
            </div>
            <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.8)', lineHeight: 1.8, margin: 0 }}>{data.ai_report}</p>
          </div>

          {/* ── Tab Navigator ── */}
          <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
            {/* Tab bar */}
            <div className="glass-tab-strip">
              {TABS.map(tab => (
                <button key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`glass-tab${activeTab === tab.id ? ' glass-tab-active' : ''}`}>
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div style={{ padding: '20px 22px' }}>

              {/* ── Environmental ── */}
              {activeTab === 'environmental' && (
                <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#475569', letterSpacing: '0.06em', marginBottom: 14 }}>SUSTAINABILITY DIMENSIONS</div>
                    <ResponsiveContainer width="100%" height={230}>
                      <RadarChart data={radarData}>
                        <PolarGrid stroke="rgba(255,255,255,0.06)" />
                        <PolarAngleAxis dataKey="metric" tick={{ fontSize: 10, fill: '#64748b' }} />
                        <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 9, fill: '#475569' }} />
                        <Radar name="Score" dataKey="value" stroke="#F59E0B" fill="#F59E0B" fillOpacity={0.18} strokeWidth={2} />
                      </RadarChart>
                    </ResponsiveContainer>
                    <div style={{ fontSize: 10.5, color: '#475569', textAlign: 'center', marginTop: 4 }}>
                      * All metrics normalised 0–100 for comparability
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#475569', letterSpacing: '0.06em', marginBottom: 14 }}>ENVIRONMENTAL METRICS</div>
                    {(envMetrics.length > 0 ? envMetrics : (data?.key_metrics || []).slice(0, 5)).map(m => (
                      <MetricBar key={m.metric_name} label={m.metric_name}
                        value={m.value} unit={m.unit}
                        pct={Math.min((m.value / 100) * 100, 100)}
                        status={m.status} />
                    ))}
                  </div>
                </div>
              )}

              {/* ── Community & Economic ── */}
              {activeTab === 'community' && (
                <div className="animate-fade-in">
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: 12, marginBottom: 20 }}>
                    {[
                      { label: 'Direct Employment',       value: Math.round(data.local_employment_count * 0.35).toLocaleString(), suffix: 'jobs',   color: '#F59E0B' },
                      { label: 'Indirect Employment',     value: Math.round(data.local_employment_count * 0.65).toLocaleString(), suffix: 'jobs',   color: '#3b82f6' },
                      { label: 'Artisan Families',        value: '3,200+',                                                         suffix: '',       color: '#F59E0B' },
                      { label: 'Tourism Revenue',         value: `₹${data.revenue_generated_crore_inr?.toFixed(1)} Cr`,           suffix: '',       color: '#10B981' },
                    ].map(({ label, value, suffix, color }) => (
                      <div key={label} className="spotlight-card" style={{ padding: '14px 16px' }}>
                        <div style={{ fontSize: 22, fontWeight: 900, color, lineHeight: 1 }}>{value} <span style={{ fontSize: 12, color: '#475569' }}>{suffix}</span></div>
                        <div style={{ fontSize: 11, color: '#64748b', marginTop: 6 }}>{label}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                    {(commMetrics.length > 0 ? commMetrics : data?.key_metrics || []).map(m => (
                      <div key={m.metric_name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '9px 13px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)', borderRadius: 8 }}>
                        <span style={{ fontSize: 12.5, color: '#94a3b8' }}>{m.metric_name}</span>
                        <span style={{ fontWeight: 700, color: STATUS_COLORS[m.status] || '#F59E0B', fontSize: 13 }}>
                          {typeof m.value === 'number' && m.value > 1000 ? m.value.toLocaleString() : m.value} {m.unit}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ── Tourism Pressure ── */}
              {activeTab === 'pressure' && (
                <div className="animate-fade-in">
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                    {[
                      {
                        label: 'ZONES AT/NEAR CAPACITY',
                        value: data.zones_at_capacity,
                        suffix: '/ 12 zones',
                        desc: 'Zones operating at or above safe capacity threshold',
                        pct: (data.zones_at_capacity / 12) * 100,
                        color: data.zones_at_capacity >= 4 ? '#EF4444' : '#F59E0B',
                        glow: data.zones_at_capacity >= 4 ? 'rgba(239,68,68,0.4)' : 'rgba(245,158,11,0.4)',
                      },
                      {
                        label: 'WATER STRESS INDEX',
                        value: data.water_stress_index,
                        suffix: '/ 10',
                        desc: 'Regional water table stress index (10 = extreme stress)',
                        pct: (data.water_stress_index / 10) * 100,
                        color: data.water_stress_index > 7 ? '#EF4444' : '#F59E0B',
                        glow: data.water_stress_index > 7 ? 'rgba(239,68,68,0.4)' : 'rgba(245,158,11,0.4)',
                      },
                    ].map(({ label, value, suffix, desc, pct, color, glow }) => (
                      <div key={label}>
                        <div style={{ fontSize: 11, fontWeight: 700, color: '#475569', letterSpacing: '0.06em', marginBottom: 12 }}>{label}</div>
                        <div style={{ fontSize: 36, fontWeight: 900, color, lineHeight: 1, marginBottom: 4 }}>
                          {value} <span style={{ fontSize: 14, color: '#475569', fontWeight: 500 }}>{suffix}</span>
                        </div>
                        <div style={{ fontSize: 12, color: '#64748b', marginBottom: 16, lineHeight: 1.5 }}>{desc}</div>
                        <div className="neon-bar-track" style={{ height: 8 }}>
                          <div style={{ height: '100%', borderRadius: 999, background: color, width: `${pct}%`, boxShadow: `0 0 10px ${glow}`, transition: 'width 0.6s' }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ── Sustainability Performance ── */}
              {activeTab === 'performance' && (
                <div className="animate-fade-in">
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#475569', letterSpacing: '0.06em', marginBottom: 6 }}>KEY METRICS NORMALISED 0–100</div>
                  <div style={{ fontSize: 11, color: '#475569', marginBottom: 16 }}>Higher is always better · values are proportional targets</div>
                  {radarData.map(r => {
                    const c = r.value >= 70 ? '#10B981' : r.value >= 40 ? '#F59E0B' : '#EF4444'
                    const g = r.value >= 70 ? 'rgba(16,185,129,0.4)' : r.value >= 40 ? 'rgba(245,158,11,0.4)' : 'rgba(239,68,68,0.4)'
                    return (
                      <div key={r.metric} style={{ marginBottom: 16 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                          <span style={{ fontSize: 13, color: '#94a3b8', fontWeight: 500 }}>{r.metric}</span>
                          <span style={{ fontSize: 14, fontWeight: 900, color: c }}>{Math.round(r.value)}/100</span>
                        </div>
                        <div className="neon-bar-track" style={{ height: 7 }}>
                          <div style={{ height: '100%', borderRadius: 999, background: c, width: `${r.value}%`, boxShadow: `0 0 10px ${g}`, transition: 'width 0.6s ease' }} />
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}

              {/* ── Priority Actions ── */}
              {activeTab === 'actions' && (
                <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div style={{ fontSize: 12, color: '#64748b', marginBottom: 2 }}>
                    IBM Granite–identified top 3 actions requiring immediate attention based on current data.
                  </div>
                  {PRIORITY_ACTIONS.map(a => (
                    <div key={a.n} style={{ display: 'flex', gap: 14, borderRadius: 12, border: `1px solid ${a.color}25`, padding: '16px 18px', background: `${a.color}08` }}>
                      <div style={{ width: 36, height: 36, borderRadius: '50%', background: a.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontWeight: 900, color: '#fff', flexShrink: 0, boxShadow: `0 0 12px ${a.color}60` }}>{a.n}</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, fontSize: 13.5, color: '#e2e8f0', marginBottom: 5 }}>{a.title}</div>
                        <div style={{ fontSize: 12.5, color: '#94a3b8', lineHeight: 1.65, marginBottom: 10 }}>{a.desc}</div>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <span style={{ padding: '2px 9px', borderRadius: 999, fontSize: 10.5, fontWeight: 700, background: `${a.color}18`, color: a.color, border: `1px solid ${a.color}30` }}>Impact: {a.impact}</span>
                          <span style={{ padding: '2px 9px', borderRadius: 999, fontSize: 10.5, fontWeight: 700, background: 'rgba(255,255,255,0.05)', color: '#64748b', border: '1px solid rgba(255,255,255,0.08)' }}>Timeline: {a.urgency}</span>
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Backend urgent actions */}
                  {data.urgent_actions?.length > 0 && (
                    <div style={{ marginTop: 4 }}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: '#475569', letterSpacing: '0.06em', marginBottom: 10 }}>URGENT CONSERVATION ACTIONS</div>
                      {data.urgent_actions.map((action, i) => (
                        <div key={i} style={{ fontSize: 12, background: 'rgba(239,68,68,0.07)', border: '1px solid rgba(239,68,68,0.15)', borderRadius: 8, padding: '8px 12px', marginBottom: 7, color: '#fca5a5' }}>
                          {action}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* ── Success / Impact Highlights ── */}
          {data.success_stories?.length > 0 && (
            <div className="glass-card">
              <div style={{ fontSize: 12, fontWeight: 700, color: '#34d399', letterSpacing: '0.05em', marginBottom: 14 }}>🏆 IMPACT HIGHLIGHTS</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 8 }}>
                {data.success_stories.map((story, i) => (
                  <div key={i} style={{ fontSize: 12, background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.15)', borderRadius: 8, padding: '8px 12px', color: '#6ee7b7', lineHeight: 1.5 }}>
                    {story}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div style={{ fontSize: 10.5, color: '#334155', textAlign: 'right' }}>
            Report generated: {data.generated_at} · Period: {data.period}
          </div>
        </>
      )}
    </div>
  )
}
