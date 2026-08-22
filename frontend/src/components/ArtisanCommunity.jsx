import React, { useEffect, useState, useRef } from 'react'
import { getAllArtisans, searchArtisans } from '../services/api.js'

const CRAFT_TYPES = [
  '', 'Ajrakh', 'Rogan', 'Bandhani', 'Weaving', 'Embroidery', 'Copper Bell', 'Leather'
]
const EXPERIENCE_TYPES = [
  '', 'workshop', 'homestay', 'village_tour', 'live_demonstration', 'studio_visit', 'purchase'
]

const ENDANGERED_CRAFTS = ['Rogan Art', 'Copper Bell Making (Ghantdi)', 'Lippan Art']

// Curated Unsplash images per craft
const CRAFT_IMAGES = {
  'Ajrakh Block Printing':               'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=180&fit=crop&q=80',
  'Rogan Art':                           'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=400&h=180&fit=crop&q=80',
  'Kutchi Weaving (Shawls & Durries)':   'https://images.unsplash.com/photo-1574634534894-89d7576c8259?w=400&h=180&fit=crop&q=80',
  'Ahir Embroidery & Mirror Work':       'https://images.unsplash.com/photo-1590736969955-71cc94901144?w=400&h=180&fit=crop&q=80',
  'Copper Bell Making (Ghantdi)':        'https://images.unsplash.com/photo-1601924582970-9238bcb495d9?w=400&h=180&fit=crop&q=80',
  'Bandhani (Tie-Dye)':                  'https://images.unsplash.com/photo-1603189343302-e603f7add05a?w=400&h=180&fit=crop&q=80',
  'Leather Embroidery (Juttis & Bags)':  'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=180&fit=crop&q=80',
}
const FALLBACK_IMG = 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=180&fit=crop&q=80'

const CRAFT_ACCENTS = {
  'Ajrakh Block Printing':               { color: '#2F5D7C', glow: 'rgba(47,93,124,0.4)'  },
  'Rogan Art':                           { color: '#B76E32', glow: 'rgba(183,110,50,0.4)' },
  'Kutchi Weaving (Shawls & Durries)':   { color: '#10B981', glow: 'rgba(16,185,129,0.4)' },
  'Ahir Embroidery & Mirror Work':       { color: '#D4891A', glow: 'rgba(212,137,26,0.4)' },
  'Copper Bell Making (Ghantdi)':        { color: '#EF4444', glow: 'rgba(239,68,68,0.4)'  },
  'Bandhani (Tie-Dye)':                  { color: '#7c5cd8', glow: 'rgba(124,92,216,0.4)' },
  'Leather Embroidery (Juttis & Bags)':  { color: '#10B981', glow: 'rgba(16,185,129,0.4)' },
}

const WHY_MATTERS = [
  'Supports a family business spanning multiple generations',
  'Each purchase returns 3.2× more income vs retail',
  'Preserves an endangered traditional art form',
  'Funds children\'s craft education in the village',
]

function StarRating({ rating }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
      {[1,2,3,4,5].map(i => (
        <svg key={i} width="12" height="12" viewBox="0 0 24 24"
          fill={i <= Math.round(rating) ? '#D4891A' : 'none'}
          stroke={i <= Math.round(rating) ? '#D4891A' : '#475569'}
          strokeWidth="1.8">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
        </svg>
      ))}
      <span style={{ color: '#64748b', fontSize: 11, marginLeft: 2 }}>{rating.toFixed(1)}</span>
    </div>
  )
}

// Spotlight card — tracks mouse for radial glow
function SpotlightCard({ children, accent }) {
  const ref = useRef(null)
  const handleMouseMove = (e) => {
    const rect = ref.current.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100
    ref.current.style.setProperty('--mx', `${x}%`)
    ref.current.style.setProperty('--my', `${y}%`)
  }
  return (
    <div ref={ref} className="spotlight-card" onMouseMove={handleMouseMove}
      style={{ borderColor: 'rgba(255,255,255,0.08)', transition: 'all 0.2s', overflow: 'hidden' }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = accent?.color ? `${accent.color}55` : 'rgba(212,137,26,0.35)'; e.currentTarget.style.boxShadow = `0 8px 32px rgba(0,0,0,0.4), 0 0 0 1px ${accent?.color ?? '#D4891A'}22`; e.currentTarget.style.transform = 'translateY(-3px)'; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; e.currentTarget.style.boxShadow = ''; e.currentTarget.style.transform = ''; }}
    >
      {children}
    </div>
  )
}

