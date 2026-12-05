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
  return input.toLowerCase().replace(/\s+/g, " ").trim();
}

function detectCodeOrSyntaxExample(answer: string): boolean {
  const codeSignals = [
    "`",
    "def ",
    "return ",
    "yield ",
    "import ",
    "try:",
    "except",
    "with ",
    "for ",
    "while ",
    "if ",
    "elif ",
    "==",
    "!=",
    "//",
    "%",
    "[]",
    "{}",
    ".append(",
    ".get(",
    ".items()",
    ".strip()",
    "print(",
    "range(",
    "lambda ",
  ];
  return codeSignals.some((token) => answer.includes(token));
}

function detectReasoningWords(normalized: string): boolean {
  const connectors = [
    "because",
    "since",
    "therefore",
    "instead",
    "whereas",
    "while",
    "for example",
    "such as",
    "means",
    "so that",
    "however",
    "unlike",
  ];
  return connectors.some((word) => normalized.includes(word));
}

export function resolveVerdict(score: number): EvaluationVerdict {
  if (score >= 85) return "Excellent";
  if (score >= 65) return "Good";
  if (score >= 40) return "Needs Practice";
  return "Getting Started";
}

function buildSummary(verdict: EvaluationVerdict, moduleTitle: string): string {
  switch (verdict) {
    case "Excellent":
      return `Great work! Your explanation for "${moduleTitle}" is accurate, clear, and covers the key rubric points.`;
    case "Good":
      return `Solid understanding! You got the core idea right. Adding one or two missing details below will push this answer to 90+.`;
    case "Needs Practice":
      return `You are on the right track, though a few important Python concepts from the rubric are still missing. Review the tips below and try again!`;
    case "Getting Started":
      return `Your answer is too brief or misses the main Python concepts asked in the prompt. Check "What's Missing" and "How to Improve" below and give it another shot.`;
  }
}

export const mockEvaluationProvider: EvaluationProvider = {
  async evaluate({ module, question, answer }): Promise<EvaluationResult> {
    const trimmed = answer.trim();
    const normalized = normalizeText(trimmed);
    const words = trimmed.split(/\s+/).filter(Boolean);
    const wordCount = words.length;

    const hasCodeSignal = detectCodeOrSyntaxExample(trimmed);
    const hasReasoning = detectReasoningWords(normalized);

    const anyCriterionKeyword = question.criteria.some((c) =>
      c.keywords.some((kw) => normalized.includes(kw.toLowerCase()))
    );

    if (trimmed.length < 2 || (!hasCodeSignal && !anyCriterionKeyword && wordCount < 3)) {
      const breakdown: CriterionScore[] = question.criteria.map((c) => ({
        id: c.id,
        label: c.label,
        matched: false,
        score: 0,
        maxScore: c.weight,
      }));

      return {
        score: Math.min(10, Math.max(4, wordCount * 2)),
        codeAccuracyScore: 0,
        clarityScore: Math.min(12, Math.max(4, wordCount * 3)),
        verdict: "Getting Started",
        summary:
          "Your submission is incomplete or missing the required Python code / traced output. Review the task criteria below and try again!",
        whatIsRight: [
          "You started an attempt—now write the Python code, bug fix, or step-by-step trace needed for this task.",
        ],
        whatIsMissing: question.criteria.map((c) => c.missingNote),
        howToImprove: [
          "Check the starter code and expected output carefully before submitting.",
          ...question.criteria.slice(0, 2).map((c) => c.improvementTip),
        ],
        criteriaBreakdown: breakdown,
        idealHint: question.idealApproachSummary,
        evaluatedBy: "demo-rubric",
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
        normalized.includes(kw.toLowerCase())
      );

      let ratio = 0;
      if (matchedKeywords.length >= 2) {
        ratio = 1;
      } else if (matchedKeywords.length === 1) {
        ratio = hasCodeSignal || wordCount >= 12 ? 0.92 : 0.78;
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

    const normalizedCriteriaScore =
      totalWeight > 0 ? (rawCriterionPoints / totalWeight) * 88 : 0;

    let structureBonus = 0;
    if (wordCount >= 22) structureBonus += 4;
    if (wordCount >= 42) structureBonus += 3;
    if (hasCodeSignal) {
      structureBonus += 3;
      whatIsRight.push(
        "Including concrete Python syntax or a short code example makes your explanation much clearer."
      );
    } else {
      howToImprove.push(
        "Add a 1–2 line Python snippet (for example, a variable or function call) to illustrate your point."
      );
    }

    if (hasReasoning) {
      structureBonus += 2;
    } else if (wordCount < 28) {
      howToImprove.push(
        "Connect your ideas with cause-and-effect words like 'because', 'so', or 'for example'."
      );
    }

    if (rawCriterionPoints === 0) {
      whatIsRight.unshift(
        "You wrote a thoughtful response, though it didn't yet address the specific Python concepts in this question's rubric."
      );
    }

    if (whatIsMissing.length === 0) {
      whatIsMissing.push(
        "No major rubric gaps found—you covered every core point for this question!"
      );
    }

    if (howToImprove.length === 0) {
      howToImprove.push(
        "Your answer is already very strong! As an extra polish, you can mention common beginner edge cases or performance trade-offs."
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
    const codeAccuracyScore = Math.min(
      100,
      Math.max(
        0,
        Math.round(
          totalWeight > 0
            ? (rawCriterionPoints / totalWeight) * (hasCodeSignal ? 98 : 88)
            : 0
        )
      )
    );
    const clarityScore = Math.min(
      100,
      Math.max(
        12,
        Math.round(
          finalScore * 0.72 +
            (hasReasoning ? 14 : 4) +
            (wordCount >= 18 ? 10 : Math.min(8, wordCount / 2))
        )
      )
    );

    return {
      score: finalScore,
      codeAccuracyScore,
      clarityScore,
      verdict,
      summary: buildSummary(verdict, module.title),
      whatIsRight,
      whatIsMissing,
      howToImprove,
      criteriaBreakdown,
      idealHint: question.idealApproachSummary,
      evaluatedBy: "demo-rubric",
      timestamp: new Date().toISOString(),
    };
  },
};
