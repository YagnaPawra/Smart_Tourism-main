import React, { useEffect, useState } from 'react'
import { getAllZones, checkCapacity } from '../services/api.js'

const STATUS = {
  safe:     { bar: '#10B981', text: '#34d399', bg: 'rgba(16,185,129,0.08)',  border: 'rgba(16,185,129,0.2)',  badge: 'badge-safe',     glow: 'rgba(16,185,129,0.4)'  },
  moderate: { bar: '#F59E0B', text: '#fbbf24', bg: 'rgba(245,158,11,0.08)',  border: 'rgba(245,158,11,0.2)',  badge: 'badge-moderate', glow: 'rgba(245,158,11,0.4)'  },
  critical: { bar: '#EF4444', text: '#f87171', bg: 'rgba(239,68,68,0.08)',   border: 'rgba(239,68,68,0.2)',   badge: 'badge-critical', glow: 'rgba(239,68,68,0.4)'   },
  closed:   { bar: '#64748b', text: '#94a3b8', bg: 'rgba(100,116,139,0.06)', border: 'rgba(100,116,139,0.15)',badge: 'badge-closed',   glow: 'rgba(100,116,139,0.3)' },
}

// ── Neon SVG Arc Gauge ───────────────────────────────────────────────────────
function NeonGauge({ pct, status, size = 76 }) {
  const s = STATUS[status] || STATUS.safe
  const capped = Math.min(pct, 130)
  const normalized = Math.min(capped / 130, 1)
  const r = (size - 12) / 2
  const cx = size / 2, cy = size / 2
  const startDeg = 210, arcSpan = 240
  const toRad = d => (d * Math.PI) / 180
  const pt = d => ({ x: cx + r * Math.cos(toRad(d)), y: cy + r * Math.sin(toRad(d)) })
  const p1 = pt(startDeg), p2 = pt(startDeg + arcSpan)
  const p3 = pt(startDeg), p4 = pt(startDeg + arcSpan * normalized)
  const la1 = arcSpan > 180 ? 1 : 0
  const la2 = arcSpan * normalized > 180 ? 1 : 0
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ filter: `drop-shadow(0 0 ${pct > 100 ? 6 : 3}px ${s.bar})` }}>
      <defs>
        <linearGradient id={`g_${status}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={s.bar} stopOpacity="0.6"/>
          <stop offset="100%" stopColor={s.bar}/>
        </linearGradient>
      </defs>
      {/* Track */}
      <path d={`M ${p1.x} ${p1.y} A ${r} ${r} 0 ${la1} 1 ${p2.x} ${p2.y}`}
        fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="8" strokeLinecap="round"/>
      {/* Fill */}
      {normalized > 0 && (
        <path d={`M ${p3.x} ${p3.y} A ${r} ${r} 0 ${la2} 1 ${p4.x} ${p4.y}`}
          fill="none" stroke={`url(#g_${status})`} strokeWidth="8" strokeLinecap="round"/>
      )}
      {/* Label */}
      <text x={cx} y={cy + 5} textAnchor="middle" fontSize="12" fontWeight="800" fill={s.text}>
        {Math.min(Math.round(pct), 999)}%
      </text>
    </svg>
  )
}

function EnvRow({ label, pct, color }) {
  return (
    <div style={{ marginBottom: 8 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, marginBottom: 4 }}>
        <span style={{ color: '#64748b' }}>{label}</span>
        <span style={{ fontWeight: 700, color }}>{pct > 0 ? `-${pct}%` : '0%'}</span>
      </div>
      <div className="neon-bar-track" style={{ height: 4 }}>
        <div className="neon-bar-fill neon-bar-critical" style={{ width: `${Math.min(pct, 100)}%`, opacity: 0.7 }} />
      </div>
    </div>
  )
}

function NeonBar({ pct, status }) {
  const s = STATUS[status] || STATUS.safe
  const capped = Math.min(pct, 130)
  const overflowPct = pct > 100 ? Math.min(pct - 100, 30) : 0
  return (
    <div style={{ width: '100%', background: 'rgba(255,255,255,0.06)', borderRadius: 999, height: 5, overflow: 'visible', position: 'relative' }}>
      <div style={{ height: '100%', borderRadius: 999, background: s.bar, width: `${Math.min(capped, 100)}%`, boxShadow: `0 0 6px ${s.glow}` }} />
      {overflowPct > 0 && (
        <div style={{ position: 'absolute', top: 0, height: '100%', borderRadius: '0 3px 3px 0', background: '#EF4444', opacity: 0.7, left: '100%', width: `${overflowPct}%`, boxShadow: '0 0 6px rgba(239,68,68,0.5)' }} />
      )}
    </div>
  )
}

