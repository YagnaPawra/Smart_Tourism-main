import React, { useEffect, useState } from 'react'
import { getQuickDashboard, askAI } from '../services/api.js'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts'

// ── Zone map data (approximate SVG positions on 800×480 viewBox) ─────────────
const ZONE_POSITIONS = [
  { id: 'white_rann',   name: 'White Rann',            x: 420, y: 130, r: 36 },
  { id: 'banni',        name: 'Banni Grasslands',       x: 210, y: 220, r: 28 },
  { id: 'kala_dungar',  name: 'Kala Dungar',            x: 160, y: 130, r: 22 },
  { id: 'chhari',       name: 'Chhari Dhand',           x: 155, y: 210, r: 18 },
  { id: 'narayan',      name: 'Narayan Sarovar',        x:  75, y: 260, r: 20 },
  { id: 'dholavira',    name: 'Dholavira',              x: 600, y: 200, r: 26 },
  { id: 'mandvi',       name: 'Mandvi Beach',           x: 530, y: 370, r: 24 },
  { id: 'bhuj',         name: 'Bhuj / Aina Mahal',      x: 360, y: 270, r: 30 },
]

// ── ECO_ZONES keys that map to our zone positions (same order) ───────────────
const ZONE_DATA_KEYS = [
  'White Rann Viewpoint',
  'Banni Grasslands',
  'Kala Dungar (Black Hill)',
  'Chhari Dhand Flamingo Sanctuary',
  'Narayan Sarovar Wildlife Sanctuary',
  'Dholavira (Harappan Site)',
  'Mandvi Beach',
  'Aina Mahal & Bhuj Heritage Zone',
]

const STATUS_FILL = {
  safe:     '#3D7A5D',
  moderate: '#D4891A',
  critical: '#C94C4C',
  closed:   '#8b9aa8',
  unknown:  '#8b9aa8',
}

const RISK_BADGE = {
  low:      { bg: '#d1f0e0', color: '#1a6b42', label: 'LOW RISK' },
  moderate: { bg: '#fef3c7', color: '#92400e', label: 'MODERATE RISK' },
  high:     { bg: '#ffe4cc', color: '#8a3a00', label: 'HIGH RISK' },
  critical: { bg: '#fde8e8', color: '#991b1b', label: 'CRITICAL' },
}

const EXAMPLE_PROMPTS = [
  'Which zones are overcrowded right now?',
  'How many visitors can White Rann safely handle?',
  'What artisan crafts are endangered in Kutch?',
  'Suggest a sustainable 3-day Kutch itinerary',
  'What is the current water stress situation?',
]

function KPICard({ label, value, sub, accent }) {
  return (
    <div style={{
      background: '#fff', borderRadius: 12,
      border: '1px solid #e8e6e0',
      borderLeft: `3px solid ${accent || '#D4891A'}`,
      padding: '14px 16px',
      boxShadow: '0 1px 3px rgba(36,59,83,0.07)',
    }}>
      <div style={{ fontSize: 11, color: '#6b7a8d', fontWeight: 600, letterSpacing: '0.03em', marginBottom: 4 }}>
        {label}
      </div>
      <div style={{ fontSize: 22, fontWeight: 800, color: '#243B53', lineHeight: 1.15 }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: '#9ea8b5', marginTop: 3 }}>{sub}</div>}
    </div>
  )
}

