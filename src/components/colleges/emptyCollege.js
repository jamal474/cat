/** Every field of a new college, with its starting value. */
export const EMPTY_COLLEGE = {
  name: '',
  ranking: '',
  city: '',
  state_: '',
  country: '',
  program: '',
  department: '',
  website: '',
  // Filled in when a university is picked from the search
  rorId: '',
  usFigures: null,
  detailsLink: '',
  status: 'wishlist',
  category: '',
  applicationDeadline: '',
  documentDeadline: '',
  interviewDate: '',
  decisionDate: '',
  tuitionUSD: '',
  appFee: '',
  livingUSD: '',
  otherUSD: '',
  programYears: '',
  // GRE – requirement for this college
  greRequired: 'required',
  greCutoffTotal: '',
  greCutoffVerbal: '',
  greCutoffQuant: '',
  greCutoffAWA: '',
  greWaiverAvailable: false,
  // English tests – multiple allowed (TOEFL, IELTS, Duolingo…)
  englishTests: [],
  // SOP / LOR / Transcript
  sopStatus: 'not-started',
  lorRequired: '',
  lors: [{ name: '', status: 'not-asked' }, { name: '', status: 'not-asked' }],
  transcriptStatus: 'not-requested',
  // Visa / notes
  visaNotes: '',
  scholarshipAvailable: false,
  // Specializations being considered
  specializations: [],
  // People to contact
  contacts: [],
}
