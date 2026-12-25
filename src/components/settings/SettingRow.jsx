import React from 'react'

/** One line of a settings card: what it is on the left, its buttons on the right. */
export default function SettingRow({ title, text, id, children }) {
  return (
    <div className="setting-row" id={id}>
      <div className="setting-row__text">
        <h3>{title}</h3>
        {text && <p>{text}</p>}
      </div>
      <div className="setting-row__actions">{children}</div>
    </div>
  )
}
