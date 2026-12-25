import React, { useState, useEffect } from 'react'
import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  GraduationCap,
  Calendar,
  Columns3,
  Award,
  Save,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react'
import { useStore } from '../../store/StoreContext.jsx'

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/colleges', label: 'Colleges', icon: GraduationCap },
  { to: '/compare', label: 'Compare', icon: Columns3 },
  { to: '/timeline', label: 'Timeline', icon: Calendar },
  { to: '/scholarships', label: 'Scholarships', icon: Award },
  { to: '/backup', label: 'Backup', icon: Save },
]

const COLLAPSED_KEY = 'sidebar-collapsed'

export default function Sidebar() {
  const { colleges, scholarships } = useStore()
  const [collapsed, setCollapsed] = useState(
    () => localStorage.getItem(COLLAPSED_KEY) === 'true'
  )

  // Persist preference
  useEffect(() => {
    localStorage.setItem(COLLAPSED_KEY, String(collapsed))
    // Drive the CSS variable used by main-content
    document.documentElement.style.setProperty(
      '--sidebar-width-current',
      collapsed ? 'var(--sidebar-width-collapsed)' : 'var(--sidebar-width)'
    )
  }, [collapsed])

  // Set initial CSS var on mount
  useEffect(() => {
    document.documentElement.style.setProperty(
      '--sidebar-width-current',
      collapsed ? 'var(--sidebar-width-collapsed)' : 'var(--sidebar-width)'
    )
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const counts = {
    '/colleges': colleges.length,
    '/scholarships': scholarships.length,
  }

  return (
    <aside className={`sidebar${collapsed ? ' sidebar--collapsed' : ''}`}>
      <div className="sidebar-inner">

        {/* Logo row */}
        {collapsed ? (
          /* Collapsed: just the icon, centred */
          <div className="sidebar-logo sidebar-logo--collapsed">
            <img className="sidebar-logo-icon" src={`${import.meta.env.BASE_URL}logo.svg`} alt="" />
          </div>
        ) : (
          /* Expanded: icon + text + toggle button */
          <div className="sidebar-logo">
            <img className="sidebar-logo-icon" src={`${import.meta.env.BASE_URL}logo.svg`} alt="" />
            <span title="College Application Tracker">CAT</span>
            <button
              type="button"
              className="sidebar-toggle-btn"
              title="Collapse sidebar"
              onClick={() => setCollapsed(true)}
            >
              <PanelLeftClose size={14} />
            </button>
          </div>
        )}

        {/* Section label — hidden when collapsed */}
        {!collapsed && (
          <span className="sidebar-section-label">Navigation</span>
        )}

        {/* Nav links */}
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            title={collapsed ? label : undefined}
            aria-label={label}
            className={({ isActive }) =>
              `sidebar-link${isActive ? ' active' : ''}${collapsed ? ' collapsed' : ''}`
            }
          >
            <Icon size={15} />
            {!collapsed && <span>{label}</span>}
            {counts[to] > 0 && (
              collapsed
                ? <span className="sidebar-badge sidebar-badge--dot" />
                : <span className="sidebar-badge">{counts[to]}</span>
            )}
          </NavLink>
        ))}

        {/* Footer — hidden when collapsed */}
        {!collapsed && (
          <div className="sidebar-footer">
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
              Saved only in this browser
            </div>
            <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2, opacity: 0.6 }}>
              v{__APP_VERSION__}
            </div>
          </div>
        )}

        {/* Collapsed footer: centred expand button */}
        {collapsed && (
          <div className="sidebar-expand" style={{
            marginTop: 'auto',
            paddingTop: 16,
            borderTop: '1px solid var(--border)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            width: '100%',
          }}>
            <button
              type="button"
              className="sidebar-toggle-btn"
              title="Expand sidebar"
              onClick={() => setCollapsed(false)}
            >
              <PanelLeftOpen size={14} />
            </button>
          </div>
        )}
      </div>
    </aside>
  )
}
