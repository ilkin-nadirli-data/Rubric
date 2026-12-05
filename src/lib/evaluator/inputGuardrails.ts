import {
  CriterionScore,
  EvaluationResult,
  LearningModule,
  QuestionItem,
} from "@/types/rubric";

const PLACEHOLDER_OR_NON_ANSWERS = new Set([
  "idk",
  "i dont know",
  "i don't know",
  "no idea",
  "skip",
  "pass",
  "test",
  "testing",
  "hello",
  "hi",
  "hey",
  "help",
  "none",
  "nothing",
  "na",
  "n/a",
  "asdf",
  "asdfasdf",
  "qwerty",
  "qwer",
  "zxcv",
  "blah",
  "blabla",
  "blablabla",
  "lorem ipsum",
]);

const PYTHON_SIGNAL_TOKENS = [
  "def ",
  "return",
  "print(",
  "for ",
  "while ",
  "if ",
  "elif ",
  "else:",
  "try:",
  "except",
  "import ",
  "from ",
  "range(",
  "len(",
  ".append(",
  ".get(",
  ".items(",
  ".keys(",
  ".values(",
  ".pop(",
  ".remove(",
  ".add(",
  ".update(",
  "random.",
  "lambda ",
  "==",
  "!=",
  ">=",
  "<=",
  "//",
];

function normalizeCompact(text: string): string {
  return text.toLowerCase().replace(/\s+/g, " ").trim();
}

function hasCriterionMatch(normalized: string, question: QuestionItem): boolean {
  return question.criteria.some((criterion) =>
    criterion.keywords.some((kw) => normalized.includes(kw.toLowerCase()))
  );
}

function hasPythonConstruct(raw: string): boolean {
  const lower = raw.toLowerCase();
  return PYTHON_SIGNAL_TOKENS.some((token) => lower.includes(token));
}

function isKeyboardMashOrGibberish(trimmed: string): boolean {
  const compactAlpha = trimmed.toLowerCase().replace(/[^a-z]/g, "");
  if (compactAlpha.length === 0) {
    // No letters at all — check if it contains digits (could be a numeric output prediction)
    const hasDigits = /\d/.test(trimmed);
    return !hasDigits;
  }

  // Single character repeated e.g. "aaaaaaa" or "xxxxxxx"
  if (compactAlpha.length >= 4 && /^(.)\1+$/.test(compactAlpha)) {
    return true;
  }

  // Short 2-4 char pattern repeated e.g. "asdfasdf", "jkjkjk"
  if (compactAlpha.length >= 6 && /^([a-z]{2,4})\1+$/.test(compactAlpha)) {
    return true;
  }

  // Common keyboard row mash segments
  const mashPatterns = [
    "asdfgh",
    "sdfghj",
    "dfghjk",
    "qwertyu",
    "wertyui",
    "zxcvbn",
    "lkjhgf",
    "poiuyt",
  ];
  if (mashPatterns.some((pat) => compactAlpha.includes(pat))) {
    return true;
  }

  // Long alphabetic string with virtually zero vowels (e.g., "bcdfghjklmnp")
  if (compactAlpha.length >= 9) {
    const vowelCount = (compactAlpha.match(/[aeiouy]/g) ?? []).length;
    if (vowelCount / compactAlpha.length < 0.08) {
      return true;
    }
  }

  return false;
}

function isUnmodifiedPromptOrContextCopy(
  trimmed: string,
  question: QuestionItem
): boolean {
  const normAnswer = normalizeCompact(trimmed);
  if (!normAnswer) return false;

  const normPrompt = normalizeCompact(question.prompt);
  if (normAnswer === normPrompt) return true;

  if (question.codeContext) {
    const normCode = normalizeCompact(question.codeContext);
    if (normAnswer === normCode) return true;
  }

  return false;
}

/**
 * Inspects learner input before calling Gemini or rubric scoring so empty,
 * gibberish, keyboard-mash, placeholder, or unmodified prompt copies receive
 * immediate, consistent low scores (0-8/100) and constructive guidance.
 */
export function evaluateInputGuardrail(params: {
  module: LearningModule;
  question: QuestionItem;
  answer: string;
}): EvaluationResult | null {
  const { question, answer } = params;
  const trimmed = answer.trim();
  const normalized = normalizeCompact(trimmed);

  const matchedAnyCriterion = hasCriterionMatch(normalized, question);
  const hasPython = hasPythonConstruct(trimmed);

  let reasonSummary: string | null = null;

  if (trimmed.length === 0 || !/[a-zA-Z0-9]/.test(trimmed)) {
    reasonSummary =
      "Your submission only contains spaces or symbols. Write your Python code, bug fix, or traced output to get full rubric feedback.";
  } else if (isUnmodifiedPromptOrContextCopy(trimmed, question)) {
    reasonSummary =
      "It looks like the task prompt or starter snippet was submitted without changes. Complete the solution or write your output trace before checking.";
  } else if (
    PLACEHOLDER_OR_NON_ANSWERS.has(normalized) &&
    !matchedAnyCriterion
  ) {
    reasonSummary =
      "Placeholder text was detected instead of a Python solution or explanation. Use 'Need a Hint?' or the Python Sandbox above if you're unsure how to begin!";
  } else if (
    !matchedAnyCriterion &&
    !hasPython &&
    isKeyboardMashOrGibberish(trimmed)
  ) {
    reasonSummary =
      "We couldn't detect recognizable Python code or an English explanation in this response. Review the task requirements and write a clear solution.";
  } else if (
    !matchedAnyCriterion &&
    !hasPython &&
    trimmed.length < 4 &&
    !/^\d+(\.\d+)?$/.test(trimmed)
  ) {
    reasonSummary =
      "Your response is too short to evaluate against the task criteria. Write your Python code or explain the expected output step by step.";
  }

  if (!reasonSummary) {
    return null;
  }

  const criteriaBreakdown: CriterionScore[] = question.criteria.map((c) => ({
    id: c.id,
    label: c.label,
    matched: false,
    score: 0,
    maxScore: c.weight,
  }));

  return {
    score: trimmed.length >= 3 ? 4 : 0,
    codeAccuracyScore: 0,
    clarityScore: trimmed.length >= 3 ? 5 : 0,
    verdict: "Getting Started",
    summary: reasonSummary,
    whatIsRight: [
      "You opened the challenge workspace—now replace this draft with your Python code, bug fix, or output trace.",
    ],
    whatIsMissing: question.criteria.map((c) => c.missingNote),
    howToImprove: [
      "Click 'Need a Hint?' above the editor if you want a gentle nudge on where to start.",
      "Test your idea in the Interactive Python Sandbox first to inspect live output.",
      ...question.criteria.slice(0, 2).map((c) => c.improvementTip),
    ],
    criteriaBreakdown,
    idealHint: question.idealApproachSummary,
    evaluatedBy: "demo-rubric",
    timestamp: new Date().toISOString(),
  };
}
