# LiftDex - 30-Second Judge Walkthrough

Live URL: https://liftdex.vercel.app
Category: **Data Visualization**
Source: https://github.com/NewGamer62/liftdex

No login is required to evaluate the full interface and card generator. Judges connecting a Hevy account do **not** count toward the 10-test-user OAuth limit while OAuth review is pending.

## Fast Test Plan

1. **Open the instant demo** at `https://liftdex.vercel.app/`.
   You land on `@alex_iron`, evaluated live by the exact same deterministic TypeScript engine used for real accounts.
2. **Preview the Trophy Reveal** by clicking **Preview Trophy Reveal** inside the Overview banner.
   This is the summary modal real users see right after their first Hevy sync (or when unlocking new trophies/XP on a manual sync).
3. **Export a PNG Trophy Card** by clicking **Export card** in the top header.
   Switch between **Story (9:16)**, **Square (1:1)**, and **Landscape (OG)**, inspect the live preview, and click **Download PNG**.
4. **Inspect the 5 Mastery Trees** via **Mastery trees** in the sidebar.
   Click any node to open the 4-tier threshold inspector (Bronze, Silver, Gold, Platinum). Toggle light/dark mode from the header.
5. **Filter the Trophy Dex** via **Trophy dex** in the sidebar.
   Verify all **38 achievements** (including hidden secret badges in *Fun & Secrets*).
6. **Review Methodology & Privacy**:
   - `https://liftdex.vercel.app/methodology` documents the exact XP formula, RPG class assignment, language-independent Hevy `exercise_template_id` matching (`79D0BB3A`, `D04AC939`, `C6272009`), and rarity percentage calculation.
   - `https://liftdex.vercel.app/privacy` documents read-only OAuth scopes, AES-256-GCM encryption, private-by-default profiles, and 1-click permanent account deletion.
7. **Optional: Test live OAuth** by clicking **Connect with Hevy**.
   - Scopes requested are strictly read-only: `read-profile`, `read-workout`, `read-exercise`, `read-body-measurement`.
   - First login automatically runs `/api/sync` and opens the **Trophy Reveal** modal.
   - Your profile starts **Private** by default. Toggle **Private -> Public** in the header only if you want to test `/u/<your-username>` and public OG previews.
   - Visit `/privacy` while signed in and click **Delete my account & data** to verify full cascading deletion and session clearing.

## Key Differentiators

- Structured, connected **mastery trees** instead of flat lists of cards or single-session recaps.
- Real **community rarity percentages** across all connected users (aggregate counts only, zero cross-user data leaks).
- Multi-discipline inclusion covering strength, calisthenics, cardio/marathon, hybrid sessions, machines, and dumbbells.
- Zero AI/LLM black-box scoring: every milestone is 100% deterministic and reproducible.

*LiftDex is an independent companion for Hevy, not affiliated with, run, or endorsed by Hevy.*
