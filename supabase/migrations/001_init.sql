-- ============================================================================
-- Rubric Learning Platform — Supabase Postgres Schema & RLS Migration
-- File: supabase/migrations/001_init.sql
--
-- How to apply:
-- 1. Open your Supabase Dashboard -> SQL Editor -> New Query.
-- 2. Paste the entire contents of this file and click "Run".
-- ============================================================================

create extension if not exists "pgcrypto";

-- Automatic `updated_at` timestamp helper
create or replace function public.rubric_set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 1. User Profiles & Accounts (`public.rubric_users`)
-- ----------------------------------------------------------------------------
create table if not exists public.rubric_users (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users(id) on delete set null,
  name text not null check (char_length(trim(name)) >= 2),
  email text not null unique,
  password_hash text,
  password_salt text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_rubric_users_email
  on public.rubric_users (lower(email));

drop trigger if exists trg_rubric_users_updated_at on public.rubric_users;
create trigger trg_rubric_users_updated_at
before update on public.rubric_users
for each row execute function public.rubric_set_updated_at();

-- ----------------------------------------------------------------------------
-- 2. Question Attempts & Score History (`public.rubric_question_attempts`)
-- ----------------------------------------------------------------------------
create table if not exists public.rubric_question_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.rubric_users(id) on delete cascade,
  module_slug text not null,
  question_id text not null,
  attempt_number integer not null default 1 check (attempt_number >= 1),
  answer_text text not null,
  score integer not null check (score >= 0 and score <= 100),
  code_accuracy_score integer check (code_accuracy_score >= 0 and code_accuracy_score <= 100),
  clarity_score integer check (clarity_score >= 0 and clarity_score <= 100),
  verdict text not null,
  feedback_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_rubric_attempts_user_question
  on public.rubric_question_attempts (user_id, question_id, created_at desc);

create index if not exists idx_rubric_attempts_user_module
  on public.rubric_question_attempts (user_id, module_slug);

-- ----------------------------------------------------------------------------
-- 3. Sub-Module Progress & 0–100 Scores (`public.rubric_module_progress`)
-- ----------------------------------------------------------------------------
create table if not exists public.rubric_module_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.rubric_users(id) on delete cascade,
  track_slug text not null default 'python-basics',
  module_slug text not null,
  answered_count integer not null default 0 check (answered_count >= 0),
  total_questions integer not null default 5 check (total_questions >= 1),
  completion_percent integer not null default 0 check (completion_percent >= 0 and completion_percent <= 100),
  score_out_of_100 integer not null default 0 check (score_out_of_100 >= 0 and score_out_of_100 <= 100),
  total_attempts integer not null default 0 check (total_attempts >= 0),
  is_completed boolean not null default false,
  updated_at timestamptz not null default now(),
  unique (user_id, module_slug)
);

create index if not exists idx_rubric_module_progress_user
  on public.rubric_module_progress (user_id, track_slug);

drop trigger if exists trg_rubric_module_progress_updated_at on public.rubric_module_progress;
create trigger trg_rubric_module_progress_updated_at
before update on public.rubric_module_progress
for each row execute function public.rubric_set_updated_at();

-- ----------------------------------------------------------------------------
-- 4. Earned Completion Badges (`public.rubric_earned_badges`)
-- ----------------------------------------------------------------------------
create table if not exists public.rubric_earned_badges (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.rubric_users(id) on delete cascade,
  badge_slug text not null,
  badge_title text not null,
  badge_tier text not null,
  completion_percent integer not null default 0 check (completion_percent >= 0 and completion_percent <= 100),
  score_out_of_100 integer not null default 0 check (score_out_of_100 >= 0 and score_out_of_100 <= 100),
  awarded_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, badge_slug)
);

create index if not exists idx_rubric_earned_badges_user
  on public.rubric_earned_badges (user_id);

drop trigger if exists trg_rubric_earned_badges_updated_at on public.rubric_earned_badges;
create trigger trg_rubric_earned_badges_updated_at
before update on public.rubric_earned_badges
for each row execute function public.rubric_set_updated_at();

