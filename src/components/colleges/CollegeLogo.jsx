import React, { useCallback, useState } from 'react'
import { domainOf } from '../../utils/universities.js'

const SKIP_WORDS = new Set(['of', 'the', 'and', 'at', 'for', 'in', 'de', 'la'])

function initials(name = '') {
  const parts = name.split(/[\s,–-]+/).filter((w) => w && !SKIP_WORDS.has(w.toLowerCase()))
  return parts.slice(0, 2).map((w) => w[0].toUpperCase()).join('') || '?'
}

const iconUrl = (host) =>
  `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=128`

/**
 * The college's website icon, from Google's free favicon service.
 * Shows the college's initials when there is no website or no icon.
 *
 * This is an <object>, not an <img>, on purpose. When Google has no icon it
 * answers "404 not found" together with a picture of a globe. An <img> would
 * show that globe; an <object> treats it as an error.
 */
export default function CollegeLogo({ college, size = 28 }) {
  const domain = domainOf(college.website)
  // Some colleges only have an icon on one of the two (uni-siegen.de needs www)
  const hosts = domain ? [`www.${domain}`, domain] : []
  const [failed, setFailed] = useState([])
  const host = hosts.find((h) => !failed.includes(h))

  // React doesn't support onError on <object>, so listen for it directly
  const ref = useCallback((el) => {
    el?.addEventListener('error', () => setFailed((f) => [...f, el.dataset.host]))
  }, [])

  return (
    <span className="college-logo" style={{ width: size, height: size, fontSize: size * 0.38 }} aria-hidden="true">
      {host ? (
        <object key={host} ref={ref} data-host={host} data={iconUrl(host)} type="image/png" tabIndex={-1} />
      ) : (
        initials(college.name)
      )}
    </span>
  )
}
