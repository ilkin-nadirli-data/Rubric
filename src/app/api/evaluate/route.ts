import { NextResponse } from "next/server";
import { getQuestionFromModule } from "@/data";
import {
  AllGeminiKeysFailedError,
  evaluateUserAnswer,
} from "@/lib/evaluator";
import { getConfiguredGeminiKeys } from "@/lib/evaluator/geminiEvaluator";
import { EvaluationRequest } from "@/types/rubric";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<EvaluationRequest>;
    const { moduleSlug, questionId, answer } = body;

    if (
      !moduleSlug ||
      typeof moduleSlug !== "string" ||
      !questionId ||
      typeof questionId !== "string" ||
      typeof answer !== "string"
    ) {
      return NextResponse.json(
        {
          error:
            "Invalid request: moduleSlug, questionId, and answer are required.",
        },
        { status: 400 }
      );
    }

    if (answer.trim().length === 0) {
      return NextResponse.json(
        { error: "Please write an answer before checking." },
        { status: 400 }
      );
    }

    if (answer.length > 8000) {
      return NextResponse.json(
        {
          error:
            "Your answer is too long (maximum 8,000 characters). Please keep it concise.",
        },
        { status: 400 }
      );
    }

    const found = getQuestionFromModule(moduleSlug, questionId);
    if (!found) {
      return NextResponse.json(
        { error: "Selected sub-module or question could not be found." },
        { status: 404 }
      );
    }

    const hasGeminiKeys = getConfiguredGeminiKeys().length > 0;
    if (!hasGeminiKeys) {
      // Gentle transition delay when running in local demo fallback mode
      await new Promise((resolve) => setTimeout(resolve, 350));
    }

    const result = await evaluateUserAnswer({
      module: found.module,
      question: found.question,
      answer,
    });

    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof AllGeminiKeysFailedError) {
      // Reached only when RUBRIC_STRICT_AI_ONLY="true" is explicitly enabled
      return NextResponse.json(
        {
          error: err.userSummary,
        },
        { status: 503 }
      );
    }

    console.error("[Rubric /api/evaluate] Unexpected error:", err);
    return NextResponse.json(
      {
        error:
          "Something went wrong while evaluating your answer. Please try again.",
      },
      { status: 500 }
    );
  }
}
