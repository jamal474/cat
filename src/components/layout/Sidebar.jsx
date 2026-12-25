import React, { useState, useEffect } from 'react'
import { NavLink } from 'react-router-dom'
import { Ellipsis, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import ResumeSync from './ResumeSync.jsx'
import { navItems } from './navItems.js'
import { useSlider } from '../shared/motion.js'
import { useStore } from '../../store/StoreContext.jsx'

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

  const box = useSlider('.sidebar-link.active')

  const counts = {
    '/colleges': colleges.length,
    '/scholarships': scholarships.length,
  }

  const link = ({ to, label, icon: Icon, end, tab, phoneOnly }) => (
    <NavLink
      key={to}
      to={to}
      end={end}
      title={collapsed ? label : undefined}
      aria-label={label}
      className={({ isActive }) =>
        `sidebar-link${isActive ? ' active' : ''}${collapsed ? ' collapsed' : ''}${phoneOnly ? ' phone-only' : tab ? '' : ' desktop-only'}`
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
  )
  const group = (name) => navItems.filter((item) => item.group === name).map(link)

  return (
    <aside className={`sidebar${collapsed ? ' sidebar--collapsed' : ''}`}>
      <div className="sidebar-inner slider" ref={box}>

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

        {group('plan')}
        <div className="sidebar-divider" />
        {group('more')}
        {link({ to: '/more', label: 'More', icon: Ellipsis, phoneOnly: true })}

        <div className="sidebar-bottom">
          <ResumeSync iconOnly={collapsed} />
          {group('you')}
          {collapsed && (
            <button
              type="button"
              className="sidebar-toggle-btn"
              title="Expand sidebar"
              onClick={() => setCollapsed(false)}
            >
              <PanelLeftOpen size={14} />
            </button>
          )}
        </div>
      </div>
    </aside>
  )
}
