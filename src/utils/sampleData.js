/** Example colleges for people who want to look around before adding their own. */

function inDays(days) {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d.toLocaleDateString('en-CA') // YYYY-MM-DD in local time
}

const NOTE = {
  type: 'doc',
  content: [
    { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Example notes' }] },
    { type: 'paragraph', content: [{ type: 'text', text: 'Keep your research here. The dates, costs and scores in this example are made up.' }] },
    { type: 'taskList', content: [
      { type: 'taskItem', attrs: { checked: true }, content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Shortlist the program' }] }] },
      { type: 'taskItem', attrs: { checked: false }, content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Email a current student' }] }] },
    ] },
  ],
}

export function createSampleData() {
  const stamp = () => ({ id: crypto.randomUUID(), sample: true, createdAt: Date.now(), updatedAt: Date.now() })
  const colleges = [
    {
      name: 'Carnegie Mellon University', city: 'Pittsburgh', state_: 'PA', country: 'USA',
      website: 'https://www.cmu.edu', program: 'MS Computer Science', status: 'applying', category: 'ambitious',
      applicationDeadline: inDays(12), documentDeadline: inDays(20), tuitionUSD: '60000', appFee: '100',
      greRequired: 'required', greCutoffTotal: '320', lorRequired: 3, sopStatus: 'drafting',
      lors: [{ name: 'Prof. Example', status: 'submitted' }, { name: 'Manager', status: 'asked' }, { name: '', status: 'not-asked' }],
      englishTests: [{ type: 'TOEFL', required: 'required', cutoffScore: '100', sectionCutoffs: {} }],
      customEvents: [{ id: crypto.randomUUID(), label: 'Online info session', date: inDays(5) }],
    },
    {
      name: 'University of Toronto', city: 'Toronto', state_: 'Ontario', country: 'Canada',
      website: 'https://www.utoronto.ca', program: 'MSc Applied Computing', status: 'considering', category: 'target',
      applicationDeadline: inDays(34), tuitionUSD: '45000', appFee: '90', greRequired: 'optional', lorRequired: 2,
      sopStatus: 'not-started', lors: [], englishTests: [{ type: 'IELTS', required: 'required', cutoffScore: '7.0', sectionCutoffs: {} }],
    },
    {
      name: 'Technical University of Munich', city: 'Munich', state_: 'Bavaria', country: 'Germany',
      website: 'https://www.tum.de', program: 'MSc Informatics', status: 'applied', category: 'target',
      applicationDeadline: inDays(-10), decisionDate: inDays(48), greRequired: 'not-required', scholarshipAvailable: true,
      sopStatus: 'submitted', transcriptStatus: 'sent', lors: [], englishTests: [],
    },
  ].map((c) => ({ notes: NOTE, ...c, ...stamp() }))

  const scholarships = [
    { name: 'Example Merit Scholarship', provider: 'Example Foundation', amount: '10000', currency: 'USD', deadline: inDays(25), status: 'open', notes: null, collegeLink: colleges[0].id, ...stamp() },
  ]
  return { colleges, scholarships }
}
