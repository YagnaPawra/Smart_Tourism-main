import React, { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import Dashboard from './components/Dashboard.jsx'
import TouristLoad from './components/TouristLoad.jsx'
import ItineraryPlanner from './components/ItineraryPlanner.jsx'
import CarryingCapacity from './components/CarryingCapacity.jsx'
import ArtisanCommunity from './components/ArtisanCommunity.jsx'
import ImpactReport from './components/ImpactReport.jsx'

// ── SVG Icons ────────────────────────────────────────────────────────────────
const Icons = {
  Dashboard: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/>
      <rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>
    </svg>
  ),
  Load: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
      <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
    </svg>
  ),
  Itinerary: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>
    </svg>
  ),
  Capacity: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
    </svg>
  ),
  Artisans: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/>
      <line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/>
    </svg>
  ),
  Impact: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
    </svg>
  ),
  Collapse: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <polyline points="15 18 9 12 15 6"/>
    </svg>
  ),
  Expand: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <polyline points="9 18 15 12 9 6"/>
    </svg>
  ),
  Menu: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
    </svg>
  ),
  X: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
    </svg>
  ),
}

const NAV_SECTIONS = [
  {
    label: 'OVERVIEW',
    items: [
      { to: '/', label: 'Command Center', icon: Icons.Dashboard, exact: true },
    ],
  },
  {
    label: 'AI INTELLIGENCE',
    items: [
      { to: '/load',      label: 'Crowd Intelligence',    icon: Icons.Load },
      { to: '/itinerary', label: 'Smart Journey Planner', icon: Icons.Itinerary },
      { to: '/capacity',  label: 'Eco Capacity Guardian', icon: Icons.Capacity },
      { to: '/artisans',  label: 'Community Connector',   icon: Icons.Artisans },
    ],
  },
  {
    label: 'ANALYTICS',
    items: [
      { to: '/impact', label: 'Sustainability Impact', icon: Icons.Impact },
    ],
  },
]

function IBMStatusBadge({ connected, loading }) {
  if (loading) return (
    <div style={{ background: '#1e3148', borderRadius: 8, padding: '7px 10px', margin: '8px 12px 4px', display: 'flex', alignItems: 'center', gap: 7 }}>
      <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#a8b4c4', flexShrink: 0 }} />
      <span style={{ fontSize: 11, color: '#a8b4c4', fontWeight: 600 }}>Checking...</span>
    </div>
  )
  return (
    <div style={{
      background: connected ? 'rgba(61,122,93,0.18)' : 'rgba(212,137,26,0.15)',
      border: `1px solid ${connected ? 'rgba(61,122,93,0.35)' : 'rgba(212,137,26,0.3)'}`,
      borderRadius: 8, padding: '7px 10px', margin: '8px 12px 4px',
      display: 'flex', alignItems: 'center', gap: 7,
    }}>
      <div style={{
        width: 7, height: 7, borderRadius: '50%', flexShrink: 0,
        background: connected ? '#3D7A5D' : '#D4891A',
        boxShadow: connected ? '0 0 6px #3D7A5D' : '0 0 6px #D4891A',
      }} />
      <div>
        <div style={{ fontSize: 10, color: connected ? '#8ecfb0' : '#e8c98a', fontWeight: 700, letterSpacing: '0.06em' }}>
          {connected ? '● IBM GRANITE CONNECTED' : '● DEMO MODE'}
        </div>
      </div>
    </div>
  )
}

