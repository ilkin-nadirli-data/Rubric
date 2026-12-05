import { timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { pythonBasicsTrack } from "@/data";
import { getSessionUserFromCookies } from "@/lib/sessionCookie";
import { getSupabaseServerClient } from "@/lib/supabase/server";

function cleanSecret(raw: string | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim().replace(/^['"]|['"]$/g, "").trim();
  if (
    !trimmed ||
    trimmed.includes("replace-with") ||
    trimmed.includes("your-admin")
  ) {
    return null;
  }
  return trimmed;
}

function safeEquals(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export interface AdminUserOverview {
  id: string;
  name: string;
  email: string;
  isDemo: boolean;
  createdAt: string;
  source: "supabase" | "local-device";
  trackCompletionPercent: number;
  trackScoreOutOf100: number;
  answeredQuestions: number;
  totalQuestions: number;
  totalAttempts: number;
  completedSubModules: number;
  totalSubModules: number;
  modules: Array<{
    moduleSlug: string;
    moduleTitle: string;
    completionPercent: number;
    scoreOutOf100: number;
    answeredCount: number;
    totalQuestions: number;
    totalAttempts: number;
    isCompleted: boolean;
  }>;
  badges: Array<{
    badgeSlug: string;
    badgeTitle: string;
    badgeTier: string;
    scoreOutOf100: number;
    completionPercent: number;
  }>;
}

export async function GET(request: Request) {
  const configuredKey = cleanSecret(process.env.ADMIN_ACCESS_KEY);
  const configuredEmail = cleanSecret(process.env.ADMIN_EMAIL)?.toLowerCase();

  if (!configuredKey && !configuredEmail) {
    return NextResponse.json(
      {
        authorized: false,
        adminConfigured: false,
        error:
          "Admin route is locked by default. Configure ADMIN_ACCESS_KEY or ADMIN_EMAIL in your .env.local / Netlify Environment Variables to enable admin access.",
      },
      { status: 403 }
    );
  }

  const providedKey = request.headers.get("x-admin-key")?.trim() ?? "";
  const sessionUser = await getSessionUserFromCookies();

  const keyAuthorized = Boolean(
    configuredKey && providedKey && safeEquals(providedKey, configuredKey)
  );
  const emailAuthorized = Boolean(
    configuredEmail &&
      sessionUser?.email &&
      sessionUser.email.trim().toLowerCase() === configuredEmail
  );

  if (!keyAuthorized && !emailAuthorized) {
    return NextResponse.json(
      {
        authorized: false,
        adminConfigured: true,
        supportsKey: Boolean(configuredKey),
        supportsEmail: Boolean(configuredEmail),
        error: providedKey
          ? "Invalid Admin Access Key."
          : "Enter your Admin Access Key or sign in with the authorized Admin email.",
      },
      { status: 401 }
    );
  }

  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({
      authorized: true,
      supabaseConfigured: false,
      users: [] as AdminUserOverview[],
      notice:
        "Supabase is not configured on the server yet. Once NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY are set and 001_init.sql is run, all cloud accounts will appear here automatically.",
    });
  }

  try {
    const [usersRes, modProgressRes, badgesRes, attemptsRes] =
      await Promise.all([
        supabase
          .from("rubric_users")
          .select("id, name, email, is_demo, created_at")
          .order("created_at", { ascending: false })
          .limit(250),
        supabase
          .from("rubric_module_progress")
          .select(
            "user_id, module_slug, answered_count, total_questions, completion_percent, score_out_of_100, total_attempts, is_completed"
          ),
        supabase
          .from("rubric_earned_badges")
          .select(
            "user_id, badge_slug, badge_title, badge_tier, completion_percent, score_out_of_100"
          ),
        supabase
          .from("rubric_question_attempts")
          .select("user_id, question_id, score"),
      ]);

    if (usersRes.error) {
      return NextResponse.json({
        authorized: true,
        supabaseConfigured: true,
        schemaMissing: true,
        users: [] as AdminUserOverview[],
        notice: `Connected to Supabase, but tables could not be queried (${usersRes.error.message}). Run supabase/migrations/001_init.sql in the Supabase SQL Editor.`,
      });
    }

    const modRows = modProgressRes.data ?? [];
    const badgeRows = badgesRes.data ?? [];
    const attemptRows = attemptsRes.data ?? [];

    const totalTrackSubModules = pythonBasicsTrack.subModules.length;
    const totalTrackQuestions = pythonBasicsTrack.subModules.reduce(
      (sum, m) => sum + m.questions.length,
      0
    );

    const users: AdminUserOverview[] = (usersRes.data ?? []).map((u) => {
      const userMods = modRows.filter((m) => m.user_id === u.id);
      const userBadges = badgeRows.filter((b) => b.user_id === u.id);
      const userAttempts = attemptRows.filter((a) => a.user_id === u.id);

      const modules = pythonBasicsTrack.subModules.map((mod) => {
        const found = userMods.find((m) => m.module_slug === mod.slug);
        return {
          moduleSlug: mod.slug,
          moduleTitle: mod.title,
          completionPercent: found?.completion_percent ?? 0,
          scoreOutOf100: found?.score_out_of_100 ?? 0,
          answeredCount: found?.answered_count ?? 0,
          totalQuestions: mod.questions.length,
          totalAttempts: found?.total_attempts ?? 0,
          isCompleted: Boolean(found?.is_completed),
        };
      });

      const answeredQuestions = modules.reduce(
        (acc, m) => acc + m.answeredCount,
        0
      );
      const completedSubModules = modules.filter((m) => m.isCompleted).length;
      const sumModuleScores = modules.reduce(
        (acc, m) => acc + m.scoreOutOf100,
        0
      );
      const trackScoreOutOf100 =
        totalTrackSubModules > 0
          ? Math.round(sumModuleScores / totalTrackSubModules)
          : 0;
      const trackCompletionPercent =
        totalTrackQuestions > 0
          ? Math.round((answeredQuestions / totalTrackQuestions) * 100)
          : 0;
      const totalAttempts = Math.max(
        userAttempts.length,
        modules.reduce((acc, m) => acc + m.totalAttempts, 0)
      );

      return {
        id: u.id,
        name: u.name,
        email: u.email,
        isDemo: Boolean(u.is_demo),
        createdAt: u.created_at,
        source: "supabase",
        trackCompletionPercent,
        trackScoreOutOf100,
        answeredQuestions,
        totalQuestions: totalTrackQuestions,
        totalAttempts,
        completedSubModules,
        totalSubModules: totalTrackSubModules,
        modules,
        badges: userBadges.map((b) => ({
          badgeSlug: b.badge_slug,
          badgeTitle: b.badge_title,
          badgeTier: b.badge_tier,
          scoreOutOf100: b.score_out_of_100,
          completionPercent: b.completion_percent,
        })),
      };
    });

    return NextResponse.json({
      authorized: true,
      supabaseConfigured: true,
      users,
    });
  } catch (err) {
    console.error("[Rubric /api/admin/users] Error:", err);
    return NextResponse.json(
      {
        authorized: false,
        error: "Failed to load admin overview.",
      },
      { status: 500 }
    );
  }
}