-- ----------------------------------------------------------------------------
-- 5. Table Grants & Row-Level Security (RLS) Policies
-- Note: Next.js server routes using `SUPABASE_SERVICE_ROLE_KEY` bypass RLS
-- safely on the server, while direct authenticated client access is scoped
-- strictly to the signed-in owner (`auth.uid() = auth_user_id`).
-- ----------------------------------------------------------------------------
grant usage on schema public to postgres, anon, authenticated, service_role;
grant all on table public.rubric_users to postgres, service_role;
grant all on table public.rubric_question_attempts to postgres, service_role;
grant all on table public.rubric_module_progress to postgres, service_role;
grant all on table public.rubric_earned_badges to postgres, service_role;

grant select, insert, update on table public.rubric_users to authenticated;
grant select, insert on table public.rubric_question_attempts to authenticated;
grant select, insert, update on table public.rubric_module_progress to authenticated;
grant select, insert, update on table public.rubric_earned_badges to authenticated;

alter table public.rubric_users enable row level security;
alter table public.rubric_question_attempts enable row level security;
alter table public.rubric_module_progress enable row level security;
alter table public.rubric_earned_badges enable row level security;

-- rubric_users policies
drop policy if exists "Users can view own profile" on public.rubric_users;
create policy "Users can view own profile"
  on public.rubric_users for select
  using (auth.uid() = auth_user_id);

drop policy if exists "Users can insert own profile" on public.rubric_users;
create policy "Users can insert own profile"
  on public.rubric_users for insert
  with check (auth.uid() = auth_user_id);

drop policy if exists "Users can update own profile" on public.rubric_users;
create policy "Users can update own profile"
  on public.rubric_users for update
  using (auth.uid() = auth_user_id)
  with check (auth.uid() = auth_user_id);

-- rubric_question_attempts policies
drop policy if exists "Users can view own attempts" on public.rubric_question_attempts;
create policy "Users can view own attempts"
  on public.rubric_question_attempts for select
  using (
    exists (
      select 1 from public.rubric_users u
      where u.id = rubric_question_attempts.user_id
        and u.auth_user_id = auth.uid()
    )
  );

drop policy if exists "Users can insert own attempts" on public.rubric_question_attempts;
create policy "Users can insert own attempts"
  on public.rubric_question_attempts for insert
  with check (
    exists (
      select 1 from public.rubric_users u
      where u.id = rubric_question_attempts.user_id
        and u.auth_user_id = auth.uid()
    )
  );

-- rubric_module_progress policies
drop policy if exists "Users can view own module progress" on public.rubric_module_progress;
create policy "Users can view own module progress"
  on public.rubric_module_progress for select
  using (
    exists (
      select 1 from public.rubric_users u
      where u.id = rubric_module_progress.user_id
        and u.auth_user_id = auth.uid()
    )
  );

drop policy if exists "Users can upsert own module progress" on public.rubric_module_progress;
create policy "Users can upsert own module progress"
  on public.rubric_module_progress for all
  using (
    exists (
      select 1 from public.rubric_users u
      where u.id = rubric_module_progress.user_id
        and u.auth_user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.rubric_users u
      where u.id = rubric_module_progress.user_id
        and u.auth_user_id = auth.uid()
    )
  );

-- rubric_earned_badges policies
drop policy if exists "Users can view own badges" on public.rubric_earned_badges;
create policy "Users can view own badges"
  on public.rubric_earned_badges for select
  using (
    exists (
      select 1 from public.rubric_users u
      where u.id = rubric_earned_badges.user_id
        and u.auth_user_id = auth.uid()
    )
  );

drop policy if exists "Users can upsert own badges" on public.rubric_earned_badges;
create policy "Users can upsert own badges"
  on public.rubric_earned_badges for all
  using (
    exists (
      select 1 from public.rubric_users u
      where u.id = rubric_earned_badges.user_id
        and u.auth_user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.rubric_users u
      where u.id = rubric_earned_badges.user_id
        and u.auth_user_id = auth.uid()
    )
  );
