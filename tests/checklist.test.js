import { describe, expect, it } from 'vitest'
import { getChecklist, nextSteps, progress } from '../src/utils/checklist.js'

const byKey = (college) => Object.fromEntries(getChecklist(college).map((i) => [i.key, i]))

describe('checklist', () => {
  it('reads progress from what is already recorded', () => {
    const items = byKey({
      status: 'applying', sopStatus: 'final', transcriptStatus: 'requested', lorRequired: 2,
      lors: [{ name: 'A', status: 'submitted' }, { name: 'B', status: 'asked' }],
    })
    expect(items.sop.done).toBe(true)
    expect(items.transcript.done).toBe(false)
    expect(items.letters).toMatchObject({ done: false, detail: '1 of 2 submitted' })
  })
  it('leaves out what a college does not ask for', () => {
    const items = byKey({ status: 'wishlist', greRequired: 'not-required', lors: [{ name: '', status: 'not-asked' }] })
    expect(items.letters).toBeUndefined()
    expect(items.scores).toBeUndefined()
  })
  it('settles the essay and fee once the application is in', () => {
    const items = byKey({ status: 'applied' })
    expect(items.fee.done && items.sop.done && items.submit.done).toBe(true)
    expect(items.transcript.done).toBe(false)
  })
  it('ticks own tasks without touching the others', () => {
    const college = { todos: [{ id: '1', label: 'x' }, { id: '2', label: 'y', done: true }] }
    expect(byKey(college)['1'].patch(true).todos).toEqual([{ id: '1', label: 'x', done: true }, { id: '2', label: 'y', done: true }])
  })
  it('works for colleges saved by older versions', () => {
    expect(progress({ name: 'Old' }).total).toBeGreaterThan(0)
  })
  it('lists next steps by deadline and skips finished applications', () => {
    const steps = nextSteps([
      { name: 'Later', status: 'applying', applicationDeadline: '2099-02-01' },
      { name: 'Sooner', status: 'applying', applicationDeadline: '2099-01-01' },
      { name: 'Done', status: 'rejected' },
    ], 1)
    expect(steps.map((s) => s.college.name)).toEqual(['Sooner', 'Later'])
  })
})
