# Contributing

## Setup

```bash
pnpm install
pnpm registry:build
pnpm dev
```

## Calendar data

**Hamro Patro** is the ultimate authority for BS month lengths and BS↔AD mapping. This repo does **not** talk to Hamro directly — month grids are fetched from the portfolio API ([binodnepali.me](https://binodnepali.me/calendar)), which scrapes and caches Hamro (`/api/calendar/{year}/{month}`). Update Hamro parsing only in [binodnepali](https://github.com/binodnepali/binodnepali) (`src/server/calendar/`).

Refresh data manually; do **not** fetch on every docs deploy. Committed `bs-calendar.json` is what apps ship; CI validates that file without calling the API.

```bash
# Optional when testing against a preview deploy:
# PORTFOLIO_CALENDAR_API=https://your-preview.binodnepali.me/api/calendar
```

### Local refresh

```bash
# Near-term years (recommended); fills .cache/portfolio-calendar/ then merges
pnpm data:scrape -- --years 2080-2089
pnpm data:build
pnpm data:validate
pnpm test
pnpm registry:build
```

Full range (slow, ~1000 requests):

```bash
pnpm data:scrape -- --years 2000-2089
pnpm data:build
pnpm data:validate
```

### Before you scrape (portfolio deploy)

Picker `data:scrape` calls `https://binodnepali.me/api/calendar/{year}/{month}`. If that 404s, deploy [binodnepali](https://github.com/binodnepali/binodnepali) first — see its `docs/calendar-api.md` (smoke test + optional `deno task warm-picker-grid`).

### Data release (maintainers)

1. **Actions → Refresh calendar data → Run workflow**
   - Default years: `2080-2089` (adjust as needed)
   - Opens a PR with updated `bs-calendar.json` and rebuilt registry JSON
2. **Review the PR** — focus on `daysInMonth` and AD date shifts
3. **Merge to `main`** — docs deploy runs separately; registry JSON updates go out with the merge

Suggested schedule: before Baishakh 1 (Nepali New Year) or when Hamro Patro publishes corrections (deploy portfolio first if the parser changed).

## Registry

After changing files under `registry/web/files` or `registry/native/files`:

```bash
pnpm registry:build
```

Commit updated JSON under `apps/docs/public/r/` and `r-native/`.

## Docs

Edit Markdown under `apps/docs/`. Playground lives in `apps/docs/components/Playground.vue`.

Docs deploy to GitHub Pages on push to `main` (`.github/workflows/docs.yml`). Enable **Settings → Pages → Source: GitHub Actions** once after merge.

## Tests

```bash
pnpm test
pnpm check-types
pnpm release:check
```

## Versioning and releases

See [VERSIONING.md](./VERSIONING.md).

### Conventional commits

Use [Conventional Commits](https://www.conventionalcommits.org/) on `main` so release-please can build the Release PR changelog:

- `feat:` — new registry items, props, tokens (minor)
- `fix:` — bug fixes (patch)
- `data:` — Hamro Patro calendar refresh (patch; changelog **Data** section)
- `feat!:` / `BREAKING CHANGE:` — major

**Squash merge:** GitHub uses the **PR title** as the commit message on `main`. Set the PR title to a conventional commit (e.g. `feat: improve BS wheel picker layout and haptics`), not a free-form sentence like `Enhance UI components…`. CI checks PR titles on pull requests.

Hidden types on `main` (`docs:`, `chore:`, `ci:`, …) do not trigger a Release PR bump by themselves.

### Maintainer release (release-please)

1. Merge feature PRs to `main` (with conventional commits).
2. Run `pnpm registry:build` if needed; commit `apps/docs/public/r/` and `r-native/` in the same PR.
3. **release-please** opens or updates a **Release PR** (e.g. `chore(main): release 2.1.0`).
4. Review the Release PR — CI runs `pnpm release:check`.
5. **Merge the Release PR** when ready → tag `vX.Y.Z` + GitHub Release.
6. **Deploy docs** publishes registry JSON to GitHub Pages on push to `main`.

See [VERSIONING.md](./VERSIONING.md) for bootstrap notes (`2.0.0` baseline, `bootstrap-sha`).
