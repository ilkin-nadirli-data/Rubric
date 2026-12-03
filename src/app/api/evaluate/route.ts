import { NextResponse } from "next/server";
import { getQuestionFromModule } from "@/data";
import { evaluateUserAnswer } from "@/lib/evaluator";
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
        { error: "Yanlış sorğu formatı: modul, sual və cavab tələb olunur." },
        { status: 400 }
      );
    }

    if (answer.trim().length === 0) {
      return NextResponse.json(
        { error: "Zəhmət olmasa yoxlamadan əvvəl cavabınızı daxil edin." },
        { status: 400 }
      );
    }

    const found = getQuestionFromModule(moduleSlug, questionId);
    if (!found) {
      return NextResponse.json(
        { error: "Seçilmiş modul və ya sual tapılmadı." },
        { status: 404 }
      );
    }

    // Təbii analiz keçidi üçün yüngül gecikmə
    await new Promise((resolve) => setTimeout(resolve, 420));

    const result = await evaluateUserAnswer({
      module: found.module,
      question: found.question,
      answer,
    });

    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Qiymətləndirmə zamanı gözlənilməz server xətası baş verdi." },
      { status: 500 }
    );
  }
}
