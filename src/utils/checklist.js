/** Works out what is left to do for a college, from what is already recorded. */

const SUBMITTED = ['applied', 'admitted', 'rejected', 'waitlisted']

export function letterCount(college) {
  const lors = college.lors ?? []
  const listed = lors.filter((l) => l.name || (l.status && l.status !== 'not-asked')).length
  return {
    needed: Number(college.lorRequired) || listed,
    done: lors.filter((l) => l.status === 'submitted').length,
  }
}

/**
 * Returns [{ key, label, done, detail?, patch? }].
 * `patch(done)` gives the college fields to change when the box is ticked.
 * Items without it are worked out from something else, such as each letter.
 */
export function getChecklist(college) {
  const submitted = SUBMITTED.includes(college.status)
  const items = [
    {
      key: 'sop',
      label: 'Statement of purpose',
      done: submitted || ['final', 'submitted'].includes(college.sopStatus),
      patch: (done) => ({ sopStatus: done ? 'final' : 'drafting' }),
    },
    {
      key: 'transcript',
      label: 'Transcript sent',
      done: ['sent', 'verified'].includes(college.transcriptStatus),
      patch: (done) => ({ transcriptStatus: done ? 'sent' : 'requested' }),
    },
  ]

  const essays = college.essays ?? []
  if (essays.length > 0) {
    const final = essays.filter((e) => e.status === 'final').length
    items.push({
      key: 'essays',
      label: 'Essays',
      done: submitted || final === essays.length,
      detail: `${final} of ${essays.length} final`,
    })
  }

  const letters = letterCount(college)
  if (letters.needed > 0) {
    items.push({
      key: 'letters',
      label: 'Recommendation letters',
      done: letters.done >= letters.needed,
      detail: `${letters.done} of ${letters.needed} submitted`,
    })
  }

  const tests = [
    college.greRequired !== 'not-required' && 'GRE',
    ...(college.englishTests ?? []).filter((t) => t.required !== 'not-required').map((t) => t.type),
  ].filter(Boolean)
  if (tests.length > 0) {
    items.push({
      key: 'scores',
      label: 'Test scores sent',
      detail: [...new Set(tests)].join(', '),
      done: !!college.scoresSent,
      patch: (done) => ({ scoresSent: done }),
    })
  }

  items.push(
    {
      key: 'fee',
      label: 'Application fee paid',
      done: submitted || !!college.feePaid,
      patch: (done) => ({ feePaid: done }),
    },
    ...(college.todos ?? []).map((todo) => ({
      key: todo.id,
      label: todo.label,
      done: !!todo.done,
      custom: true,
      patch: (done) => ({
        todos: college.todos.map((t) => (t.id === todo.id ? { ...t, done } : t)),
      }),
    })),
    {
      key: 'submit',
      label: 'Application submitted',
      done: submitted,
      patch: (done) => ({ status: done ? 'applied' : 'applying' }),
    }
  )

  // Once submitted, the essay and fee are settled: unticking them means nothing
  return items.map((item) =>
    submitted && ['sop', 'fee'].includes(item.key) ? { ...item, patch: undefined } : item
  )
}

export function progress(college) {
  const items = getChecklist(college)
  return { done: items.filter((i) => i.done).length, total: items.length }
}

/** The next open items for applications in progress, most urgent college first. */
export function nextSteps(colleges, perCollege = 2) {
  return colleges
    .filter((c) => ['considering', 'applying', 'applied'].includes(c.status))
    .sort((a, b) => (a.applicationDeadline || '9999').localeCompare(b.applicationDeadline || '9999'))
    .flatMap((college) =>
      getChecklist(college)
        .filter((item) => !item.done)
        .slice(0, perCollege)
        .map((item) => ({ college, item }))
    )
}
