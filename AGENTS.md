# LiftDex — Project Context for Agents

**Read First:** Before planning, reviewing, or suggesting next steps, read the living project note in Obsidian (`01 - Projets/LiftDex.md`) via `obsidian_read_note`, plus `docs/JUDGE_GUIDE.md` and `docs/LAUNCH_KIT.md`.

## Product & Contest Status
- **App:** LiftDex — The Trophy & Mastery Dex for Hevy (`https://liftdex.vercel.app`, repo `NewGamer62/liftdex`).
- **Contest:** Hevy Labs 2026 — Category: **Data Visualization** (deadline: Jan 16, 2027 23:59 PST).
- **Shipped:** 39 deterministic achievements (156 Bronze-to-Platinum milestones across 5 connected SVG mastery trees), read-only Hevy OAuth 2.0 (4 scopes, AES-256-GCM encrypted tokens, atomic rotation), HMAC-SHA256 webhooks, private-by-default `/u/[username]` profiles, 1-click deletion (`/privacy`), `/methodology`, PNG exports (Story 9:16, Square 1:1, OG 1200x630), First-sync Trophy Reveal, full EN/FR/ES/DE i18n + Settings view, WCAG AA + Lighthouse 100/100/100/100, 42/42 Vitest tests.
- **Launch Status:** Trailer & Discord/Reddit showcase already posted; OAuth review already requested on `developers.hevy.com/apps`. Remaining milestone: Typeform submission before Jan 16, 2027.

## Stack & Key Paths
- **Stack:** Next.js 16 (App Router, Cache Components / PPR), React 19, TypeScript strict, Tailwind CSS v4, Prisma 6, Neon PostgreSQL (`iad1`), Vercel, Vitest.
- **Core modules:**
  - `src/lib/hevy/` — OAuth client, rate-limit-safe incremental sync, webhook handler.
  - `src/lib/achievements/` — Pure deterministic engine (`catalog.ts`, `engine.ts`, `demo.ts`). Big 3 lifts match official Hevy `exercise_template_id`s (`79D0BB3A`, `D04AC939`, `C6272009`) with `reps >= 1`.
  - `src/lib/i18n/` — Zero-dependency EN/FR/ES/DE dictionaries (`ui.ts`, `catalog.ts`, `pages.ts`).
  - `src/components/` — Hevy-native Dark/Light UI (`AppShell`, `MasteryTreeCanvas`, `MedalEmblem`, `LiftDexExplorer`, `TrophyCardExportButton`, `TrophyRevealModal`, `SettingsView`).

## Engineering Rules
- **Next.js 16:** Keep dynamic `cookies()`/`headers()` inside `<Suspense>` boundaries. `postinstall` runs `prisma generate`; `vercel-build` runs `prisma generate && next build`.
- **Verification:** Always run `npm run lint`, `npm test`, and `npm run build` before committing.
- **Git & Privacy:** Feature branches (`feat/*`, `fix/*`) merged `--no-ff` into `master`; run `privacy_guard_scan` before commit/push. Never commit `.env`, `.env.local`, or `.pgdata/`.
