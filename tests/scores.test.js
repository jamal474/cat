import { describe, expect, it } from 'vitest'
import { compareScores } from '../src/utils/scores.js'

const college = {
  greRequired: 'required', greCutoffTotal: '320', greCutoffQuant: '165',
  englishTests: [
    { type: 'TOEFL', required: 'required', cutoffScore: '100', sectionCutoffs: { speaking: '22' } },
    { type: 'IELTS', required: 'required', cutoffScore: '7.0' },
  ],
}

describe('compareScores', () => {
  it('meets when every minimum is reached, with any one English test', () => {
    const me = { greTotal: '325', greQuant: '168', english: { IELTS: { total: '7.5' } } }
    expect(compareScores(college, me).status).toBe('meets')
  })
  it('is below when one part falls short', () => {
    const me = { greTotal: '325', greQuant: '160', english: { IELTS: { total: '7.5' } } }
    const { status, checks } = compareScores(college, me)
    expect(status).toBe('below')
    expect(checks.find((c) => c.label === 'GRE Quant')).toMatchObject({ need: 165, have: 160, ok: false })
  })
  it('checks sections too', () => {
    const me = { greTotal: '325', greQuant: '168', english: { TOEFL: { total: '110', speaking: '20' } } }
    expect(compareScores(college, me).status).toBe('below')
  })
  it('says unknown, not below, when a score is missing', () => {
    expect(compareScores(college, {}).status).toBe('unknown')
  })
  it('has no opinion when nothing is recorded', () => {
    expect(compareScores({ name: 'Old' }, { greTotal: '300' }).status).toBeNull()
  })
  it('ignores an optional GRE that was not taken', () => {
    expect(compareScores({ greRequired: 'optional', greCutoffTotal: '320' }, {}).status).toBeNull()
  })
  it('does not compare the old and new TOEFL scales', () => {
    const toefl = { greRequired: 'not-required', englishTests: [{ type: 'TOEFL', cutoffScore: '100' }] }
    expect(compareScores(toefl, { english: { TOEFL: { total: '5' } } }).status).toBe('unknown')
  })
})
