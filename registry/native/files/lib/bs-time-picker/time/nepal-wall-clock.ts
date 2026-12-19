/** Asia/Kathmandu — no DST; fixed offset UTC+5:45. */
export const NEPAL_UTC_OFFSET_MS = (5 * 60 + 45) * 60 * 1000

/** UTC instant for a Nepal wall-clock timestamp (`YYYY-MM-DD` + time). */
export function nepalWallClockToUtc(
  adDateKey: string,
  hour: number,
  minute: number,
  second = 0,
  millisecond = 0,
): Date | null {
  const [year, month, day] = adDateKey.split('-').map(Number)
  if (!year || !month || !day) return null

  const wallAsUtc = Date.UTC(year, month - 1, day, hour, minute, second, millisecond)
  return new Date(wallAsUtc - NEPAL_UTC_OFFSET_MS)
}

/** Nepal wall-clock fields from a UTC instant (safe on any device timezone). */
export function nepalWallClockPartsFromUtc(instant: Date): {
  adDateKey: string
  hour: number
  minute: number
} {
  const wallAsUtc = instant.getTime() + NEPAL_UTC_OFFSET_MS
  const wall = new Date(wallAsUtc)
  const year = wall.getUTCFullYear()
  const month = wall.getUTCMonth() + 1
  const day = wall.getUTCDate()
  return {
    adDateKey: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
    hour: wall.getUTCHours(),
    minute: wall.getUTCMinutes(),
  }
}