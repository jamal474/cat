const plain = (text) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

/** Options whose label or hint has the text in it. Those where a word starts with it come first. */
export function filterOptions(options, query) {
  const q = plain(query.trim())
  if (!q) return options
  const rank = (option) => {
    const text = plain(`${option.label} ${option.hint ?? ''}`)
    return text.startsWith(q) ? 0 : text.includes(` ${q}`) ? 1 : text.includes(q) ? 2 : 3
  }
  return options
    .map((option) => ({ option, rank: rank(option) }))
    .filter((o) => o.rank < 3)
    .sort((a, b) => a.rank - b.rank)
    .map((o) => o.option)
}

/** Where typing letters on a closed-off list lands: the next option after `from` that starts with them. */
export function findByTyping(options, typed, from) {
  const q = plain(typed)
  // A single letter moves on to the next match, a longer word may stay where it is
  const start = q.length > 1 ? from : from + 1
  for (let i = 0; i < options.length; i++) {
    const at = (Math.max(start, 0) + i) % options.length
    if (plain(options[at].label).startsWith(q)) return at
  }
  return from
}
