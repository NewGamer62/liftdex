# LiftDex

**The Trophy & Mastery Dex for Hevy.**

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-6-2D3748?logo=prisma&logoColor=white)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-18-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-1780EA.svg)](LICENSE)

Built for **Hevy Labs 2026 - Category: Data Visualization**. LiftDex connects to your Hevy account via read-only OAuth 2.0 and transforms your workout history into 39 Bronze-to-Platinum trophies (156 milestones), 5 connected RPG mastery trees, real community rarity percentages, and exportable 9:16 Story, 1:1 Square, and 1200x630 OG Trophy Cards.

Live app: [https://liftdex.vercel.app](https://liftdex.vercel.app)

![LiftDex Mastery Trees Preview](docs/preview-mastery-trees.png)

## 30-Second Judge Walkthrough

Start on [liftdex.vercel.app](https://liftdex.vercel.app) with no login required, or read the full checklist in [docs/JUDGE_GUIDE.md](docs/JUDGE_GUIDE.md).

1. **Instant Demo**: Explore `@alex_iron` on `/` powered by the exact same deterministic engine used for real accounts.
2. **Trophy Reveal Preview**: Click **Preview Trophy Reveal** in the Overview banner to see the first-sync unlock summary.
3. **Export Trophy Cards**: Click **Export card** in the top bar to preview and download live PNGs in **Story (9:16)**, **Square (1:1)**, and **Landscape (OG)** formats.
4. **Mastery Trees & Dex**: Switch to **Mastery trees** to inspect the 5 connected SVG graphs, or **Trophy dex** to filter all 39 achievements including secret chaos trophies.
5. **Transparency & Privacy**: Check [`/methodology`](https://liftdex.vercel.app/methodology) for exact deterministic formulas and [`/privacy`](https://liftdex.vercel.app/privacy) for read-only scopes, private-by-default profiles, and 1-click account deletion.

## Features

- **Connected Mastery Trees**: Visual progression graphs across 5 branches (*Strength & Calisthenics*, *Volume & Endurance*, *Discipline & Streaks*, *Mastery & Craft*, and *Fun & Secrets*), with WCAG AA contrast and zero layout shift.
- **Deterministic Achievement Engine**: 39 multi-tier achievements (156 Bronze, Silver, Gold, and Platinum milestones) with official Hevy `exercise_template_id` matching across languages (EN/FR/ES/DE), zero AI/LLM scoring, and 42 automated Vitest unit tests.
- **Multi-Language Interface (EN / FR / ES / DE)**: Full UI localization with a dedicated Settings view and persistent Hevy-native Dark/Light theme switching.
- **Viral Trophy Card Export**: On-demand PNG cards in 9:16 Story (`1080x1920`), 1:1 Square (`1080x1080`), and Landscape OG (`1200x630`) formats, plus opt-in public profiles at `/u/[username]`.
- **First-Sync Trophy Reveal**: Summarizes unlocked trophies, tier tally, assigned RPG class, and top 3 rarest milestones after syncing your real Hevy history.
- **Read-Only Hevy OAuth 2.0 & Privacy by Default**: Requests strictly `read-profile`, `read-workout`, `read-exercise`, and `read-body-measurement`. Tokens are encrypted at rest with AES-256-GCM and rotated atomically. New profiles start **private by default** with 1-click permanent account deletion on `/privacy`.
- **Rate-Limit-Safe Sync & Webhooks**: Global caching of Hevy `exercise_templates`, paginated initial import, incremental sync via `/v1/workouts/events`, and HMAC-SHA256 verified `workout.created` webhooks.

## Tech Stack

- **Frontend**: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide Icons, bespoke SVG medal emblems
- **Backend**: Next.js Route Handlers, Zod, `next/og` (`ImageResponse`), Node native `crypto` (AES-256-GCM & HMAC-SHA256)
- **Database**: PostgreSQL + Prisma ORM
- **Testing**: Vitest

## Quick Start

1. **Install dependencies and configure environment**

```bash
npm install
cp .env.example .env.local
```

Fill in `DATABASE_URL`, `HEVY_CLIENT_ID`, `HEVY_CLIENT_SECRET`, `ENCRYPTION_KEY`, and `SESSION_SECRET` in `.env.local` (and `DATABASE_URL` in `.env` for Prisma CLI).

2. **Push the Prisma schema**

```bash
npx prisma db push
```

3. **Run tests and start the dev server**

```bash
npm test
npm run dev
```

Open `http://localhost:3000` and configure `http://localhost:3000/api/auth/callback` as the Redirect URI in your [Hevy Developer Portal](https://developers.hevy.com/apps).

## Disclaimer

LiftDex is an independent companion project built for Hevy Labs. It is not affiliated with, run, or endorsed by Hevy.

## License

MIT - see [LICENSE](LICENSE).
