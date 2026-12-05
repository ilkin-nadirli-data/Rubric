export type TrackId = "python-basics" | (string & {});

export type DifficultyLevel = "Beginner" | "Core" | "Intermediate";

export type ModuleIconName =
  | "boxes"
  | "git-branch"
  | "database"
  | "shield-alert"
  | "sparkles"
  | "file-code"
  | "function-square"
  | "layers"
  | "cpu";

export interface ConceptCriterion {
  id: string;
  label: string;
  /** Keywords/phrases matched case-insensitively by the local fallback evaluator */
  keywords: string[];
  /** Criterion weight out of 100 (all criteria in a question sum to 100) */
  weight: number;
  strengthNote: string;
  missingNote: string;
  improvementTip: string;
}

export interface QuestionItem {
  id: string;
  number: number;
  title: string;
  prompt: string;
  codeContext?: string;
  expectedFocus: string[];
  criteria: ConceptCriterion[];
  idealApproachSummary: string;
}

export interface LearningModule {
  id: string;
  slug: string;
  order: number;
  parentTrackSlug: TrackId;
  parentTrackTitle: string;
  title: string;
  shortDescription: string;
  longDescription: string;
  difficulty: DifficultyLevel;
  estimatedMinutes: number;
  iconName: ModuleIconName;
  accentVariant: "emerald" | "cyan";
  badgeTitle: string;
  badgeDescription: string;
  tags: string[];
  questions: QuestionItem[];
}

export interface LearningTrack {
  id: TrackId;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  badgeTitle: string;
  subModules: LearningModule[];
}

export interface CriterionScore {
  id: string;
  label: string;
  matched: boolean;
  score: number;
  maxScore: number;
}

export type EvaluationVerdict =
  | "Excellent"
  | "Good"
  | "Needs Practice"
  | "Getting Started";

export interface EvaluationResult {
  /** Overall question score on a 0-100 scale */
  score: number;
  /** Separate 0-100 sub-score for Python code / logic / output accuracy */
  codeAccuracyScore?: number;
  /** Separate 0-100 sub-score for reasoning & explanation clarity */
  clarityScore?: number;
  verdict: EvaluationVerdict;
  summary: string;
  whatIsRight: string[];
  whatIsMissing: string[];
  howToImprove: string[];
  criteriaBreakdown: CriterionScore[];
  idealHint: string;
  evaluatedBy: "gemini-ai" | "demo-rubric";
  modelUsed?: string;
  keySlotUsed?: number;
  /** Non-sensitive explanation shown when Gemini keys fail and local fallback steps in */
  fallbackReason?: string;
  timestamp: string;
}

export interface AttemptRecord {
  id: string;
  attemptNumber: number;
  answer: string;
  score: number;
  codeAccuracyScore?: number;
  clarityScore?: number;
  verdict: EvaluationVerdict;
  result: EvaluationResult;
  timestamp: string;
}

export interface EvaluationRequest {
  moduleSlug: string;
  questionId: string;
  answer: string;
}

export type BadgeTier =
  | "Mastery"
  | "Proficient"
  | "Explorer"
  | "Finisher"
  | "In Progress"
  | "Locked";

export interface ModuleProgressSummary {
  moduleSlug: string;
  moduleTitle: string;
  badgeTitle: string;
  badgeDescription: string;
  answeredCount: number;
  totalQuestions: number;
  /** Exact completion percentage (0-100) */
  completionPercent: number;
  /** Overall sub-module score out of 100 across all questions in the sub-module */
  scoreOutOf100: number;
  /** Average score across answered questions only */
  answeredAverage: number;
  totalAttempts: number;
  isCompleted: boolean;
  badgeTier: BadgeTier;
}
