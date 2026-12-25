/** Builds an .ics file that Google Calendar, Apple Calendar and Outlook can open. */

const esc = (text = '') =>
  String(text).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')

/** The format allows at most 75 bytes per line; longer ones continue after a space. */
function fold(line) {
  const encoder = new TextEncoder()
  const parts = []
  let part = ''
  let size = 0
  for (const char of line) {
    const bytes = encoder.encode(char).length
    if (size + bytes > 74) {
      parts.push(part)
      part = ''
      size = 0
    }
    part += char
    size += bytes
  }
  parts.push(part)
  return parts.join('\r\n ')
}

const compact = (dateStr) => dateStr.replaceAll('-', '')

function nextDay(dateStr) {
  const d = new Date(`${dateStr}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + 1)
  return d.toISOString().slice(0, 10)
}

const reminder = (days, title) => [
  'BEGIN:VALARM',
  'ACTION:DISPLAY',
  `DESCRIPTION:${esc(title)}`,
  `TRIGGER:-P${days}D`,
  'END:VALARM',
]

export function toICS(events, now = new Date()) {
  const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '')
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//jamal474//College Application Tracker//EN',
    'X-WR-CALNAME:College applications',
    ...events.flatMap((ev) => {
      const title = `${ev.entity}: ${ev.label}`
      return [
        'BEGIN:VEVENT',
        // Stays the same between exports, so importing again updates the event
        `UID:${ev.id}@college-application-tracker`,
        `DTSTAMP:${stamp}`,
        `DTSTART;VALUE=DATE:${compact(ev.date)}`,
        `DTEND;VALUE=DATE:${compact(nextDay(ev.date))}`,
        `SUMMARY:${esc(title)}`,
        ...(ev.program ? [`DESCRIPTION:${esc(ev.program)}`] : []),
        'TRANSP:TRANSPARENT',
        ...reminder(7, title),
        ...reminder(1, title),
        'END:VEVENT',
      ]
    }),
    'END:VCALENDAR',
  ]
  return lines.map(fold).join('\r\n') + '\r\n'
}