// ── Zone Card ────────────────────────────────────────────────────────────────
function ZoneCard({ zone }) {
  const [expanded, setExpanded] = useState(false)
  const s = STATUS[zone.status] || STATUS.safe
  return (
    <div
      onClick={() => setExpanded(e => !e)}
      style={{
        background: s.bg,
        border: `1px solid ${s.border}`,
        borderRadius: 14,
        padding: '14px 16px',
        cursor: 'pointer',
        transition: 'transform 0.18s, box-shadow 0.18s',
        position: 'relative',
        overflow: 'hidden',
      }}
      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = `0 6px 24px ${s.glow}` }}
      onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '' }}
    >
      {/* Top row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
        <NeonGauge pct={zone.capacity_utilization_pct} status={zone.status} size={68} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#e2e8f0', marginBottom: 3, lineHeight: 1.3 }}>{zone.zone_name}</div>
          <div style={{ fontSize: 11, color: '#64748b', marginBottom: 6 }}>{zone.zone_type}</div>
          <span className={s.badge} style={{ fontSize: 10 }}>{zone.status.toUpperCase()}</span>
        </div>
      </div>

      {/* Capacity bar */}
      <NeonBar pct={zone.capacity_utilization_pct} status={zone.status} />

      {/* Stats row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10, fontSize: 11, color: '#94a3b8' }}>
        <span><span style={{ color: s.text, fontWeight: 700 }}>{zone.current_occupancy.toLocaleString()}</span> / {zone.max_daily_capacity.toLocaleString()}</span>
        <span>Bio: <span style={{ color: '#a78bfa', fontWeight: 700 }}>{zone.biodiversity_index}/10</span></span>
        <span style={{ color: zone.water_stress_level === 'Critical' ? '#f87171' : '#fbbf24' }}>{zone.water_stress_level} water</span>
      </div>

      {/* Expanded restrictions */}
      {expanded && zone.restrictions?.length > 0 && (
        <div style={{ marginTop: 12, borderTop: `1px solid ${s.border}`, paddingTop: 10 }}>
          <div style={{ fontSize: 10.5, fontWeight: 700, color: '#64748b', letterSpacing: '0.06em', marginBottom: 6 }}>ACTIVE RESTRICTIONS</div>
          {zone.restrictions.map((r, i) => (
            <div key={i} style={{ fontSize: 11.5, color: '#cbd5e1', marginBottom: 4, paddingLeft: 8, borderLeft: `2px solid ${s.bar}` }}>
              {r}
            </div>
          ))}
          <div style={{ fontSize: 10, color: '#475569', marginTop: 8 }}>Updated: {zone.last_updated}</div>
        </div>
      )}

      {/* Expand hint */}
      <div style={{ position: 'absolute', top: 14, right: 14, fontSize: 12, color: '#475569' }}>
        {expanded ? '▲' : '▼'}
      </div>
    </div>
  )
}

