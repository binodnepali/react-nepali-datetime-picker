# react-nepali-datetime-picker — AGENTS.md (Tier 2)

> **Tier 3:** [`docs/agents/registry-reference.md`](docs/agents/registry-reference.md) · **Product docs:** [binodnepali.github.io/react-nepali-datetime-picker](https://binodnepali.github.io/react-nepali-datetime-picker/)

**Version:** 2.4.0 · **Node:** ≥22 · **pnpm:** 10.28.0 · **Last reviewed:** October 12, 2026

Registry-first Bikram Sambat pickers — consumers install via **shadcn CLI** (no npm runtime package).

---

## Agent context tiers

| Tier | File | When to load |
|------|------|--------------|
| 2 | This file | Layout, commands, where to edit |
| 3 | `docs/agents/registry-reference.md` | Pipeline detail, web/native conventions, consumer install |

---

## Surfaces

| Surface | Registry | Namespace |
|---------|----------|-----------|
| Web | `apps/docs/public/r/` | `@react-nepali-datetime-picker` |
| Native | `apps/docs/public/r-native/` | `@react-nepali-datetime-picker-native` |

Install order: `bs-calendar` → `bs-date-picker` → `bs-time-picker` → `bs-datetime-picker`

---

## Layout

```
packages/core/           # Headless BS engine (source of truth)
registry/web|native/     # shadcn UI sources
apps/docs/               # VitePress + built registry JSON
scripts/build-registry.mjs
```

---

## Commands

```bash
pnpm install
pnpm registry:build      # after core/registry changes — commit public/r*
pnpm dev                 # VitePress
pnpm registry:serve      # :4310 local registry JSON
pnpm test && pnpm check-types && pnpm lint
pnpm release:check       # CI gate
```

Calendar data (portfolio API → cache): `pnpm data:scrape` → `data:build` → `data:validate` → `registry:build` — Hamro scraping only in `binodnepali` repo

---

## Where to edit

| Task | Location |
|------|----------|
| BS calendar logic | `packages/core/src/` → `registry:build` |
| Nepal wall clock / BS→UTC | `packages/core/src/time/nepal-wall-clock.ts`, `time/datetime.ts` (`toAdDate`, `formatBsAdDateHint`) |
| Web picker UI | `registry/web/files/components/` |
| Native picker UI | `registry/native/files/components/ui/` |
| Registry manifests | `scripts/build-registry.mjs` |
| User docs | `apps/docs/*.md` |

**Do not** hand-edit copied files under `registry/*/files/lib/bs-day-picker/` — overwritten by build.

Pipeline, conventions, consumer install: [`docs/agents/registry-reference.md`](docs/agents/registry-reference.md)

---

## Releases

release-please on `main` — semver on root `package.json`, git tags (not npm). Conventional commits: `feat:`, `fix:`, `data:`.

**Keep this file under ~200 lines.**
