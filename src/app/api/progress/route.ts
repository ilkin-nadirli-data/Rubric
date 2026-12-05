import { NextResponse } from "next/server";
import { allModules, pythonBasicsTrack } from "@/data";
import {
  computeTrackProgress,
  ProgressMap,
} from "@/lib/progressStorage";
import { getSessionUserFromCookies } from "@/lib/sessionCookie";
import {
  getSupabaseServerClient,
  loadUserProgressFromSupabase,
} from "@/lib/supabase/server";
import { EvaluationResult } from "@/types/rubric";

interface SaveAttemptPayload {
  moduleSlug?: string;
  questionId?: string;
  answer?: string;
  result?: EvaluationResult;
  bulkGuestMerge?: ProgressMap;
}

function findModuleSlugForQuestion(questionId: string): string {
  for (const mod of allModules) {
    if (mod.questions.some((q) => q.id === questionId)) {
      return mod.slug;
    }
  }
  return "intro-data-types";
}

async function syncAggregatesToSupabase(userId: string): Promise<ProgressMap> {
  const supabase = getSupabaseServerClient();
  if (!supabase) return {};

  const fullProgress = await loadUserProgressFromSupabase(userId);
  const trackStats = computeTrackProgress(pythonBasicsTrack, fullProgress);

  const moduleRows = trackStats.subModuleSummaries
    .filter((s) => s.answeredCount > 0)
    .map((s) => ({
      user_id: userId,
      track_slug: pythonBasicsTrack.slug,
      module_slug: s.moduleSlug,
      answered_count: s.answeredCount,
      total_questions: s.totalQuestions,
      completion_percent: s.completionPercent,
      score_out_of_100: s.scoreOutOf100,
      total_attempts: s.totalAttempts,
      is_completed: s.isCompleted,
    }));

  if (moduleRows.length > 0) {
    await supabase
      .from("rubric_module_progress")
      .upsert(moduleRows, { onConflict: "user_id,module_slug" });
  }

  const badgeRows = trackStats.subModuleSummaries
    .filter((s) => s.answeredCount > 0)
    .map((s) => ({
      user_id: userId,
      badge_slug: s.moduleSlug,
      badge_title: s.badgeTitle,
      badge_tier: s.badgeTier,
      completion_percent: s.completionPercent,
      score_out_of_100: s.scoreOutOf100,
    }));

  if (trackStats.answeredQuestions > 0) {
    badgeRows.push({
      user_id: userId,
      badge_slug: `track:${pythonBasicsTrack.slug}`,
      badge_title: pythonBasicsTrack.badgeTitle,
      badge_tier: trackStats.badgeTier,
      completion_percent: trackStats.completionPercent,
      score_out_of_100: trackStats.scoreOutOf100,
    });
  }

  if (badgeRows.length > 0) {
    await supabase
      .from("rubric_earned_badges")
      .upsert(badgeRows, { onConflict: "user_id,badge_slug" });
  }

  return fullProgress;
}

export async function GET() {
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ configured: false, progress: {} });
  }

  const sessionUser = await getSessionUserFromCookies();
  if (!sessionUser || sessionUser.storageMode !== "supabase") {
    return NextResponse.json({ configured: true, progress: {} });
  }

  const progress = await loadUserProgressFromSupabase(sessionUser.id);
  return NextResponse.json({ configured: true, progress });
}

export async function POST(request: Request) {
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ configured: false });
  }

  const sessionUser = await getSessionUserFromCookies();
  if (!sessionUser || sessionUser.storageMode !== "supabase") {
    return NextResponse.json({ configured: false });
  }

  try {
    const body = (await request.json()) as SaveAttemptPayload;

    // Case 1: Bulk merge guest attempts after sign-up/sign-in
    if (body.bulkGuestMerge && typeof body.bulkGuestMerge === "object") {
      const rowsToInsert: Array<Record<string, unknown>> = [];
      for (const [qId, entry] of Object.entries(body.bulkGuestMerge)) {
        const modSlug = findModuleSlugForQuestion(qId);
        const historyList =
          Array.isArray(entry.history) && entry.history.length > 0
            ? entry.history
            : entry.lastResult
              ? [
                  {
                    attemptNumber: 1,
                    answer: entry.lastAnswer,
                    score: entry.lastScore,
                    codeAccuracyScore: entry.lastResult.codeAccuracyScore,
                    clarityScore: entry.lastResult.clarityScore,
                    verdict: entry.lastResult.verdict,
                    result: entry.lastResult,
                  },
                ]
              : [];

        for (const item of historyList) {
          rowsToInsert.push({
            user_id: sessionUser.id,
            module_slug: modSlug,
            question_id: qId,
            attempt_number: item.attemptNumber,
            answer_text: item.answer,
            score: item.score,
            code_accuracy_score: item.codeAccuracyScore ?? null,
            clarity_score: item.clarityScore ?? null,
            verdict: item.verdict,
            feedback_json: item.result,
          });
        }
      }

      if (rowsToInsert.length > 0) {
        await supabase.from("rubric_question_attempts").insert(rowsToInsert);
      }

      const progress = await syncAggregatesToSupabase(sessionUser.id);
      return NextResponse.json({ configured: true, progress });
    }

    // Case 2: Single question attempt submission
    if (!body.questionId || typeof body.answer !== "string" || !body.result) {
      return NextResponse.json(
        { error: "Missing questionId, answer, or result." },
        { status: 400 }
      );
    }

    const moduleSlug =
      body.moduleSlug || findModuleSlugForQuestion(body.questionId);

    const { count } = await supabase
      .from("rubric_question_attempts")
      .select("id", { count: "exact", head: true })
      .eq("user_id", sessionUser.id)
      .eq("question_id", body.questionId);

    const nextAttemptNum = (count ?? 0) + 1;

    const { error: insertErr } = await supabase
      .from("rubric_question_attempts")
      .insert({
        user_id: sessionUser.id,
        module_slug: moduleSlug,
        question_id: body.questionId,
        attempt_number: nextAttemptNum,
        answer_text: body.answer,
        score: body.result.score,
        code_accuracy_score: body.result.codeAccuracyScore ?? null,
        clarity_score: body.result.clarityScore ?? null,
        verdict: body.result.verdict,
        feedback_json: body.result,
      });

    if (insertErr) {
      console.warn(
        "[Rubric /api/progress] Could not insert attempt:",
        insertErr.message
      );
      return NextResponse.json({ configured: false });
    }

    const progress = await syncAggregatesToSupabase(sessionUser.id);
    return NextResponse.json({ configured: true, progress });
  } catch (err) {
    console.error("[Rubric /api/progress] Error:", err);
    return NextResponse.json(
      { error: "Failed to sync progress." },
      { status: 500 }
    );
  }
}