// ── Capacity Check Result ────────────────────────────────────────────────────
function CapacityResult({ result }) {
  if (!result) return null
  const s = STATUS[result.status] || STATUS.safe
  return (
    <div style={{ background: s.bg, border: `1.5px solid ${s.border}`, borderRadius: 14, padding: '18px 20px', marginTop: 12 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
        <NeonGauge pct={result.utilization_pct} status={result.status} size={72} />
        <div>
          <div style={{ fontSize: 15, fontWeight: 800, color: '#e2e8f0', marginBottom: 4 }}>{result.zone_name}</div>
          <span className={s.badge}>{result.is_admissible ? '✓ ADMISSIBLE' : '✗ NOT RECOMMENDED'}</span>
        </div>
      </div>

      <div style={{ fontSize: 13, color: '#cbd5e1', lineHeight: 1.7, marginBottom: 14, padding: '10px 14px', background: 'rgba(255,255,255,0.04)', borderRadius: 8, border: '1px solid rgba(255,255,255,0.06)' }}>
        {result.recommendation}
      </div>

      {/* Load stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 14 }}>
        {[
          { label: 'Current Load', value: result.current_load.toLocaleString() },
          { label: 'Max Capacity', value: result.max_capacity.toLocaleString() },
          { label: 'Utilisation', value: `${result.utilization_pct}%` },
        ].map(({ label, value }) => (
          <div key={label} style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 8, padding: '8px 12px', textAlign: 'center' }}>
            <div style={{ fontSize: 16, fontWeight: 800, color: s.text }}>{value}</div>
            <div style={{ fontSize: 10.5, color: '#64748b', marginTop: 2 }}>{label}</div>
          </div>
        ))}
      </div>

      {/* AI assessment */}
      {result.ai_assessment && (
        <div className="ai-insight" style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: '#a78bfa', letterSpacing: '0.06em', marginBottom: 6 }}>IBM GRANITE ECOLOGICAL ASSESSMENT</div>
          <p style={{ margin: 0, fontSize: 12.5, lineHeight: 1.7, color: '#cbd5e1' }}>{result.ai_assessment}</p>
        </div>
      )}

      {/* Ecological alerts */}
      {result.ecological_alerts?.length > 0 && (
        <div>
          <div style={{ fontSize: 10.5, fontWeight: 700, color: '#f87171', letterSpacing: '0.06em', marginBottom: 8 }}>ECOLOGICAL ALERTS</div>
          {result.ecological_alerts.map((a, i) => (
            <div key={i} style={{ fontSize: 12, color: '#fca5a5', background: 'rgba(239,68,68,0.07)', border: '1px solid rgba(239,68,68,0.15)', borderRadius: 7, padding: '7px 11px', marginBottom: 6 }}>
              {a}
            </div>
          ))}
        </div>
      )}

      {/* Alternatives */}
      {result.alternative_zones?.length > 0 && (
        <div style={{ marginTop: 12 }}>
          <div style={{ fontSize: 10.5, fontWeight: 700, color: '#34d399', letterSpacing: '0.06em', marginBottom: 8 }}>ALTERNATIVE ZONES</div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {result.alternative_zones.map((z, i) => (
              <span key={i} style={{ fontSize: 11.5, padding: '4px 10px', borderRadius: 999, background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', color: '#34d399' }}>
                ↗ {z}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// ── Main Component ───────────────────────────────────────────────────────────
export default function CarryingCapacity() {
  const [zones, setZones] = useState(null)
  const [loadingZones, setLoadingZones] = useState(true)
  const [zonesError, setZonesError] = useState(null)

  const [checkForm, setCheckForm] = useState({ zone_name: '', proposed_visitor_count: 100, visit_date: '' })
  const [checkResult, setCheckResult] = useState(null)
  const [checking, setChecking] = useState(false)
  const [checkError, setCheckError] = useState(null)

  useEffect(() => {
    getAllZones()
      .then(setZones)
      .catch(e => setZonesError(e.message))
      .finally(() => setLoadingZones(false))
  }, [])

  const handleCheck = async (e) => {
    e.preventDefault()
    setChecking(true); setCheckError(null); setCheckResult(null)
    try {
      const payload = { ...checkForm, proposed_visitor_count: parseInt(checkForm.proposed_visitor_count) }
      if (!payload.visit_date) delete payload.visit_date
      const result = await checkCapacity(payload)
      setCheckResult(result)
    } catch (err) {
      setCheckError(err.response?.data?.detail || err.message)
    } finally {
      setChecking(false)
    }
  }

  const criticalCount  = zones?.zones?.filter(z => z.status === 'critical').length  || 0
  const moderateCount  = zones?.zones?.filter(z => z.status === 'moderate').length || 0
  const safeCount      = zones?.zones?.filter(z => z.status === 'safe').length      || 0

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* ── Header ── */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <h1 style={{ fontSize: 20, fontWeight: 800, color: '#e2e8f0', margin: 0 }}>Ecological Zone Monitor</h1>
            <span className="badge-demo">LIVE DATA</span>
          </div>
          <p style={{ color: '#64748b', fontSize: 13, margin: 0 }}>
            Real-time carrying capacity across 8 fragile Kutch eco-zones · Click any zone card to see active restrictions
          </p>
        </div>
        <button
          onClick={() => { setLoadingZones(true); getAllZones().then(setZones).catch(e => setZonesError(e.message)).finally(() => setLoadingZones(false)) }}
          style={{ padding: '7px 16px', fontSize: 12, fontWeight: 600, background: 'rgba(167,139,250,0.1)', border: '1px solid rgba(167,139,250,0.25)', borderRadius: 8, color: '#a78bfa', cursor: 'pointer' }}>
          ↻ Refresh
        </button>
      </div>

      {/* ── Overall Pressure Banner ── */}
      {zones && (
        <div style={{ background: 'linear-gradient(135deg, rgba(15,23,42,0.9), rgba(30,27,75,0.8))', border: '1px solid rgba(167,139,250,0.2)', borderRadius: 14, padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 10.5, fontWeight: 700, color: '#a78bfa', letterSpacing: '0.08em', marginBottom: 4 }}>OVERALL SYSTEM PRESSURE</div>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#e2e8f0' }}>{zones.overall_pressure}</div>
          </div>
          <div style={{ display: 'flex', gap: 16 }}>
            {[
              { label: 'Critical', count: criticalCount,  color: '#f87171' },
              { label: 'Moderate', count: moderateCount,  color: '#fbbf24' },
              { label: 'Safe',     count: safeCount,      color: '#34d399' },
            ].map(({ label, count, color }) => (
              <div key={label} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 22, fontWeight: 900, color }}>{count}</div>
                <div style={{ fontSize: 10, color: '#475569' }}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── AI Summary ── */}
      {zones?.ai_summary && (
        <div className="ai-insight">
          <div style={{ fontSize: 10, fontWeight: 700, color: '#a78bfa', letterSpacing: '0.06em', marginBottom: 6 }}>IBM GRANITE ECO-INTELLIGENCE SUMMARY</div>
          <p style={{ margin: 0, fontSize: 12.5, lineHeight: 1.75, color: '#cbd5e1' }}>{zones.ai_summary}</p>
        </div>
      )}

      {/* ── Zone Grid ── */}
      {loadingZones ? (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 200 }}>
          <div style={{ textAlign: 'center' }}>
            <div className="spinner" style={{ margin: '0 auto 12px' }} />
            <div style={{ fontSize: 13, color: '#64748b' }}>Loading eco-zone data…</div>
          </div>
        </div>
      ) : zonesError ? (
        <div className="error-state">⚠️ {zonesError}</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 14 }}>
          {zones?.zones?.map((zone, i) => <ZoneCard key={i} zone={zone} />)}
        </div>
      )}

      {/* ── Capacity Check ── */}
      <div className="glass-card" style={{ marginTop: 4 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: '#e2e8f0', marginBottom: 2 }}>Visitor Admissibility Check</div>
        <div style={{ fontSize: 12, color: '#64748b', marginBottom: 16 }}>Check if a proposed visitor count is ecologically safe for a specific zone</div>

        <form onSubmit={handleCheck} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 12, alignItems: 'flex-end' }}>
          <div>
            <label className="form-label">Zone Name</label>
            <select className="form-input"
              value={checkForm.zone_name}
              onChange={e => setCheckForm(f => ({ ...f, zone_name: e.target.value }))}>
              <option value="">Select zone…</option>
              {(zones?.zones || []).map(z => (
                <option key={z.zone_name} value={z.zone_name}>{z.zone_name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="form-label">Proposed Visitors</label>
            <input type="number" min={1} max={5000} className="form-input"
              value={checkForm.proposed_visitor_count}
              onChange={e => setCheckForm(f => ({ ...f, proposed_visitor_count: e.target.value }))} />
          </div>
          <div>
            <label className="form-label">Visit Date (optional)</label>
            <input type="date" className="form-input"
              value={checkForm.visit_date}
              onChange={e => setCheckForm(f => ({ ...f, visit_date: e.target.value }))} />
          </div>
          <div>
            <button type="submit" className="btn-primary" disabled={checking || !checkForm.zone_name} style={{ width: '100%' }}>
              {checking
                ? <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}><span className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }} /> Checking…</span>
                : '🔍 Check Capacity'}
            </button>
          </div>
        </form>

        {checkError && <div className="error-state" style={{ marginTop: 12 }}>⚠️ {checkError}</div>}
        <CapacityResult result={checkResult} />
      </div>

      {/* ── Environmental Sensitivity Legend ── */}
      <div className="glass-card">
        <div style={{ fontSize: 12, fontWeight: 700, color: '#94a3b8', letterSpacing: '0.07em', marginBottom: 14 }}>ZONE STATUS LEGEND & PROTOCOLS</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 10 }}>
          {[
            { status: 'safe',     label: 'Safe',     desc: '< 85% capacity — open to all visitors with standard guidelines' },
            { status: 'moderate', label: 'Moderate', desc: '85–100% — timed entry, ranger escort, no large groups' },
            { status: 'critical', label: 'Critical', desc: '> 100% — partial closure, diversions active, SOS protocol' },
            { status: 'closed',   label: 'Closed',   desc: 'Seasonal/emergency closure — no visitors permitted' },
          ].map(({ status, label, desc }) => {
            const s = STATUS[status]
            return (
              <div key={status} style={{ background: s.bg, border: `1px solid ${s.border}`, borderRadius: 10, padding: '10px 12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 5 }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: s.bar, boxShadow: `0 0 6px ${s.glow}` }} />
                  <span style={{ fontSize: 12, fontWeight: 700, color: s.text }}>{label}</span>
                </div>
                <div style={{ fontSize: 11, color: '#64748b', lineHeight: 1.5 }}>{desc}</div>
              </div>
            )
          })}
        </div>
      </div>

    </div>
  )
}
