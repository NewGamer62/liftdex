# LiftDex - Hevy Labs Launch Kit

Ready-to-paste copy for Discord, Reddit, the Typeform submission, and the 45-second demo video.

---

## 1. Discord `#feedback-and-testing` (Recruiting First 10 Testers)

```text
Hey everyone! Just deployed **LiftDex** for Hevy Labs (Data Visualization) and looking for up to 10 early testers to try it with real workout logs and stress-test the rarity percentages.

Live app + instant demo (no login required): https://liftdex.vercel.app

What it does:
- Connects via strictly read-only Hevy OAuth (`read-profile`, `read-workout`, `read-exercise`, `read-body-measurement`)
- Evaluates 38 multi-tier achievements (152 Bronze -> Platinum milestones) across 5 connected SVG mastery trees
- Assigns an RPG class and level from your real training history (strength, calisthenics, cardio, hybrid, machines, streaks, and hidden chaos badges)
- Exports shareable PNG Trophy Cards in **Story (9:16)**, **Square (1:1)**, and **Landscape (OG)** formats
- Matches Big 3 lifts via Hevy's official `exercise_template_id` so it works across languages (EN/FR/ES)

Privacy:
- Profiles are **private by default** (explicit opt-in to enable `/u/<username>`)
- 1-click permanent account & data deletion on `/privacy`
- Exact deterministic rules documented on `/methodology` (zero AI black-box scores)

Would love feedback on:
1. Trophy thresholds (too easy / too brutal for your discipline?)
2. Story 9:16 card readability
3. First-sync Trophy Reveal modal

Source (MIT): https://github.com/NewGamer62/liftdex
```

---

## 2. Discord `#project-showcase`

```text
**LiftDex - The Trophy & Mastery Dex for Hevy** (Category: Data Visualization)

Live: https://liftdex.vercel.app
Methodology: https://liftdex.vercel.app/methodology
Privacy: https://liftdex.vercel.app/privacy
GitHub (MIT): https://github.com/NewGamer62/liftdex

Hevy tracks your lifts, PRs, and volume really well, but there is no PlayStation/Steam-style trophy layer tying a whole training career together. LiftDex turns your real Hevy history into a structured visual progression system:

- **5 Connected Mastery Trees**: Strength & Calisthenics, Volume & Endurance, Discipline & Streaks, Mastery & Craft, and Fun & Secrets (38 achievements / 152 Bronze-to-Platinum milestones)
- **Community Rarity %**: See what percentage of connected lifters unlocked each trophy (aggregate counts only)
- **First-Sync Trophy Reveal**: Connect Hevy and immediately see your earned count, medal tally, RPG class, and top 3 rarest trophies
- **Exportable Trophy Cards**: Download clean PNGs in 9:16 Story, 1:1 Square, and 1200x630 OG formats
- **Multi-language & Multi-discipline**: Uses official Hevy `exercise_template_id`s for the Big 3 and rewards calisthenics, marathon/cardio, hybrid sessions, dumbbells, and machines

Instant demo runs right on `/` with no sign-in needed (click **Preview Trophy Reveal** or **Export card** to test the full flow in 30 seconds). Strictly read-only OAuth, AES-256-GCM encrypted tokens, private profiles by default, and 1-click deletion on `/privacy`.

*Independent companion project, not affiliated with or endorsed by Hevy.*
```

---

## 3. Reddit `r/Hevy` Showcase Post

**Title:** `I built LiftDex: a PlayStation/Steam-style Trophy & Mastery Dex for your Hevy workouts (free, read-only OAuth)`

