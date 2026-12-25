/** Reads colleges from a spreadsheet, pasted or saved as CSV. */

/** Splits text into rows of cells. Handles quotes, and tabs, commas or semicolons. */
export function parseTable(text) {
  text = text.replace(/^\uFEFF/, '')
  const first = text.split(/\r?\n/, 1)[0]
  const count = (ch) => first.split(ch).length
  const delimiter = ['\t', ';', ','].reduce((best, ch) => (count(ch) > count(best) ? ch : best), ',')

  const rows = [[]]
  let cell = ''
  let quoted = false
  const endCell = () => { rows.at(-1).push(cell.trim()); cell = '' }
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (quoted) {
      if (ch !== '"') cell += ch
      else if (text[i + 1] === '"') { cell += '"'; i++ }
      else quoted = false
    } else if (ch === '"' && cell.trim() === '') { quoted = true; cell = '' }
    else if (ch === delimiter) endCell()
    else if (ch === '\n') { endCell(); rows.push([]) }
    else if (ch !== '\r') cell += ch
  }
  endCell()
  return rows.filter((row) => row.some((c) => c !== ''))
}

/** What a column can be, with the headings people commonly use for it. */
export const FIELDS = [
  { key: 'name', label: 'College name', match: /^(college|university|school|institut\w*|uni|name|(college|university|school) name)$/ },
  { key: 'program', label: 'Program', match: /program|course|degree|major/ },
  { key: 'status', label: 'Status', match: /status|stage|decision$|result/ },
  { key: 'applicationDeadline', label: 'Application deadline', match: /deadline|due|last date/, date: true },
  { key: 'documentDeadline', label: 'Document deadline', match: /document/, date: true },
  { key: 'category', label: 'Category', match: /category|tier|ambitious|reach/ },
  { key: 'city', label: 'City', match: /^(city|location)$/ },
  { key: 'state_', label: 'State / region', match: /^(state|region|province)/ },
  { key: 'country', label: 'Country', match: /country/ },
  { key: 'website', label: 'Website', match: /website|url|link/ },
  { key: 'ranking', label: 'Ranking', match: /rank/, number: true },
  { key: 'tuitionUSD', label: 'Tuition per year (USD)', match: /tuition/, number: true },
  { key: 'livingUSD', label: 'Living costs per year (USD)', match: /living/, number: true },
  { key: 'appFee', label: 'Application fee (USD)', match: /fee/, number: true },
  { key: 'greCutoffTotal', label: 'Minimum GRE total', match: /\bgre\b/, number: true },
  { key: 'notes', label: 'Notes', match: /note|comment|remark/ },
]

/** Guesses the field for each heading. Each field is used once; '' means skip. */
export function guessColumns(headings) {
  const used = new Set()
  return headings.map((heading) => {
    const text = heading.toLowerCase().replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim()
    // The specific "document deadline" has to win over the general "deadline"
    const order = /document/.test(text) ? [...FIELDS].reverse() : FIELDS
    const field = order.find((f) => !used.has(f.key) && f.match.test(text))
    if (!field) return ''
    used.add(field.key)
    return field.key
  })
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']

function isoDate(y, m, d) {
  if (y < 100) y += 2000
  const date = new Date(Date.UTC(y, m - 1, d))
  // Reject dates that don't exist, such as 31 February
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) return ''
  return date.toISOString().slice(0, 10)
}

/** Returns YYYY-MM-DD, or '' if the text isn't a full date. */
export function parseDate(text, dayFirst = false) {
  let m = text.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/)
  if (m) return isoDate(+m[1], +m[2], +m[3])
  m = text.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4}|\d{2})\b/)
  if (m) return dayFirst ? isoDate(+m[3], +m[2], +m[1]) : isoDate(+m[3], +m[1], +m[2])
  const words = text.toLowerCase()
  const month = MONTHS.findIndex((name) => new RegExp(`\\b${name}[a-z]*\\b`).test(words)) + 1
  const year = words.match(/\b(\d{4})\b/)
  const day = words.match(/\b(\d{1,2})(st|nd|rd|th)?\b/)
  if (month && year && day) return isoDate(+year[1], month, +day[1])
  return ''
}

/**
 * Works out whether dates like 03/04/2027 are day first. Returns true, false,
 * or null when every date could be read both ways.
 */
export function detectDayFirst(values) {
  for (const value of values) {
    const m = value.match(/^(\d{1,2})[-/.](\d{1,2})[-/.]\d{2,4}/)
    if (m && +m[1] > 12) return true
    if (m && +m[2] > 12) return false
  }
  return null
}

const parseNumber = (text) => text.replace(/[^\d.]/g, '').replace(/\.(?=.*\.)/g, '')

function parseStatus(text) {
  const t = text.toLowerCase()
  if (/reject|denied|declin/.test(t)) return 'rejected'
  if (/wait/.test(t)) return 'waitlisted'
  if (/admit|accept|offer/.test(t)) return 'admitted'
  if (/not (yet )?(applied|submitted|started)/.test(t)) return 'wishlist'
  if (/applied|submitted|complete/.test(t)) return 'applied'
  if (/applying|progress|started|draft/.test(t)) return 'applying'
  if (/consider|maybe|shortlist/.test(t)) return 'considering'
  return 'wishlist'
}

function parseCategory(text) {
  const t = text.toLowerCase()
  if (/ambitious|reach|dream/.test(t)) return 'ambitious'
  if (/target|match|moderate/.test(t)) return 'target'
  if (/safe/.test(t)) return 'safe'
  return ''
}

const toNotes = (text) => ({
  type: 'doc',
  content: text.split('\n').map((line) => ({ type: 'paragraph', ...(line && { content: [{ type: 'text', text: line }] }) })),
})

/** Turns rows into colleges. `columns` has a field key, or '', for each column. */
export function rowsToColleges(rows, columns, dayFirst) {
  return rows
    .map((row) => {
      const college = {}
      columns.forEach((key, i) => {
        const text = row[i] ?? ''
        if (!key || !text) return
        const field = FIELDS.find((f) => f.key === key)
        if (field.date) college[key] = parseDate(text, dayFirst)
        else if (field.number) college[key] = parseNumber(text)
        else if (key === 'status') college[key] = parseStatus(text)
        else if (key === 'category') college[key] = parseCategory(text)
        else if (key === 'notes') college[key] = toNotes(text)
        else college[key] = text
      })
      return college
    })
    .filter((c) => c.name)
}

export const isSame = (a, b) =>
  ['name', 'program'].every((k) => (a[k] ?? '').trim().toLowerCase() === (b[k] ?? '').trim().toLowerCase())
