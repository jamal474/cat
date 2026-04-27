import React, { useEffect, useRef } from 'react'
import { List } from 'lucide-react'

/**
 * TableOfContents
 *
 * Props:
 *   headings — array of { level: 1|2|3, text: string, pos: number }
 *   onItemClick — called when a heading is clicked
 */
export default function TableOfContents({ headings = [], onItemClick }) {
  if (!headings.length) return null

  const handleClick = (heading) => {
    onItemClick?.(heading)
  }

  return (
    <div
      style={{
        width: 200,
        flexShrink: 0,
        position: 'sticky',
        top: 16,
        alignSelf: 'flex-start',
        background: 'var(--bg-surface)',
        border: '1px solid var(--border)',
        borderRadius: 10,
        overflow: 'hidden',
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          padding: '10px 14px',
          borderBottom: '1px solid var(--border)',
          fontSize: 10,
          fontWeight: 700,
          letterSpacing: '0.07em',
          textTransform: 'uppercase',
          color: 'var(--text-muted)',
        }}
      >
        <List size={10} />
        Contents
      </div>

      {/* Heading list */}
      <div style={{ padding: '8px 0', maxHeight: 'calc(100vh - 180px)', overflowY: 'auto' }}>
        {headings.map((h, i) => {
          const indent = (h.level - 1) * 12
          const isH1 = h.level === 1
          return (
            <button
              key={i}
              type="button"
              title={h.text}
              onClick={() => handleClick(h)}
              style={{
                display: 'block',
                width: '100%',
                textAlign: 'left',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: `5px 14px 5px ${14 + indent}px`,
                fontSize: isH1 ? 12 : 11,
                fontWeight: isH1 ? 600 : 400,
                color: isH1 ? 'var(--text-primary)' : 'var(--text-secondary)',
                lineHeight: 1.4,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                transition: 'color 0.1s, background 0.1s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = 'var(--accent)'
                e.currentTarget.style.background = 'color-mix(in srgb, var(--accent) 8%, transparent)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = isH1 ? 'var(--text-primary)' : 'var(--text-secondary)'
                e.currentTarget.style.background = 'none'
              }}
            >
              {h.level > 1 && (
                <span style={{ display: 'inline-block', width: 6, height: 6, borderRadius: '50%', background: 'var(--border-hover)', marginRight: 6, verticalAlign: 'middle', flexShrink: 0 }} />
              )}
              {h.text}
            </button>
          )
        })}
      </div>
    </div>
  )
}
