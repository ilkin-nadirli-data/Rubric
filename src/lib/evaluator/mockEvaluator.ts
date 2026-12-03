import {
  CriterionScore,
  EvaluationResult,
  EvaluationVerdict,
  LearningModule,
  QuestionItem,
} from "@/types/rubric";

export interface EvaluationProvider {
  evaluate(params: {
    module: LearningModule;
    question: QuestionItem;
    answer: string;
  }): Promise<EvaluationResult>;
}

function normalizeText(input: string): string {
  return input
    .toLocaleLowerCase("az-AZ")
    .replace(/\s+/g, " ")
    .trim();
}

function detectCodeOrSyntaxExample(answer: string): boolean {
  const codeSignals = [
    "`",
    "def ",
    "class ",
    "return ",
    "yield ",
    "import ",
    "await ",
    "async ",
    "try:",
    "except",
    "with ",
    "for ",
    "==",
    "!=",
    "->",
    "[]",
    "{}",
    "self.",
    "print(",
  ];
  return codeSignals.some((token) => answer.includes(token));
}

function detectReasoningConnectors(normalized: string): boolean {
  const connectors = [
    "çünki",
    "ona görə",
    "buna görə",
    "nəticədə",
    "məsələn",
    "əksinə",
    "fərqli olaraq",
    "əvəzinə",
    "səbəb",
    "lakin",
    "amma",
  ];
  return connectors.some((word) => normalized.includes(word));
}

function resolveVerdict(score: number): EvaluationVerdict {
  if (score >= 85) return "Əla";
  if (score >= 65) return "Yaxşı";
  if (score >= 40) return "İnkişaf Etdirilməli";
  return "Başlanğıc";
}

function buildSummary(verdict: EvaluationVerdict, moduleTitle: string): string {
  switch (verdict) {
    case "Əla":
      return `"${moduleTitle}" üzrə cavabınız texniki cəhətdən dəqiq, əsaslandırılmış və rubrik meyarlarına yüksək səviyyədə uyğundur.`;
    case "Yaxşı":
      return `Əsas mexanizmi düzgün tutmusunuz. Bir neçə kənar halı (edge-case) və dərin texniki nüansı əlavə etməklə cavabı mükəmməl səviyyəyə çatdıra bilərsiniz.`;
    case "İnkişaf Etdirilməli":
      return `Mövzuya dair ilkin təsəvvür var, lakin Python-un daxili işləmə mexanizmi və əsas rubrik meyarlarının bir hissəsi hələ tam açılmayıb.`;
    case "Başlanğıc":
      return `Cavab çox qısadır və ya sualın əsas texniki hədəflərini əhatə etmir. Aşağıdakı çatışmayan məqamlara və təkmilləşdirmə tövsiyələrinə nəzər salaraq yenidən yoxlayın.`;
  }
}

