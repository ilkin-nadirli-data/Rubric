# Rubric — Interactive Python Practice, AI Rubric Grading & Cloud Progress

**Rubric** is a production-grade Next.js 15 (App Router), TypeScript, Tailwind CSS, Supabase, and React Three Fiber learning platform where learners solve HackerRank-style Python tasks, test real Python 3 code in the browser, receive structured 3-part Gemini AI feedback (**What's Right**, **What's Missing**, **How to Improve**), track attempt history and **0–100 sub-module scores**, and download shareable **completion badges**.

## Key Features

1. **Supabase Cloud Persistence + Seamless Local Fallback:**
   - Complete Postgres schema & RLS policies in `supabase/migrations/001_init.sql` (`rubric_users`, `rubric_question_attempts`, `rubric_module_progress`, `rubric_earned_badges`).
   - Automatic cloud sync for sign-up, sign-in, 1-click Demo Account, guest-progress merging, attempt history, 0–100 scores, and earned badges—falling back cleanly to browser storage + HMAC session cookies when Supabase env vars are not set yet.
2. **Interactive Learning & HackerRank-Style Tools:**
   - **In-Browser Python 3 Sandbox:** Runs real Python 3 via Pyodide WebAssembly inside an isolated Web Worker with 4.5s infinite-loop protection, live `stdout`/traceback output, and sample test checks.
   - **2-Tier Progressive Hints (`Need a Hint?`):** Level 1 conceptual nudge (zero code giveaway) and Level 2 step-by-step structural clues.
   - **Attempt History & Score Progression:** Inspect every past attempt, code draft, and 3-part feedback timeline (`Attempt 1 -> Latest`).
   - **Dual Sub-Scores & Input Guardrails:** Separates `Code & Logic Accuracy` (`0–100`) from `Explanation & Clarity` (`0–100`) and protects against empty, gibberish, or unmodified starter-code submissions.
3. **8 Python Basics Sub-Modules (40 Hands-On Challenges):**
   - Covers data types, conditionals/loops, data structures, functions & error handling, Modules 1–4 integration challenges, dictionaries/sets/comprehensions, strings/files/modules, and functions deep dive/iterators.
4. **Shareable Badge Cards, Weak-Spot Guidance & Protected `/admin`:**
   - Download crisp PNG/SVG completion badge certificates or copy shareable summaries from `/profile` and `/tracks/python-basics`.
   - One-click **Practice Weak Spot** recommendations targeting incomplete or lowest-scoring sub-modules.
   - Protected `/admin` dashboard gated by `ADMIN_ACCESS_KEY` or `ADMIN_EMAIL`.
5. **5-Key Gemini API Automatic Failover:**
   - Rotates across `GEMINI_API_KEY_1`..`GEMINI_API_KEY_5` (plus `GEMINI_API_KEY`) with automatic cooldowns and model fallback.

## Local Setup

```bash
cp .env.example .env.local
npm install
npm run dev
```


For centralized cloud persistence, paste `supabase/migrations/001_init.sql` into the **Supabase Dashboard → SQL Editor** and click **Run**, then add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `ADMIN_ACCESS_KEY` to `.env.local` (and Netlify Environment Variables).
