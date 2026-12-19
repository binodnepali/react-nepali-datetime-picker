import { getDayAdDate } from '../../bs-day-picker/calendar-grid'
import { getCalendarData } from '../../bs-day-picker/formatters'
import { getCurrentBsDate } from '../../bs-day-picker/navigation'
import type { BsDate } from '../../bs-day-picker/types'
import { clampBsTime, getDefaultBsTime } from './helpers'
import {
  BS_DATETIME_DISPLAY_PATTERN,
  formatBsDateTimePattern,
} from './pattern'
import type { BsDateTime, BsLocale, BsTime } from './types'
import {
  nepalWallClockPartsFromUtc,
  nepalWallClockToUtc,
} from './nepal-wall-clock'

export function clampBsDateTime(value: BsDateTime): BsDateTime {
  return {
    ...value,
    ...clampBsTime(value),
  }
}

export function getDefaultBsDateTime(): BsDateTime {
  const date = getCurrentBsDate()
  const time = getDefaultBsTime()
  return { ...date, ...time }
}

export function mergeBsDateTime(date: BsDate, time: BsTime): BsDateTime {
  return clampBsDateTime({ ...date, ...time })
}

export function splitBsDateTime(value: BsDateTime): { date: BsDate; time: BsTime } {
  return {
    date: { year: value.year, month: value.month, day: value.day },
    time: { hour: value.hour, minute: value.minute },
  }
}

export function formatBsDateTime(
  value: BsDateTime,
  locale: BsLocale = 'en',
  is24Hour = false,
): string {
  return formatBsDateTimePattern(
    value,
    BS_DATETIME_DISPLAY_PATTERN,
    locale,
    is24Hour,
  )
}

function formatAdDateKey(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function lookupBsDateFromAdDateKey(adDateKey: string): BsDate | null {
  const data = getCalendarData()

  for (const yearKey of Object.keys(data)) {
    const yearData = data[yearKey]
    if (!yearData) continue
    for (const monthKey of Object.keys(yearData)) {
      const monthData = yearData[monthKey]
      if (!monthData) continue
      for (const day of monthData.days) {
        if (day.adDate === adDateKey) {
          return {
            year: day.bsYear,
            month: day.bsMonth,
            day: day.bsDay,
          }
        }
      }
    }
  }

  return null
}

/** UTC instant from `toAdDate()` → BS datetime in Nepal wall clock. */
export function bsDateTimeFromUtcInstant(instant: Date): BsDateTime | null {
  const { adDateKey, hour, minute } = nepalWallClockPartsFromUtc(instant)
  const bsDate = lookupBsDateFromAdDateKey(adDateKey)
  if (!bsDate) return null
  return { ...bsDate, hour, minute }
}

/** `Date` with device-local getters — not a UTC instant from `toAdDate()`. */
export function fromAdDate(date: Date): BsDateTime | null {
  const bsDate = lookupBsDateFromAdDateKey(formatAdDateKey(date))
  if (!bsDate) return null
  return {
    ...bsDate,
    hour: date.getHours(),
    minute: date.getMinutes(),
  }
}

/** Map BS datetime to a UTC `Date` for Nepal wall clock (not device-local). */
export function toAdDate(value: BsDateTime): Date | null {
  const adDate = getDayAdDate(value)
  if (!adDate) return null
  return nepalWallClockToUtc(adDate, value.hour, value.minute)
}

/** English AD label for a BS calendar day — stable for any time on that BS date. */
export function formatBsAdDateHint(
  bsDate: BsDate,
  locale: BsLocale = 'en',
): string | null {
  if (locale === 'ne') return null
  const adDate = getDayAdDate(bsDate)
  if (!adDate) return null
  const anchor = nepalWallClockToUtc(adDate, 12, 0)
  if (!anchor) return null
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kathmandu',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(anchor)
}