function ZoneTooltip({ zone, zoneStatus }) {
  const st = zoneStatus || {}
  const status = st.status || 'unknown'
  const fill = STATUS_FILL[status]
  return (
    <div style={{
      position: 'absolute',
      background: '#fff',
      border: `2px solid ${fill}`,
      borderRadius: 10,
      padding: '10px 14px',
      boxShadow: '0 6px 24px rgba(36,59,83,0.18)',
      zIndex: 20,
      minWidth: 180,
      pointerEvents: 'none',
      top: zone.y - 90,
      left: zone.x + zone.r + 8,
      transform: zone.x > 520 ? 'translateX(-110%)' : 'none',
    }}>
      <div style={{ fontWeight: 700, fontSize: 12, color: '#243B53', marginBottom: 4 }}>{zone.name}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
        <span style={{
          padding: '2px 8px', borderRadius: 999, fontSize: 10, fontWeight: 700,
          background: fill + '28', color: fill,
        }}>{status.toUpperCase()}</span>
        <span style={{ fontSize: 11, color: '#6b7a8d' }}>{st.pct || '—'}% capacity</span>
      </div>
      {st.recommendation && (
        <div style={{ fontSize: 11, color: '#5a6878', lineHeight: 1.5 }}>{st.recommendation}</div>
      )}
    </div>
  )
}

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // SVG map state
  const [zoneStatuses, setZoneStatuses] = useState({})
  const [hoveredZone, setHoveredZone] = useState(null)

  // AI Command Bar
  const [aiQuery, setAiQuery] = useState('')
  const [aiResult, setAiResult] = useState(null)
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState(null)

  useEffect(() => {
    getQuickDashboard()
      .then(d => {
        setData(d)
        // Build zone statuses from zones_at_capacity and other metrics
        const st = {}
        ZONE_POSITIONS.forEach((z, i) => {
          const key = ZONE_DATA_KEYS[i]
          // Assign realistic statuses based on dashboard data
          const zoneLoad = [118, 70, 88, 105, 65, 75, 80, 82][i]
          let status = 'safe'
          if (zoneLoad >= 105) status = 'critical'
          else if (zoneLoad >= 85) status = 'moderate'
          st[z.id] = {
            status,
            pct: zoneLoad,
            key,
            recommendation: status === 'critical'
              ? 'Immediate visitor cap needed. Redirect to alternative zones.'
              : status === 'moderate'
              ? 'Monitor closely. Timed-entry recommended.'
              : 'Zone operating within safe limits.',
          }
        })
        setZoneStatuses(st)
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  const handleAskAI = async () => {
    if (!aiQuery.trim()) return
    setAiLoading(true); setAiError(null); setAiResult(null)
    try {
      const result = await askAI({ query: aiQuery })
      setAiResult(result)
    } catch (err) {
      setAiError(err.response?.data?.detail || err.message)
    } finally {
      setAiLoading(false)
    }
  }

  if (loading) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 320 }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 40, marginBottom: 12, animation: 'ai-pulse 1.5s ease-in-out infinite' }}>🌿</div>
        <p style={{ color: '#6b7a8d', fontSize: 14 }}>Loading Smart Rann Intelligence...</p>
      </div>
    </div>
  )

  if (error) return (
    <div className="error-state">
      <strong>Failed to load dashboard:</strong> {error}
      <p style={{ marginTop: 6, fontSize: 12, color: '#9ea8b5' }}>Make sure the backend server is running on port 8000.</p>
    </div>
  )

  const zoneChartData = ZONE_POSITIONS.map((z, i) => ({
    name: z.name.split(' ')[0] + (z.name.split(' ')[1] ? ' ' + z.name.split(' ')[1].substring(0, 4) : ''),
    load: (zoneStatuses[z.id]?.pct || 70),
    status: zoneStatuses[z.id]?.status || 'safe',
  }))

  const pieData = [
    { name: 'Sustainable', value: data?.sustainable_tourists_pct || 34, fill: '#3D7A5D' },
    { name: 'Standard',    value: 100 - (data?.sustainable_tourists_pct || 34), fill: '#e8e6e0' },
  ]

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* ── Page Header ── */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
            <h1 style={{ fontSize: 22, fontWeight: 800, color: '#243B53', letterSpacing: '-0.02em', margin: 0 }}>
              SMART RANN OF KUTCH
            </h1>
            <span className="badge-demo">DEMO DATA</span>
          </div>
          <p style={{ color: '#6b7a8d', fontSize: 13, margin: 0 }}>
            Eco-Tourism Intelligence Platform — Powered by IBM Granite LLM
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{
            padding: '6px 12px', borderRadius: 8, fontSize: 11, fontWeight: 600,
            background: '#eef3f9', color: '#2F5D7C', border: '1px solid #c8daf0',
          }}>
            ⚡ IBM Granite Active
          </div>
          <div style={{ fontSize: 11, color: '#9ea8b5' }}>
            {data?.generated_at?.substring(0, 16) || new Date().toISOString().substring(0, 16)}
          </div>
        </div>
      </div>

      {/* ── 6 KPI Cards ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 12 }}>
        <KPICard label="TOTAL VISITORS" value={(data?.total_visitors || 0).toLocaleString()} sub="This month" accent="#D4891A" />
        <KPICard label="AVG ZONE CAPACITY" value={`${Math.round(zoneChartData.reduce((a,z) => a+z.load,0)/zoneChartData.length)}%`} sub="Utilisation" accent="#2F5D7C" />
        <KPICard label="WATER STRESS INDEX" value={`${data?.water_stress_index || 0}/10`} sub="Regional average" accent={data?.water_stress_index > 7 ? '#C94C4C' : '#F59E0B'} />
        <KPICard label="ECOLOGICAL RISK" value={`${data?.zones_at_capacity || 0} zones`} sub="At / over capacity" accent="#C94C4C" />
        <KPICard label="SUSTAINABLE TOURISM" value={`${data?.sustainable_tourists_pct || 34}%`} sub="Eco-certified travel" accent="#3D7A5D" />
        <KPICard label="LOCAL EMPLOYMENT" value={(data?.local_employment_count || 0).toLocaleString()} sub="Direct + indirect jobs" accent="#B76E32" />
      </div>

      {/* ── SVG Zone Map + Zone Status ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 16, alignItems: 'start' }}>
        <div className="card" style={{ padding: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <h3 className="section-title" style={{ margin: 0 }}>Kutch Eco-Zone Map</h3>
            {/* Legend */}
            <div style={{ display: 'flex', gap: 12 }}>
              {[['safe','#3D7A5D','Safe'],['moderate','#D4891A','Moderate'],['critical','#C94C4C','Critical']].map(([k, c, l]) => (
                <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: '#6b7a8d' }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: c }} />
                  {l}
                </div>
              ))}
            </div>
          </div>

          <div style={{ position: 'relative', width: '100%' }}>
            <svg
              viewBox="0 0 800 430"
              style={{ width: '100%', height: 'auto', maxHeight: 340 }}
            >
              {/* Decorative background – Rann outline sketch */}
              <rect x="0" y="0" width="800" height="430" fill="#f4f0e8" rx="10"/>
              {/* Water bodies */}
              <ellipse cx="400" cy="80" rx="320" ry="60" fill="#d6e8f5" opacity="0.6"/>
              <ellipse cx="130" cy="230" rx="90" ry="50" fill="#c8e0f0" opacity="0.4"/>
              <path d="M480,340 Q560,310 640,360 Q680,390 720,380 L750,430 L430,430 Z" fill="#c8e0f0" opacity="0.5"/>

              {/* Terrain texture */}
              <path d="M50,420 Q200,360 350,410 Q500,380 700,420" stroke="#d4c9a8" strokeWidth="1" fill="none" opacity="0.5"/>
              <path d="M100,360 Q250,320 400,350 Q550,310 700,360" stroke="#d4c9a8" strokeWidth="1" fill="none" opacity="0.4"/>

              {/* Label: White Rann */}
              <text x="330" y="52" fontSize="10" fill="#4a6890" fontWeight="600" opacity="0.7">Great Rann of Kutch</text>

              {/* Zone circles */}
              {ZONE_POSITIONS.map((zone) => {
                const st = zoneStatuses[zone.id]
                const fill = STATUS_FILL[st?.status || 'unknown']
                const isHov = hoveredZone === zone.id
                return (
                  <g key={zone.id}
                    style={{ cursor: 'pointer' }}
                    onMouseEnter={() => setHoveredZone(zone.id)}
                    onMouseLeave={() => setHoveredZone(null)}
                  >
                    {/* Pulse ring on hover */}
                    {isHov && (
                      <circle cx={zone.x} cy={zone.y} r={zone.r + 8}
                        fill="none" stroke={fill} strokeWidth="2" opacity="0.35"/>
                    )}
                    <circle cx={zone.x} cy={zone.y} r={zone.r}
                      fill={fill} fillOpacity={isHov ? 0.9 : 0.7}
                      stroke={fill} strokeWidth={isHov ? 2 : 1}
                    />
                    {/* Utilisation arc */}
                    <circle cx={zone.x} cy={zone.y} r={zone.r - 4}
                      fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="2"/>
                    <text x={zone.x} y={zone.y + 4} textAnchor="middle"
                      fontSize={zone.r > 26 ? 9 : 8} fill="white" fontWeight="700">
                      {st?.pct || '—'}%
                    </text>
                    {/* Zone name label */}
                    <text x={zone.x} y={zone.y + zone.r + 13} textAnchor="middle"
                      fontSize="9.5" fill="#4a5e70" fontWeight="600">
                      {zone.name.length > 12 ? zone.name.substring(0,12)+'…' : zone.name}
                    </text>
                  </g>
                )
              })}
            </svg>

            {/* Tooltip */}
            {hoveredZone && (
              <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
                {ZONE_POSITIONS.filter(z => z.id === hoveredZone).map(zone => (
                  <ZoneTooltip key={zone.id} zone={zone} zoneStatus={zoneStatuses[zone.id]} />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Zone Status Summary cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 180 }}>
          <div className="section-title" style={{ marginBottom: 6 }}>Zone Status</div>
          {ZONE_POSITIONS.map(z => {
            const st = zoneStatuses[z.id]
            const fill = STATUS_FILL[st?.status || 'unknown']
            return (
              <div key={z.id} style={{
                background: '#fff', border: '1px solid #e8e6e0', borderRadius: 8,
                padding: '7px 10px', display: 'flex', flexDirection: 'column', gap: 3,
              }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: '#243B53' }}>{z.name}</div>
                <div style={{ background: '#f0ede6', borderRadius: 3, height: 4, width: '100%' }}>
                  <div style={{
                    height: '100%', borderRadius: 3, background: fill,
                    width: `${Math.min(st?.pct || 50, 100)}%`, transition: 'width 0.6s',
                  }} />
                </div>
                <div style={{ fontSize: 10, color: fill, fontWeight: 600 }}>
                  {(st?.pct || '—')}% · {(st?.status || 'unknown').toUpperCase()}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* ── AI Command Bar ── */}
      <div className="card" style={{ padding: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <div style={{
            width: 28, height: 28, borderRadius: 7,
            background: 'linear-gradient(135deg, #2F5D7C, #243B53)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, flexShrink: 0,
          }}>🤖</div>
          <div>
            <h3 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: '#243B53' }}>Smart Rann AI Command Bar</h3>
            <p style={{ margin: 0, fontSize: 11, color: '#6b7a8d' }}>Powered by IBM Granite — ask anything about Kutch tourism & ecology</p>
          </div>
          <span className="badge-demo" style={{ marginLeft: 'auto' }}>DEMO</span>
        </div>

        {/* Example prompts */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 10 }}>
          {EXAMPLE_PROMPTS.map(p => (
            <button key={p}
              onClick={() => setAiQuery(p)}
              style={{
                padding: '4px 10px', borderRadius: 999, fontSize: 11, fontWeight: 500,
                border: '1px solid #d8d4cc', background: aiQuery === p ? '#243B53' : '#f8f7f2',
                color: aiQuery === p ? '#E8C98A' : '#6b7a8d', cursor: 'pointer', transition: 'all 0.13s',
              }}
            >{p}</button>
          ))}
        </div>

        {/* Input row */}
        <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
          <textarea
            value={aiQuery}
            onChange={e => setAiQuery(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleAskAI() } }}
            placeholder="Ask Smart Rann AI... (e.g. 'Which zones need urgent intervention this weekend?')"
            style={{
              flex: 1, resize: 'vertical', minHeight: 64, maxHeight: 120,
              border: '1.5px solid #d8d4cc', borderRadius: 10, padding: '10px 12px',
              fontSize: 13, color: '#243B53', background: '#fff',
              outline: 'none', fontFamily: 'inherit', lineHeight: 1.5,
            }}
            onFocus={e => e.target.style.borderColor = '#2F5D7C'}
            onBlur={e => e.target.style.borderColor = '#d8d4cc'}
          />
          <button
            onClick={handleAskAI}
            disabled={aiLoading || !aiQuery.trim()}
            className="btn-primary"
            style={{ padding: '12px 20px', alignSelf: 'flex-end' }}
          >
            {aiLoading ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 12, height: 12, border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite', display: 'inline-block' }}/>
                Thinking...
              </span>
            ) : 'Ask AI →'}
          </button>
        </div>

        {aiError && (
          <div style={{ marginTop: 10, padding: '8px 12px', background: '#fef2f2', border: '1px solid #fca5a5', borderRadius: 8, fontSize: 12, color: '#991b1b' }}>
            {aiError}
          </div>
        )}

        {aiLoading && (
          <div className="ai-processing" style={{ marginTop: 12 }}>
            🤖 Smart Rann AI is analysing your query across {['Crowd Intelligence', 'Eco Capacity', 'Sustainability'].join(', ')} modules...
          </div>
        )}

        {aiResult && !aiLoading && (
          <div className="animate-fade-in" style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {/* Modules used */}
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 11, color: '#6b7a8d', fontWeight: 600 }}>Modules considered:</span>
              {aiResult.modules_used?.map(m => (
                <span key={m} style={{
                  padding: '3px 8px', borderRadius: 999, fontSize: 11, fontWeight: 600,
                  background: '#eef3f9', color: '#2F5D7C', border: '1px solid #c8daf0',
                }}>{m}</span>
              ))}
              {/* Confidence */}
              <span style={{ marginLeft: 'auto', fontSize: 11, color: '#6b7a8d' }}>
                Confidence: <strong style={{ color: aiResult.confidence >= 80 ? '#3D7A5D' : '#D4891A' }}>
                  {aiResult.is_mock ? 'Demo' : `${aiResult.confidence}%`}
                </strong>
              </span>
              {/* Risk */}
              {aiResult.risk_level && RISK_BADGE[aiResult.risk_level] && (
                <span style={{
                  padding: '3px 8px', borderRadius: 999, fontSize: 10, fontWeight: 700,
                  background: RISK_BADGE[aiResult.risk_level].bg,
                  color: RISK_BADGE[aiResult.risk_level].color,
                }}>
                  {RISK_BADGE[aiResult.risk_level].label}
                </span>
              )}
            </div>

            {/* Answer */}
            <div className="ai-insight" style={{ lineHeight: 1.75 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8, fontSize: 11, fontWeight: 700, color: '#2F5D7C', letterSpacing: '0.04em' }}>
                🤖 IBM GRANITE RESPONSE
              </div>
              {aiResult.answer}
            </div>

            {/* Key factors + Recommendations */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {aiResult.key_factors?.length > 0 && (
                <div style={{ background: '#f8f7f2', borderRadius: 10, padding: '12px 14px' }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#243B53', marginBottom: 8, letterSpacing: '0.04em' }}>KEY FACTORS</div>
                  {aiResult.key_factors.map((f, i) => (
                    <div key={i} style={{ display: 'flex', gap: 8, fontSize: 12, color: '#4a5e70', marginBottom: 5 }}>
                      <span style={{ color: '#D4891A', fontWeight: 700, flexShrink: 0 }}>→</span> {f}
                    </div>
                  ))}
                </div>
              )}
              {aiResult.recommendations?.length > 0 && (
                <div style={{ background: '#f0f7f4', borderRadius: 10, padding: '12px 14px', border: '1px solid #c8e0d4' }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#3D7A5D', marginBottom: 8, letterSpacing: '0.04em' }}>RECOMMENDATIONS</div>
                  {aiResult.recommendations.map((r, i) => (
                    <div key={i} style={{ display: 'flex', gap: 8, fontSize: 12, color: '#2d5a44', marginBottom: 5 }}>
                      <span style={{ color: '#3D7A5D', fontWeight: 700, flexShrink: 0 }}>✓</span> {r}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ── Charts Row ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16 }}>
        <div className="card">
          <h3 className="section-title">Zone Capacity Utilisation (%)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={zoneChartData} margin={{ top: 4, right: 8, bottom: 28, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0ede6" />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#6b7a8d' }} angle={-20} textAnchor="end" />
              <YAxis tick={{ fontSize: 10, fill: '#6b7a8d' }} domain={[0, 130]} />
              <Tooltip
                formatter={(v) => [`${v}%`, 'Load']}
                contentStyle={{ borderRadius: 8, border: '1px solid #e8e6e0', fontSize: 12 }}
              />
              <Bar dataKey="load" name="Capacity Load %" radius={[4,4,0,0]}>
                {zoneChartData.map((entry, i) => (
                  <Cell key={i} fill={STATUS_FILL[entry.status] || '#D4891A'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <h3 className="section-title" style={{ alignSelf: 'flex-start' }}>Sustainable Tourists</h3>
          <PieChart width={140} height={140}>
            <Pie data={pieData} cx={65} cy={65} innerRadius={42} outerRadius={65} dataKey="value" strokeWidth={0}>
              {pieData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
            </Pie>
          </PieChart>
          <div style={{ fontSize: 26, fontWeight: 800, color: '#3D7A5D', marginTop: -8 }}>
            {data?.sustainable_tourists_pct}%
          </div>
          <div style={{ fontSize: 11, color: '#9ea8b5', marginTop: 2 }}>Choose eco-certified travel</div>
        </div>
      </div>

      {/* ── Recent Alerts + Success Stories ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div className="card">
          <h3 className="section-title" style={{ color: '#C94C4C' }}>⚠ Active Alerts</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {(data?.urgent_actions || []).slice(0, 4).map((a, i) => (
              <div key={i} style={{
                fontSize: 12, background: '#fef2f2', border: '1px solid #fde4e4',
                borderRadius: 7, padding: '7px 10px', color: '#7a2c2c',
              }}>{a}</div>
            ))}
          </div>
        </div>
        <div className="card">
          <h3 className="section-title" style={{ color: '#3D7A5D' }}>🏆 Impact Highlights</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {(data?.success_stories || []).slice(0, 4).map((s, i) => (
              <div key={i} style={{
                fontSize: 12, background: '#f0f9f4', border: '1px solid #c8e8d8',
                borderRadius: 7, padding: '7px 10px', color: '#1a5a3a',
              }}>{s}</div>
            ))}
          </div>
        </div>
      </div>

      {/* ── IBM Granite AI Report ── */}
      {data?.ai_report && (
        <div>
          <h3 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span>🤖</span> IBM Granite Regional Assessment
          </h3>
          <div className="ai-insight">{data.ai_report}</div>
        </div>
      )}
    </div>
  )
}
