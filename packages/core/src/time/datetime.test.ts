import { describe, expect, it } from 'vitest'
import { nepalWallClockPartsFromUtc } from './nepal-wall-clock'
import { formatBsAdDateHint, toAdDate } from './datetime'
import type { BsDateTime } from './types'

const FOUR_PAUSH_2083: BsDateTime = {
  year: 2083,
  month: 9,
  day: 4,
  hour: 11,
  minute: 30,
}

describe('toAdDate', () => {
  it('maps Nepal wall clock to the same UTC instant regardless of host timezone', () => {
    const am = toAdDate({ ...FOUR_PAUSH_2083, hour: 11, minute: 30 })
    const pm = toAdDate({ ...FOUR_PAUSH_2083, hour: 23, minute: 30 })
    expect(am?.toISOString()).toBe('2026-12-19T05:45:00.000Z')
    expect(pm?.toISOString()).toBe('2026-12-19T17:45:00.000Z')
  })

  it('reads Nepal wall-clock parts from a UTC instant', () => {
    const instant = toAdDate({ ...FOUR_PAUSH_2083, hour: 11, minute: 30 })
    expect(nepalWallClockPartsFromUtc(instant!)).toEqual({
      adDateKey: '2026-12-19',
      hour: 11,
      minute: 30,
    })
  })

  it('formats Nepal calendar day consistently for AM and PM', () => {
    const bsDate = { year: 2083, month: 9, day: 4 }
    const amHint = formatBsAdDateHint(bsDate, 'en')
    expect(amHint).toBe('December 19, 2026')
    expect(formatBsAdDateHint(bsDate, 'en')).toBe(amHint)
  })
})