import { describe, expect, it } from 'vitest'
import { mainFile } from '../src/pwa/update.js'

describe('finding the version of a page', () => {
  it('reads the main file, wherever the app lives', () => {
    expect(mainFile('<script type="module" crossorigin src="/cat/assets/index-D_RMA0Qa.js"></script>')).toBe('index-D_RMA0Qa.js')
  })
  it('gives nothing for a page that is not the app', () => {
    expect(mainFile('<h1>Down for maintenance</h1>')).toBeNull()
  })
})
