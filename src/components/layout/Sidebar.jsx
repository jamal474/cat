import React from 'react'
import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  GraduationCap,
  Calendar,
  Award,
} from 'lucide-react'
import { useStore } from '../../store/StoreContext.jsx'

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/colleges', label: 'Colleges', icon: GraduationCap },
  { to: '/timeline', label: 'Timeline', icon: Calendar },
  { to: '/scholarships', label: 'Scholarships', icon: Award },
]

export default function Sidebar() {
  const { colleges, scholarships } = useStore()

  const counts = {
    '/colleges': colleges.length,
    '/scholarships': scholarships.length,
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-inner">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">
            <GraduationCap size={16} />
          </div>
          <span>MS Tracker</span>
        </div>

        <span className="sidebar-section-label">Navigation</span>

        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `sidebar-link${isActive ? ' active' : ''}`
            }
          >
            <Icon size={15} />
            <span>{label}</span>
            {counts[to] > 0 && (
              <span className="sidebar-badge">{counts[to]}</span>
            )}
          </NavLink>
        ))}

        <div className="sidebar-footer">
          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
            All data saved locally
          </div>
          <div
            style={{
              fontSize: 10,
              color: 'var(--text-muted)',
              marginTop: 2,
              opacity: 0.6,
            }}
          >
            v1.0 · MS Tracker
          </div>
        </div>
      </div>
    </aside>
  )
}
