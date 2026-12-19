#!/usr/bin/env node

/**
 * Fetches Bikram Sambat month grids from the portfolio calendar API
 * (Hamro Patro scraping lives only in github.com/binodnepali/binodnepali).
 */

import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = join(__dirname, '..')
const OUTPUT_PATH = join(ROOT, 'packages/core/src/data/bs-calendar.json')
const CACHE_DIR = join(ROOT, '.cache/portfolio-calendar')

const MIN_YEAR = 2000
const MAX_YEAR = 2089
const CONCURRENCY = 1
const DELAY_MS = 500
const MAX_RETRIES = 5
const DEFAULT_PORTFOLIO_API = 'https://binodnepali.me/api/calendar'

const MONTH_NAMES = [
  'Baishakh',
  'Jestha',
  'Ashad',
  'Shrawan',
  'Bhadra',
  'Ashwin',
  'Kartik',
  'Mangsir',
  'Paush',
  'Magh',
  'Falgun',
  'Chaitra',
]

function parseArgs() {
  const args = process.argv.slice(2)
  let minYear = MIN_YEAR
  let maxYear = MAX_YEAR

  for (let index = 0; index < args.length; index++) {
    if (args[index] === '--years' && args[index + 1]) {
      const [start, end] = args[index + 1].split('-').map(Number)
      minYear = start
      maxYear = end ?? start
      index++
    }
  }

  return { minYear, maxYear }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function portfolioApiBase() {
  return (
    process.env.PORTFOLIO_CALENDAR_API?.replace(/\/$/, '') || DEFAULT_PORTFOLIO_API
  )
}

async function fetchMonth(year, month) {
  const cachePath = join(CACHE_DIR, `${year}-${month}.json`)
  try {
    const cached = await readFile(cachePath, 'utf8')
    return JSON.parse(cached)
  } catch {
    // cache miss
  }

  const url = `${portfolioApiBase()}/${year}/${month}`

  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    const response = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'User-Agent':
          'react-nepali-datetime-picker/1.0 (+https://github.com/binodnepali/react-nepali-datetime-picker)',
      },
    })

    if (response.status === 429) {
      await sleep(DELAY_MS * Math.pow(2, attempt + 1))
      continue
    }

    if (!response.ok) {
      throw new Error(`Failed to fetch ${url}: ${response.status}`)
    }

    const parsed = await response.json()
    if (!parsed?.days?.length) {
      throw new Error(`Empty month grid from ${url}`)
    }

    await mkdir(CACHE_DIR, { recursive: true })
    await writeFile(cachePath, JSON.stringify(parsed, null, 2))
    await sleep(DELAY_MS)
    return parsed
  }

  throw new Error(`Rate limited after ${MAX_RETRIES} retries: ${url}`)
}

async function runPool(tasks, workerCount) {
  const results = []
  let index = 0

  async function worker() {
    while (index < tasks.length) {
      const current = index
      index += 1
      results[current] = await tasks[current]()
    }
  }

  await Promise.all(Array.from({ length: workerCount }, () => worker()))
  return results
}

function validateData(data) {
  const errors = []

  for (const [year, months] of Object.entries(data)) {
    for (const [month, monthData] of Object.entries(months)) {
      const currentDays = monthData.days.filter(
        (day) => day.bsYear === Number(year) && day.bsMonth === Number(month),
      )

      if (currentDays.length !== monthData.daysInMonth) {
        errors.push(
          `${year}/${month}: daysInMonth mismatch (${monthData.daysInMonth} vs ${currentDays.length})`,
        )
      }

      for (let dayIndex = 1; dayIndex < currentDays.length; dayIndex++) {
        const prev = new Date(currentDays[dayIndex - 1].adDate)
        const next = new Date(currentDays[dayIndex].adDate)
        if (next <= prev) {
          errors.push(
            `${year}/${month}: non-monotonic AD dates at day ${dayIndex + 1}`,
          )
        }
      }
    }
  }

  return errors
}

async function main() {
  const { minYear, maxYear } = parseArgs()
  const tasks = []

  for (let year = minYear; year <= maxYear; year++) {
    for (let month = 1; month <= 12; month++) {
      tasks.push({ year, month })
    }
  }

  console.log(
    `Fetching calendar data for ${minYear}-${maxYear} (${tasks.length} months) from ${portfolioApiBase()} ...`,
  )

  const results = await runPool(
    tasks.map(
      ({ year, month }) =>
        async () => {
          try {
            const monthData = await fetchMonth(year, month)
            process.stdout.write(`✓ ${year}/${month} (${MONTH_NAMES[month - 1]})\n`)
            return { year, month, monthData }
          } catch (error) {
            process.stdout.write(`✗ ${year}/${month}: ${error.message}\n`)
            return { year, month, error }
          }
        },
    ),
    CONCURRENCY,
  )

  const failures = results.filter((result) => result.error)
  if (failures.length > 0) {
    console.warn(`\nWarning: ${failures.length} month(s) failed to fetch.`)
    console.warn(
      'Ensure binodnepali.me is deployed and /api/calendar/{year}/{month} is healthy, then re-run.',
    )
  }

  const data = {}
  for (const { year, month, monthData, error } of results) {
    if (error) continue
    const yearKey = String(year)
    const monthKey = String(month)
    data[yearKey] ??= {}
    data[yearKey][monthKey] = monthData
  }

  const errors = validateData(data)
  if (errors.length > 0) {
    console.warn('Validation warnings:')
    for (const error of errors.slice(0, 20)) {
      console.warn(`  - ${error}`)
    }
  }

  const isFullRange = minYear === MIN_YEAR && maxYear === MAX_YEAR

  if (isFullRange) {
    await mkdir(dirname(OUTPUT_PATH), { recursive: true })
    await writeFile(OUTPUT_PATH, JSON.stringify(data, null, 2))
    console.log(`\nWrote ${OUTPUT_PATH}`)
    console.log(`Years: ${Object.keys(data).length}`)
  } else {
    console.log(
      `\nCache updated for ${minYear}-${maxYear}. Run \`pnpm data:build\` to merge into bs-calendar.json.`,
    )
  }

  if (failures.length > 0) {
    process.exit(1)
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})