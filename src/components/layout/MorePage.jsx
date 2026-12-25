import React from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import ResumeSync from './ResumeSync.jsx'
import { navItems } from './navItems.js'

/** Phones only have room for a few tabs, so this page lists the rest. */
export default function MorePage() {
  return (
    <div>
      <div className="page-header"><h1 className="page-title">More</h1></div>
      <ResumeSync />
      <div className="upcoming-list">
        {navItems.filter((i) => !i.tab).map(({ to, label, icon: Icon }) => (
          <Link key={to} to={to} className="upcoming-item" style={{ textDecoration: 'none' }}>
            <span className="flex items-center gap-3 upcoming-item__name"><Icon size={16} /> {label}</span>
            <ChevronRight size={14} color="var(--text-muted)" />
          </Link>
        ))}
      </div>
    </div>
  )
}
