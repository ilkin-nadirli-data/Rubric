# Rubric — Supabase Database Setup

## 1. Run the SQL Migration in Supabase
1. Create or open a project at [supabase.com](https://supabase.com).
2. In the left sidebar, open **SQL Editor** → **New query**.
3. Copy and paste the full contents of [`migrations/001_init.sql`](./migrations/001_init.sql) and click **Run**.

This creates:
- `public.rubric_users` — Registered user profiles and accounts
- `public.rubric_question_attempts` — Full per-question attempt history, answers, 0–100 scores, and 3-part feedback JSON
- `public.rubric_module_progress` — Aggregated 0–100 sub-module scores and completion percentages
- `public.rubric_earned_badges` — Awarded sub-module and master track badges
- Indexes, `updated_at` triggers, and Row-Level Security (RLS) policies

## 2. Add Environment Variables (Local `.env.local` & Netlify)
From **Supabase Dashboard → Project Settings → API**, copy:
- `NEXT_PUBLIC_SUPABASE_URL` (Project URL)
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` (`anon` `public` key)
- `SUPABASE_SERVICE_ROLE_KEY` (`service_role` `secret` key — **server-only**, never prefix with `NEXT_PUBLIC_`)

If these variables are not set yet, Rubric automatically falls back to local browser storage + signed HTTP-only session cookies without any errors.
