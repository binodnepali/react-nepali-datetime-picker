# Data Source

Calendar grid data is fetched from the [portfolio calendar API](https://binodnepali.me/api/calendar/2083/9) (`GET /api/calendar/{year}/{month}`), which scrapes Hamro Patro. Grids are merged into committed `lib/bs-day-picker/data/bs-calendar.json`.

Hamro Patro scraping and bootstrap parsing live only in [binodnepali](https://github.com/binodnepali/binodnepali).

## Regenerate data

From the monorepo root (requires `binodnepali.me` to be up, or set `PORTFOLIO_CALENDAR_API`):

```bash
# Fetch month grids (rate-limited; resumes from .cache/portfolio-calendar/)
pnpm data:scrape -- --years 2080-2089

# Build full dataset (legacy grid + portfolio month overlays)
pnpm data:build

# Validate grid integrity and spot-checks
pnpm data:validate
```

Maintainers can also run **Actions → Refresh calendar data** to open a PR automatically. See [Contributing — Data release](https://github.com/binodnepali/react-nepali-datetime-picker/blob/main/CONTRIBUTING.md#data-release-maintainers).

## What gets committed

| Path | Role |
|------|------|
| `packages/core/src/data/bs-calendar.json` | Source of truth copied into registry |
| `registry/*/files/lib/bs-day-picker/data/` | Built by `pnpm registry:build` |
| `apps/docs/public/r*` | Published registry JSON |

Do not hand-edit registry copies of `bs-calendar.json`.

## Year range

`2000` – `2089` BS (matching Hamro Patro navigation).

## Festivals and holidays

Event labels and holiday flags come from the portfolio scrape of Hamro Patro. Re-run `data:scrape` after portfolio deploys when the calendar changes.