```text
I built LiftDex for the Hevy Labs competition because I always wished Hevy had a long-term trophy layer connecting strength, calisthenics, cardio, and consistency across years of logging.

You can try the instant demo without creating an account here: https://liftdex.vercel.app

Highlights:
- 38 achievements (152 Bronze, Silver, Gold, and Platinum milestones) organized into 5 connected mastery trees
- Real community rarity % once you connect (aggregate counts only)
- Downloadable PNG Trophy Cards in Instagram Story (9:16), Square (1:1), and Landscape (OG) sizes
- First-sync Trophy Reveal showing your assigned RPG class, level, and top 3 rarest trophies
- Works across languages (uses official Hevy exercise template IDs for Bench/Squat/Deadlift)
- Includes calisthenics, weighted calisthenics, marathon/cardio, and hybrid achievements (not just barbell powerlifting)

Privacy / security notes:
- Read-only OAuth only (never modifies your workouts or routines)
- New profiles start **private by default** - public `/u/<username>` links are strictly opt-in
- Open source (MIT), deterministic formulas on `/methodology`, and 1-click account deletion on `/privacy`

Would love to hear which trophy thresholds feel too easy or too brutal, and what fun/secret achievement ideas I should add next.
(Independent project built for Hevy Labs, not affiliated with or endorsed by Hevy.)
```

---

## 4. Typeform Submission Answers

- **Project Name:** LiftDex
- **Category:** **Data Visualization**
- **Live URL:** `https://liftdex.vercel.app`
- **Repository URL:** `https://github.com/NewGamer62/liftdex`
- **One-line tagline:** The Trophy & Mastery Dex for Hevy - 38 multi-tier achievements across 5 connected SVG mastery trees, community rarity stats, and exportable PNG Trophy Cards.
- **Short description:**
  LiftDex turns any Hevy training history into a visual, game-like mastery map built with strictly read-only OAuth 2.0. It evaluates 38 deterministic achievements (152 Bronze-to-Platinum milestones) across Strength & Calisthenics, Volume & Endurance, Discipline & Streaks, Mastery & Craft, and Fun & Secrets, using official Hevy `exercise_template_id`s so it works across languages. Users get an instant first-sync Trophy Reveal, a private-by-default dashboard with optional public `/u/<username>` links, aggregate community rarity percentages, and one-click PNG exports in Story (9:16), Square (1:1), and Landscape OG formats. Zero AI black-box scoring; full formulas live on `/methodology`, and encrypted tokens + 1-click permanent account deletion live on `/privacy`.
- **Judge testing instructions:**
  1. Open `https://liftdex.vercel.app` (no login required to explore `@alex_iron`).
  2. Click **Preview Trophy Reveal** on the Overview banner to inspect the first-sync modal.
  3. Click **Export card** in the header and switch between Story (9:16), Square (1:1), and Landscape (OG), then download a PNG.
  4. Explore **Mastery trees** (5 SVG graphs + 4-tier threshold inspector) and **Trophy dex** (all 38 achievements + secret badges).
  5. Visit `/methodology` for exact deterministic rules and `/privacy` for read-only scopes and 1-click deletion.
  6. Optional: click **Connect with Hevy** to run read-only OAuth on your own workouts; profiles start private by default and you can delete your stored data in one click on `/privacy`.

---

## 5. 45-Second Demo Video Shot List

1. **0:00-0:08 (Hook & Overview):** Open `https://liftdex.vercel.app` in dark mode showing Level, Trophies earned, Dominant class, and Next up progress rows.
2. **0:08-0:16 (Trophy Reveal):** Click **Preview Trophy Reveal** -> highlight unlocked count, Platinum/Gold/Silver/Bronze tally, and Top 3 rarest trophies.
3. **0:16-0:28 (Mastery Trees & Thresholds):** Switch to **Mastery trees**, click through *Strength & Calisthenics* and *Fun & Secrets*, click a node to show the 4-tier segmented inspector, and toggle Light/Dark mode.
4. **0:28-0:38 (Viral Story Card Export):** Click **Export card**, switch **Square (1:1)** -> **Story (9:16)** showing the 5-branch XP bars and rarest trophies, and click **Download PNG**.
5. **0:38-0:45 (Trust & CTA):** Flash `/methodology` and `/privacy` (read-only OAuth, private by default, 1-click delete) -> end card with `liftdex.vercel.app`.