function ArtisanCard({ artisan }) {
  const [expanded, setExpanded] = useState(false)
  const isEndangered = ENDANGERED_CRAFTS.includes(artisan.craft)
  const accent = CRAFT_ACCENTS[artisan.craft] || { color: '#D4891A', glow: 'rgba(212,137,26,0.35)' }
  const imgSrc = CRAFT_IMAGES[artisan.craft] || FALLBACK_IMG

  return (
    <SpotlightCard accent={accent}>
      {/* Hero image */}
      <div style={{ position: 'relative', height: 140, overflow: 'hidden', borderRadius: '14px 14px 0 0', margin: '-1.25rem -1.25rem 0' }}>
        <img
          src={imgSrc}
          alt={artisan.craft}
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          onError={e => { e.target.src = FALLBACK_IMG }}
        />
        {/* Gradient overlay */}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(0,0,0,0.1) 0%, rgba(13,27,42,0.85) 100%)' }} />
        {/* Craft badge over image */}
        <div style={{ position: 'absolute', bottom: 10, left: 12, right: 12, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 800, color: '#fff', lineHeight: 1.2, textShadow: '0 1px 4px rgba(0,0,0,0.5)' }}>{artisan.name}</div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.65)', marginTop: 2 }}>📍 {artisan.village}, {artisan.taluka}</div>
          </div>
          {isEndangered && (
            <span className="badge-endangered" style={{ flexShrink: 0 }}>⚠ Endangered</span>
          )}
        </div>
      </div>

      {/* Body */}
      <div style={{ paddingTop: 14 }}>
        {/* Craft tag + rating row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
          <span style={{
            padding: '3px 10px', borderRadius: 999, fontSize: 11, fontWeight: 700,
            background: `${accent.color}18`, color: accent.color,
            border: `1px solid ${accent.color}40`,
          }}>
            {artisan.craft}
          </span>
          <StarRating rating={artisan.rating} />
        </div>

        {/* Price + availability */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <div style={{ fontSize: 18, fontWeight: 800, color: '#E8C98A' }}>
            ₹{artisan.price_per_person_inr}
            <span style={{ fontSize: 10, fontWeight: 400, color: '#64748b', marginLeft: 2 }}>/person</span>
          </div>
          <div style={{ fontSize: 11, color: '#475569' }}>📅 {artisan.availability.split('(')[0].trim()}</div>
        </div>

        {/* Experience badges */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 12 }}>
          {artisan.experience_offered.map(exp => (
            <span key={exp} style={{
              padding: '2px 8px', borderRadius: 999, fontSize: 10.5,
              background: 'rgba(47,93,124,0.15)', color: '#93c5fd',
              border: '1px solid rgba(47,93,124,0.3)', fontWeight: 500,
            }}>
              {exp.replace(/_/g, ' ')}
            </span>
          ))}
        </div>

        {/* Expand toggle */}
        <button
          onClick={() => setExpanded(e => !e)}
          style={{
            width: '100%', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 8, padding: '7px 12px', cursor: 'pointer', fontSize: 12,
            fontWeight: 600, color: accent.color, display: 'flex', alignItems: 'center',
            justifyContent: 'center', gap: 6, transition: 'all 0.15s',
          }}
          onMouseEnter={e => { e.currentTarget.style.background = `${accent.color}12`; e.currentTarget.style.borderColor = `${accent.color}35`; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; }}
        >
          <span style={{ transition: 'transform 0.2s', display: 'inline-block', transform: expanded ? 'rotate(180deg)' : '' }}>▼</span>
          {expanded ? 'Hide Story' : 'Story & Impact'}
        </button>

        {expanded && (
          <div className="animate-fade-in" style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
            {/* Divider */}
            <div style={{ height: 1, background: 'rgba(255,255,255,0.06)' }} />

            {/* Story */}
            <p style={{ fontSize: 12.5, color: '#94a3b8', fontStyle: 'italic', lineHeight: 1.7, margin: 0 }}>
              "{artisan.story}"
            </p>

            {/* Community Impact */}
            <div style={{
              background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)',
              borderRadius: 9, padding: '10px 12px',
            }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: '#34d399', marginBottom: 4, letterSpacing: '0.06em' }}>🌱 COMMUNITY IMPACT</div>
              <div style={{ fontSize: 12, color: '#6ee7b7' }}>{artisan.impact_metric}</div>
            </div>

            {/* Why This Matters */}
            <div style={{
              background: `${accent.color}0c`, border: `1px solid ${accent.color}25`,
              borderRadius: 9, padding: '10px 12px',
            }}>
              <div style={{ fontSize: 10, fontWeight: 700, color: accent.color, marginBottom: 8, letterSpacing: '0.06em' }}>✦ WHY THIS MATTERS</div>
              {WHY_MATTERS.map((w, i) => (
                <div key={i} style={{ display: 'flex', gap: 7, fontSize: 12, color: '#94a3b8', marginBottom: 5 }}>
                  <span style={{ color: accent.color, fontWeight: 700, flexShrink: 0 }}>✓</span> {w}
                </div>
              ))}
            </div>

            {/* Contact */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, fontSize: 11.5, color: '#64748b' }}>
              <span>🗣️ {artisan.languages.join(', ')}</span>
              <span>📞 {artisan.contact}</span>
            </div>
          </div>
        )}
      </div>
    </SpotlightCard>
  )
}

