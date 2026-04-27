import React from 'react'
import { List } from 'lucide-react'

/**
 * TableOfContents — floating overlay panel.
 *
 * Props:
 *   headings    — array of { level: 1|2|3, text: string, pos: number }
 *   onItemClick — called with heading object when a row is clicked
 */
export default function TableOfContents({ headings = [], onItemClick }) {
  const empty = headings.length === 0

  return (
    <div
      style={{
        position: 'absolute',
        top: 8,
        right: 8,
        zIndex: 50,
        width: 220,
        maxHeight: 'calc(100% - 16px)',
        display: 'flex',
        flexDirection: 'column',
        background: 'color-mix(in srgb, var(--bg-elevated) 92%, transparent)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        border: '1px solid var(--border-hover)',
        borderRadius: 12,
        boxShadow: '0 8px 32px rgba(0,0,0,0.35), 0 2px 8px rgba(0,0,0,0.2)',
        overflow: 'hidden',
        animation: 'toc-slide-in 0.18s ease-out',
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 7,
          padding: '10px 14px',
          borderBottom: '1px solid var(--border)',
          background: 'color-mix(in srgb, var(--accent) 6%, transparent)',
          flexShrink: 0,
        }}
      >
        <List size={11} color="var(--accent)" />
        <span style={{
          fontSize: 10,
          fontWeight: 700,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: 'var(--accent)',
        }}>
          Contents
        </span>
      </div>

      {/* Heading list */}
      <div style={{ overflowY: 'auto', padding: '6px 0', flex: 1 }}>
        {empty ? (
          <div style={{
            padding: '10px 14px',
            fontSize: 11,
            color: 'var(--text-muted)',
            fontStyle: 'italic',
          }}>
            No headings yet
          </div>
        ) : (
          headings.map((h, i) => {
            const indent = (h.level - 1) * 14
            const isH1 = h.level === 1
            const isH2 = h.level === 2
            return (
              <button
                key={i}
                type="button"
                title={h.text}
                onClick={() => onItemClick?.(h)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  width: '100%',
                  textAlign: 'left',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: `4px 14px 4px ${10 + indent}px`,
                  fontSize: isH1 ? 12 : 11,
                  fontWeight: isH1 ? 700 : isH2 ? 500 : 400,
                  color: isH1
                    ? 'var(--text-primary)'
                    : isH2
                    ? 'var(--text-secondary)'
                    : 'var(--text-muted)',
                  lineHeight: 1.4,
                  transition: 'all 0.1s',
                  borderRadius: 0,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = 'var(--accent)'
                  e.currentTarget.style.background = 'color-mix(in srgb, var(--accent) 8%, transparent)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = isH1
                    ? 'var(--text-primary)'
                    : isH2
                    ? 'var(--text-secondary)'
                    : 'var(--text-muted)'
                  e.currentTarget.style.background = 'none'
                }}
              >
                {/* Level indicator */}
                {isH1 ? (
                  <span style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 8,
                    fontWeight: 800,
                    color: 'var(--accent)',
                    background: 'color-mix(in srgb, var(--accent) 15%, transparent)',
                    borderRadius: 3,
                    padding: '1px 4px',
                    flexShrink: 0,
                    letterSpacing: '0.03em',
                  }}>H1</span>
                ) : (
                  <span style={{
                    width: h.level === 2 ? 5 : 4,
                    height: h.level === 2 ? 5 : 4,
                    borderRadius: '50%',
                    background: h.level === 2 ? 'var(--border-hover)' : 'var(--border)',
                    flexShrink: 0,
                  }} />
                )}
                <span style={{
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  flex: 1,
                }}>
                  {h.text}
                </span>
              </button>
            )
          })
        )}
      </div>
    </div>
  )
}
