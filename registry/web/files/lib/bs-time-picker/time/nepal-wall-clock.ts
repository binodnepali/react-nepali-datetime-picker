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