export default function ArtisanCommunity() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState({ craft_type: '', location: '', experience_type: '' })
  const [searching, setSearching] = useState(false)

  useEffect(() => {
    getAllArtisans()
      .then(setData)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  const handleSearch = async (e) => {
    e.preventDefault()
    setSearching(true)
    try {
      const result = await searchArtisans({
        craft_type:      search.craft_type || null,
        location:        search.location || null,
        experience_type: search.experience_type || null,
      })
      setData(result)
    } catch (err) {
      setError(err.response?.data?.detail || err.message)
    } finally {
      setSearching(false)
    }
  }

  const handleReset = () => {
    setSearch({ craft_type: '', location: '', experience_type: '' })
    setLoading(true)
    getAllArtisans()
      .then(setData)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }} className="animate-fade-in">

      {/* ── Header ── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, color: '#f1f5f9', margin: 0, letterSpacing: '-0.02em' }}>
          Community Connector
        </h1>
        <span className="badge-demo">DEMO DATA</span>
      </div>

      {/* ── Community Impact Banner (aurora) ── */}
      <div style={{ position: 'relative', borderRadius: 16, overflow: 'hidden' }}>
        <div style={{
          background: 'linear-gradient(135deg, #0a1628 0%, #162840 40%, #1a2d42 100%)',
          border: '1px solid rgba(212,137,26,0.25)',
          borderRadius: 16, padding: '22px 24px',
        }}>
          {/* Animated glow orbs */}
          <div style={{ position: 'absolute', top: -30, right: -20, width: 180, height: 180, borderRadius: '50%', background: 'radial-gradient(circle, rgba(212,137,26,0.12) 0%, transparent 70%)', pointerEvents: 'none' }} />
          <div style={{ position: 'absolute', bottom: -20, left: 40, width: 120, height: 120, borderRadius: '50%', background: 'radial-gradient(circle, rgba(16,185,129,0.1) 0%, transparent 70%)', pointerEvents: 'none' }} />

          <div style={{ position: 'relative' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
              <div className="status-dot status-dot-gold" />
              <span style={{ fontSize: 11, fontWeight: 700, color: '#E8C98A', letterSpacing: '0.1em' }}>KUTCH ARTISAN ECOSYSTEM</span>
              <span style={{ fontSize: 10, color: '#475569', marginLeft: 4 }}>— Sample data</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: 16 }}>
              {[
                { label: 'Artisan Families', value: '3,200+', color: '#E8C98A' },
                { label: 'Craft Traditions', value: '30+',    color: '#34d399' },
                { label: 'Villages Connected', value: '48',   color: '#93c5fd' },
                { label: 'UNESCO Recognised', value: '6',     color: '#f0abfc' },
                { label: 'Annual Revenue',    value: '₹42 Cr', color: '#fbbf24' },
              ].map(({ label, value, color }) => (
                <div key={label} style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 22, fontWeight: 800, color, lineHeight: 1 }}>{value}</div>
                  <div style={{ fontSize: 10, color: '#475569', marginTop: 5, fontWeight: 500 }}>{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Search Filters ── */}
      <div className="card">
        <h3 className="section-title" style={{ marginBottom: 14 }}>Discover Artisans</h3>
        <form onSubmit={handleSearch} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 12, alignItems: 'end' }}>
          <div>
            <label className="form-label">Craft Type</label>
            <select className="form-input" value={search.craft_type}
              onChange={e => setSearch(s => ({ ...s, craft_type: e.target.value }))}>
              {CRAFT_TYPES.map(c => <option key={c} value={c}>{c || 'All Crafts'}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label">Village / Location</label>
            <input className="form-input" placeholder="e.g. Nirona, Bhujodi"
              value={search.location}
              onChange={e => setSearch(s => ({ ...s, location: e.target.value }))} />
          </div>
          <div>
            <label className="form-label">Experience Type</label>
            <select className="form-input" value={search.experience_type}
              onChange={e => setSearch(s => ({ ...s, experience_type: e.target.value }))}>
              {EXPERIENCE_TYPES.map(t => <option key={t} value={t}>{t || 'All Experiences'}</option>)}
            </select>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="submit" className="btn-primary" disabled={searching} style={{ flex: 1 }}>
              {searching ? '⏳' : '🔍'} Search
            </button>
            <button type="button" className="btn-secondary" onClick={handleReset}>Reset</button>
          </div>
        </form>
      </div>

      {error && <div className="error-state">⚠️ {error}</div>}

      {loading && (
        <div style={{ textAlign: 'center', padding: '52px 0', color: '#475569' }}>
          <div style={{ fontSize: 38, marginBottom: 12, animation: 'ai-pulse 1.5s infinite' }}>🎨</div>
          <p style={{ fontSize: 14, color: '#64748b' }}>Loading artisan profiles...</p>
        </div>
      )}

      {data && !loading && (
        <>
          {/* AI Recommendation */}
          <div className="ai-insight">
            <div className="ai-insight-label">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/></svg>
              IBM GRANITE RECOMMENDATION
            </div>
            {data.ai_recommendation}
          </div>

          {/* Artisan Cards */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <h3 className="section-title" style={{ margin: 0 }}>
                Featured Artisans
                <span style={{ fontWeight: 400, color: '#475569', fontSize: 12, marginLeft: 8 }}>({data.total_found} found)</span>
              </h3>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
              {data.artisans.map(artisan => (
                <ArtisanCard key={artisan.artisan_id} artisan={artisan} />
              ))}
            </div>
          </div>

          {/* Community Impact Summary */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(212,137,26,0.08), rgba(183,110,50,0.05))',
            border: '1px solid rgba(212,137,26,0.2)', borderRadius: 14, padding: '16px 20px',
          }}>
            <h3 style={{ fontWeight: 700, fontSize: 13, color: '#D4891A', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
              🌍 Community Impact Summary
            </h3>
            <p style={{ fontSize: 13, color: '#94a3b8', lineHeight: 1.75, margin: 0 }}>{data.community_impact_summary}</p>
          </div>
        </>
      )}
    </div>
  )
}