function Sidebar({ collapsed, setCollapsed }) {
  const [ibmConnected, setIbmConnected] = useState(false)
  const [ibmLoading, setIbmLoading] = useState(true)

  useEffect(() => {
    fetch('http://127.0.0.1:8000/health')
      .then(r => r.json())
      .then(d => setIbmConnected(d.llm_connected === true))
      .catch(() => setIbmConnected(false))
      .finally(() => setIbmLoading(false))
  }, [])

  return (
    <aside style={{
      width: collapsed ? 56 : 232,
      minHeight: '100vh',
      background: 'linear-gradient(180deg, #0a1628 0%, #0d1f36 50%, #0a1628 100%)',
      display: 'flex', flexDirection: 'column', flexShrink: 0,
      transition: 'width 0.22s cubic-bezier(0.4,0,0.2,1)',
      overflow: 'hidden',
      borderRight: '1px solid rgba(255,255,255,0.06)',
      boxShadow: '4px 0 24px rgba(0,0,0,0.4)',
      position: 'relative',
    }}>
      {/* Subtle top glow */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 120,
        background: 'radial-gradient(ellipse at 50% -20%, rgba(212,137,26,0.12) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      {/* Logo area */}
      <div style={{
        padding: collapsed ? '18px 12px' : '18px 14px 14px',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        display: 'flex', alignItems: 'center', gap: 10, position: 'relative',
      }}>
        <div style={{
          width: 32, height: 32, borderRadius: 9, flexShrink: 0,
          background: 'linear-gradient(135deg, #D4891A 0%, #B76E32 100%)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 16, boxShadow: '0 2px 10px rgba(212,137,26,0.4)',
        }}>🏜️</div>
        {!collapsed && (
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 11.5, fontWeight: 800, color: '#E8C98A', letterSpacing: '0.1em', lineHeight: 1.2 }}>
              SMART RANN
            </div>
            <div style={{ fontSize: 9.5, color: '#374e65', marginTop: 2, lineHeight: 1.2, fontWeight: 500 }}>
              AI Eco-Tourism Intelligence
            </div>
          </div>
        )}
        <button
          onClick={() => setCollapsed(c => !c)}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          style={{
            background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 6, padding: 5, cursor: 'pointer', color: '#4a6a85',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            transition: 'all 0.15s',
          }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(212,137,26,0.15)'; e.currentTarget.style.color = '#E8C98A'; e.currentTarget.style.borderColor = 'rgba(212,137,26,0.3)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = '#4a6a85'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; }}
        >
          {collapsed ? <Icons.Expand /> : <Icons.Collapse />}
        </button>
      </div>

      {/* IBM Status */}
      {!collapsed && <IBMStatusBadge connected={ibmConnected} loading={ibmLoading} />}

      {/* Nav sections */}
      <nav style={{ flex: 1, padding: collapsed ? '8px 6px' : '8px 8px', overflowY: 'auto' }}>
        {NAV_SECTIONS.map(section => (
          <div key={section.label} style={{ marginBottom: collapsed ? 8 : 4 }}>
            {!collapsed && (
              <div style={{
                fontSize: 9, fontWeight: 700, color: '#253d55',
                letterSpacing: '0.12em', padding: '12px 8px 4px', userSelect: 'none',
                textTransform: 'uppercase',
              }}>
                {section.label}
              </div>
            )}
            {section.items.map(({ to, label, icon: Icon, exact }) => (
              <NavLink
                key={to}
                to={to}
                end={exact}
                title={collapsed ? label : undefined}
                style={({ isActive }) => ({
                  display: 'flex', alignItems: 'center',
                  gap: collapsed ? 0 : 10,
                  justifyContent: collapsed ? 'center' : 'flex-start',
                  padding: collapsed ? '9px 6px' : '8px 10px',
                  borderRadius: 9, marginBottom: 2,
                  textDecoration: 'none',
                  transition: 'all 0.15s cubic-bezier(0.4,0,0.2,1)',
                  background: isActive ? 'rgba(212,137,26,0.13)' : 'transparent',
                  color: isActive ? '#E8C98A' : '#4a6a85',
                  borderLeft: isActive ? '2px solid #D4891A' : '2px solid transparent',
                  boxShadow: isActive ? 'inset 0 0 0 1px rgba(212,137,26,0.15)' : 'none',
                })}
                className="sidebar-nav-item"
              >
                {({ isActive }) => (
                  <>
                    <span style={{ flexShrink: 0, color: isActive ? '#D4891A' : '#354e65', transition: 'color 0.15s' }}>
                      <Icon />
                    </span>
                    {!collapsed && (
                      <span style={{ fontSize: 12.5, fontWeight: isActive ? 600 : 400, whiteSpace: 'nowrap', letterSpacing: '0.01em' }}>
                        {label}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {/* Footer */}
      {!collapsed && (
        <div style={{ padding: '12px 14px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ fontSize: 10, lineHeight: 1.6 }}>
            <div style={{ color: '#253d55', fontWeight: 600 }}>Smart Rann v1.0</div>
            <div style={{ color: '#253d55' }}>Powered by <span style={{ color: '#E8C98A', fontWeight: 600 }}>IBM Granite</span></div>
          </div>
        </div>
      )}
    </aside>
  )
}

function MobileHeader({ onToggle }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 12,
      padding: '12px 16px',
      background: 'linear-gradient(90deg, #0a1628, #0d1f36)',
      borderBottom: '1px solid rgba(255,255,255,0.07)',
      backdropFilter: 'blur(12px)',
    }}>
      <button onClick={onToggle} style={{ background: 'rgba(212,137,26,0.1)', border: '1px solid rgba(212,137,26,0.25)', borderRadius: 7, cursor: 'pointer', color: '#E8C98A', padding: '6px 7px', display: 'flex' }}>
        <Icons.Menu />
      </button>
      <span style={{ fontSize: 13, fontWeight: 800, color: '#E8C98A', letterSpacing: '0.08em' }}>SMART RANN</span>
      <div className="status-dot status-dot-gold" style={{ marginLeft: 'auto' }} />
    </div>
  )
}

function Layout({ children }) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--canvas)' }}>
      {/* Desktop sidebar */}
      <div className="hidden md:flex">
        <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
      </div>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 50,
            background: 'rgba(0,0,0,0.5)',
          }}
          onClick={() => setMobileOpen(false)}
        >
          <div onClick={e => e.stopPropagation()} style={{ width: 232, height: '100%' }}>
            <Sidebar collapsed={false} setCollapsed={() => setMobileOpen(false)} />
          </div>
        </div>
      )}

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'auto' }}>
        {/* Mobile header */}
        <div className="md:hidden">
          <MobileHeader onToggle={() => setMobileOpen(true)} />
        </div>

        <main style={{ flex: 1, padding: '24px 28px', maxWidth: 1200, width: '100%', margin: '0 auto' }}>
          {children}
        </main>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/"           element={<Dashboard />} />
          <Route path="/load"       element={<TouristLoad />} />
          <Route path="/itinerary"  element={<ItineraryPlanner />} />
          <Route path="/capacity"   element={<CarryingCapacity />} />
          <Route path="/artisans"   element={<ArtisanCommunity />} />
          <Route path="/impact"     element={<ImpactReport />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  )
}