export const mockEvaluationProvider: EvaluationProvider = {
  async evaluate({ module, question, answer }): Promise<EvaluationResult> {
    const trimmed = answer.trim();
    const normalized = normalizeText(trimmed);
    const words = trimmed.split(/\s+/).filter(Boolean);
    const wordCount = words.length;

    const hasCodeSignal = detectCodeOrSyntaxExample(trimmed);
    const hasReasoning = detectReasoningConnectors(normalized);

    // Çox qısa cavabların xüsusi emalı
    if (wordCount < 5 || trimmed.length < 20) {
      const breakdown: CriterionScore[] = question.criteria.map((c) => ({
        id: c.id,
        label: c.label,
        matched: false,
        score: 0,
        maxScore: c.weight,
      }));

      return {
        score: Math.min(12, Math.max(4, wordCount * 2)),
        verdict: "Başlanğıc",
        summary:
          "Cavab təhlil üçün həddindən artıq qısadır. Açıq suallarda həm səbəb-nəticə izahı, həm də qısa Python nümunəsi gözlənilir.",
        whatIsRight: [
          "Suala ilkin cəhd etdiniz — indi fikrinizi texniki arqumentlərlə genişləndirmək vaxtıdır.",
        ],
        whatIsMissing: question.criteria.map((c) => c.missingNote),
        howToImprove: [
          "Ən azı 3-5 cümlə ilə mexanizmin 'nə üçün' belə işlədiyini izah edin.",
          ...question.criteria.slice(0, 2).map((c) => c.improvementTip),
        ],
        criteriaBreakdown: breakdown,
        idealHint: question.idealApproachSummary,
        evaluatedBy: "mock-rubric-v1",
        timestamp: new Date().toISOString(),
      };
    }

    const whatIsRight: string[] = [];
    const whatIsMissing: string[] = [];
    const howToImprove: string[] = [];
    const criteriaBreakdown: CriterionScore[] = [];

    let rawCriterionPoints = 0;
    let totalWeight = 0;

    for (const criterion of question.criteria) {
      totalWeight += criterion.weight;
      const matchedKeywords = criterion.keywords.filter((kw) =>
        normalized.includes(kw.toLocaleLowerCase("az-AZ"))
      );

      let ratio = 0;
      if (matchedKeywords.length >= 2) {
        ratio = 1;
      } else if (matchedKeywords.length === 1) {
        ratio = wordCount >= 28 ? 0.85 : 0.68;
      }

      const earned = Math.round(criterion.weight * ratio);
      rawCriterionPoints += earned;
      const isMatched = ratio >= 0.65;

      criteriaBreakdown.push({
        id: criterion.id,
        label: criterion.label,
        matched: isMatched,
        score: earned,
        maxScore: criterion.weight,
      });

      if (ratio >= 0.85) {
        whatIsRight.push(criterion.strengthNote);
      } else if (ratio >= 0.65) {
        whatIsRight.push(criterion.strengthNote);
        howToImprove.push(criterion.improvementTip);
      } else {
        whatIsMissing.push(criterion.missingNote);
        howToImprove.push(criterion.improvementTip);
      }
    }

    // Struktur və izah dərinliyi bonusu / tənzimləməsi
    const normalizedCriteriaScore =
      totalWeight > 0 ? (rawCriterionPoints / totalWeight) * 88 : 0;

    let structureBonus = 0;
    if (wordCount >= 25) structureBonus += 4;
    if (wordCount >= 50) structureBonus += 3;
    if (hasCodeSignal) {
      structureBonus += 3;
      whatIsRight.push(
        "İzahınızı konkret Python sintaksisi və ya kod ifadələri ilə dəstəkləməyiniz texniki aydınlığı artırır."
      );
    } else {
      howToImprove.push(
        "Fikrinizi daha inandırıcı etmək üçün 1-2 sətirlik konkret Python kod nümunəsi (məsələn, dəyişən və ya funksiya çağırışı) əlavə edin."
      );
    }

    if (hasReasoning) {
      structureBonus += 2;
    } else if (wordCount < 30) {
      howToImprove.push(
        "Sadəcə tərif yazmaqla kifayətlənməyib 'çünki / nəticədə' bağlayıcıları ilə səbəb-nəticə əlaqəsini açın."
      );
    }

    // Əgər heç bir açar söz tapılmayıbsa amma mətn uzundursa
    if (rawCriterionPoints === 0) {
      whatIsRight.unshift(
        "Cavabınızı öz sözlərinizlə ifadə etməyə çalışmısınız, lakin bu sualın spesifik Python terminologiyası cavabda əks olunmayıb."
      );
    }

    // Bütün meyarlar tam ödənilibsə
    if (whatIsMissing.length === 0) {
      whatIsMissing.push(
        "Əsas rubrik meyarları üzrə ciddi boşluq aşkarlanmadı — bütün kritik nöqtələr əhatə olunub."
      );
    }

    if (howToImprove.length === 0) {
      howToImprove.push(
        "Cavabınız artıq çox güclüdür; real müsahibədə əlavə olaraq zaman/yaddaş mürəkkəbliyi (Big-O) və ya CPython daxili detallarını qısa vurğulaya bilərsiniz."
      );
    }

    const finalScore = Math.min(
      100,
      Math.max(
        10,
        Math.round(
          rawCriterionPoints === 0
            ? Math.min(24, 10 + Math.floor(wordCount / 5))
            : normalizedCriteriaScore + structureBonus
        )
      )
    );

    const verdict = resolveVerdict(finalScore);

    return {
      score: finalScore,
      verdict,
      summary: buildSummary(verdict, module.title),
      whatIsRight,
      whatIsMissing,
      howToImprove,
      criteriaBreakdown,
      idealHint: question.idealApproachSummary,
      evaluatedBy: "mock-rubric-v1",
      timestamp: new Date().toISOString(),
    };
  },
};
