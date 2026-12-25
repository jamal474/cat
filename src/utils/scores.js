/** Compares the student's own test scores with what a college asks for. */

export const GRE_PARTS = [
  { key: 'greTotal',   label: 'Total',  cutoff: 'greCutoffTotal' },
  { key: 'greVerbal',  label: 'Verbal', cutoff: 'greCutoffVerbal' },
  { key: 'greQuant',   label: 'Quant',  cutoff: 'greCutoffQuant' },
  { key: 'greAWA',     label: 'AWA',    cutoff: 'greCutoffAWA' },
]

export const ENGLISH_TESTS = ['TOEFL', 'IELTS', 'Duolingo', 'PTE']
export const SECTIONS = ['reading', 'listening', 'writing', 'speaking']

const num = (value) => (value === '' || value == null || isNaN(Number(value)) ? null : Number(value))

function check(label, need, have, test) {
  need = num(need)
  have = num(have)
  if (need === null) return null
  // TOEFL has an old 0-120 scale and a new 1-6 one, which can't be compared
  const comparable = test !== 'TOEFL' || (need <= 6) === (have <= 6)
  return { label, need, have, ok: have === null || !comparable ? null : have >= need }
}

function verdict(checks) {
  if (checks.some((c) => c.ok === false)) return 'below'
  if (checks.some((c) => c.ok === null)) return 'unknown'
  return 'meets'
}

/**
 * Returns { status, checks } where status is 'meets', 'below', 'unknown' (a
 * score is missing) or null when the college has no minimums recorded.
 */
export function compareScores(college, profile = {}) {
  const groups = []

  if (college.greRequired !== 'not-required') {
    const checks = GRE_PARTS
      .map((p) => check(`GRE ${p.label}`, college[p.cutoff], profile[p.key]))
      .filter(Boolean)
    const hasGRE = GRE_PARTS.some((p) => num(profile[p.key]) !== null)
    // An optional GRE you haven't taken can't count against you
    if (checks.length > 0 && !(college.greRequired === 'optional' && !hasGRE)) {
      groups.push({ status: verdict(checks), checks })
    }
  }

  // Colleges accept any one of the English tests they list
  const tests = (college.englishTests ?? [])
    .filter((t) => t.required !== 'not-required')
    .map((t) => {
      const mine = profile.english?.[t.type] ?? {}
      const checks = [
        check(t.type, t.cutoffScore, mine.total, t.type),
        ...SECTIONS.map((s) => check(`${t.type} ${s}`, t.sectionCutoffs?.[s], mine[s], t.type)),
      ].filter(Boolean)
      return { status: verdict(checks), checks }
    })
    .filter((g) => g.checks.length > 0)
  if (tests.length > 0) {
    const rank = ['meets', 'below', 'unknown']
    groups.push([...tests].sort((a, b) => rank.indexOf(a.status) - rank.indexOf(b.status))[0])
  }

  if (groups.length === 0) return { status: null, checks: [] }
  const statuses = groups.map((g) => g.status)
  return {
    status: ['below', 'unknown'].find((s) => statuses.includes(s)) ?? 'meets',
    checks: groups.flatMap((g) => g.checks),
  }
}
