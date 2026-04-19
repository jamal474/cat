import React from 'react'

export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="empty-state">
      <div className="empty-state__icon">
        {Icon && <Icon size={24} />}
      </div>
      <div className="empty-state__title">{title}</div>
      {description && (
        <div className="empty-state__desc">{description}</div>
      )}
      {action}
    </div>
  )
}
