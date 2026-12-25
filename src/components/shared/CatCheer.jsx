import React from 'react'

/** The CAT logo, happy: it hops and the tassel on its cap swings, once. */
export default function CatCheer({ size = 40 }) {
  return (
    <span className="cheer" style={{ width: size, height: size }} aria-hidden="true">
      <span className="cheer__ring" />
      <svg className="cheer__cat" width={size} height={size} viewBox="0 0 64 64">
        <rect width="64" height="64" rx="14" fill="#10b981" />
        <path d="M8.5 12.6c.2-2 2.5-2.8 3.9-1.4L25 24h14l12.6-12.8c1.4-1.4 3.7-.6 3.9 1.4L56 38c0 11.5-10.5 19-24 19S8 49.5 8 38z" fill="#f3fbf7" />
        <path d="M12.8 18.5 20 26l-7.5 4zM51.2 18.5 44 26l7.5 4z" fill="#f9a8b8" />
        <path d="M4.5 40.5l9 1.5M5 47.5l8.5-1.5M59.5 40.5l-9 1.5M59 47.5l-8.5-1.5" stroke="#0b1f18" strokeWidth="1.7" strokeLinecap="round" />
        <path d="M19.5 41q3.5-5 7 0M37.5 41q3.5-5 7 0" fill="none" stroke="#0b1f18" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M29.5 45.5h5L32 48.5z" fill="#0b1f18" />
        <path d="M32 48.5c-.6 2.2-3.4 2.8-5 1.3m5-1.3c.6 2.2 3.4 2.8 5 1.3" fill="none" stroke="#0b1f18" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M24.5 15v11c4.5 3 10.5 3 15 0V15z" fill="#0b1f18" />
        <path d="M32 6 47.5 13.5 32 21 16.5 13.5z" fill="#16382c" />
        <path d="M32 13.5 43.5 16" fill="none" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" />
        <g className="cheer__tassel">
          <path d="M43.5 16v8" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" />
          <circle cx="43.5" cy="25.5" r="2.3" fill="#fbbf24" />
        </g>
      </svg>
    </span>
  )
}
