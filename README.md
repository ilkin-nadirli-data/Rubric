# Rubric — Open-Ended Python Practice & AI Rubric Feedback

**Rubric** is a Next.js (App Router), TypeScript, Tailwind CSS, and React Three Fiber learning platform where learners explain Python concepts in plain English, receive structured 3-part Gemini AI feedback (**What's Right**, **What's Missing**, **How to Improve**), earn **0–100 sub-module scores**, and collect **custom completion-% badges**.

## Key Features

1. **Multi-Key Gemini API with Automatic Failover (5 Keys):**
   - Server-side pool reads `GEMINI_API_KEY_1` through `GEMINI_API_KEY_5` (plus `GEMINI_API_KEY` fallback) via `@google/genai`.
   - Spreads requests round-robin across healthy keys and automatically cools down and fails over to the next key on `429` rate limits, quota exhaustion, auth issues, or transient errors.
   - Falls back cleanly to the deterministic local rubric engine when no keys are set.
2. **Python Basics Track & 7 Sub-Modules (35 Open-Ended Questions):**
   - `intro-data-types` — Intro to Python & Basic Data Types (5 questions)
   - `conditionals-loops` — Conditionals & Loops (Program Logic) (5 questions)
   - `data-structures` — Data Structures (5 questions)
   - `functions-errors-wrapup` — Functions, Errors & Wrap-Up (5 questions)
   - `dicts-sets-comprehensions` — Dictionaries, Sets & Comprehensions (5 questions)
   - `strings-files-modules` — Strings, Files & Modules (5 questions)
   - `functions-deep-dive-iterators` — Functions Deep Dive & Iterators (5 questions)
3. **Accounts, 0–100 Scoring & Custom Badges:**
   - Sign up, sign in, sign out, or launch a 1-click Demo Account (passwords hashed with SHA-256 + salt, synced with an HTTP-only HMAC-signed session cookie + persistent per-user browser profile storage, automatically merging guest progress).
   - Every sub-module calculates a 0–100 score and unlocks a tiered custom badge (`Mastery`, `Proficient`, `Explorer`, `Finisher`) displaying the exact completion percentage (`0%`–`100% Completed`).

## Local Setup

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open `http://localhost:3000`.
