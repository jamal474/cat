import React, { useState } from 'react'
import { domainOf } from '../../utils/universities.js'

const SKIP_WORDS = new Set(['of', 'the', 'and', 'at', 'for', 'in', 'de', 'la'])

function initials(name = '') {
  const parts = name.split(/[\s,–-]+/).filter((w) => w && !SKIP_WORDS.has(w.toLowerCase()))
  return parts.slice(0, 2).map((w) => w[0].toUpperCase()).join('') || '?'
}

/**
 * The college's website icon, from Google's free favicon service.
 * Shows the college's initials when there is no website or no good icon.
 */
export default function CollegeLogo({ college, size = 28 }) {
  const domain = domainOf(college.website)
  const [failedDomain, setFailedDomain] = useState(null)
  const showIcon = domain && failedDomain !== domain

  return (
    <span className="college-logo" style={{ width: size, height: size, fontSize: size * 0.38 }} aria-hidden="true">
      {showIcon ? (
        <img
          key={domain}
          src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128`}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setFailedDomain(domain)}
          // A 16px answer is the generic globe or an icon too blurry to use
          onLoad={(e) => { if (e.currentTarget.naturalWidth <= 16) setFailedDomain(domain) }}
        />
      ) : (
        initials(college.name)
      )}
    </span>
  )
}
