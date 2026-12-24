# LiftDex

**The Trophy & Mastery Dex for Hevy.**

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-6-2D3748?logo=prisma&logoColor=white)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-18-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-1780EA.svg)](LICENSE)

Built for **Hevy Labs 2026**, LiftDex connects to your Hevy account via read-only OAuth 2.0 and turns your real workout history into Bronze-to-Platinum trophies, interactive RPG mastery trees, dynamic lifter classes, and community rarity stats.

![LiftDex Mastery Trees Preview](docs/preview-mastery-trees.png)

## Features

- **Read-Only Hevy OAuth 2.0**: Requests strictly `read-profile`, `read-workout`, `read-exercise`, and `read-body-measurement`. Tokens are encrypted at rest with AES-256-GCM and refreshed automatically with atomic single-use rotation.
- **Rate-Limit-Safe Sync & Webhooks**: Global caching of Hevy `exercise_templates`, paginated initial import, incremental sync via `/v1/workouts/events`, and HMAC-SHA256 verified `workout.created` webhooks.
- **Deterministic Achievement Engine**: 27 multi-tier achievements (100+ Bronze, Silver, Gold, and Platinum milestones) across 5 branches (*Strength & Intensity*, *Volume & Endurance*, *Discipline & Streaks*, *Mastery & Craft*, and *Fun & Secrets*), fully unit-tested with Vitest.
- **Hevy-Native Dark & Light UI**: Designed to feel like a native extension of Hevy with bespoke geometric SVG medal emblems, interactive connected mastery trees, a 4-tier segmented threshold inspector, and a searchable Trophy Dex.
- **Instant Demo Mode**: Explore the complete workspace on `/` powered by the exact same engine before connecting a Hevy account.

## Tech Stack

- **Frontend**: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide Icons
- **Backend**: Next.js Route Handlers, Zod, Node native `crypto` (AES-256-GCM & HMAC-SHA256)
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

## License

MIT — see [LICENSE](LICENSE).
