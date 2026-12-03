export type TrackId = "python" | (string & {});

export type DifficultyLevel = "Başlanğıc" | "Orta" | "İrəli";

export type ModuleIconName =
  | "boxes"
  | "git-branch"
  | "function-square"
  | "database"
  | "layers"
  | "shield-alert"
  | "sparkles"
  | "wand-2"
  | "cpu";

export interface ConceptCriterion {
  id: string;
  label: string;
  /** Keywords/phrases (AZ, EN, Python syntax) matched case-insensitively */
  keywords: string[];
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
  sampleStrongAnswer: string;
  idealApproachSummary: string;
}

export interface LearningModule {
  id: string;
  slug: string;
  order: number;
  track: TrackId;
  trackLabel: string;
  title: string;
  shortDescription: string;
  longDescription: string;
  difficulty: DifficultyLevel;
  estimatedMinutes: number;
  iconName: ModuleIconName;
  accentVariant: "emerald" | "cyan";
  tags: string[];
  questions: QuestionItem[];
}

export interface CriterionScore {
  id: string;
  label: string;
  matched: boolean;
  score: number;
  maxScore: number;
}

export type EvaluationVerdict =
  | "Əla"
  | "Yaxşı"
  | "İnkişaf Etdirilməli"
  | "Başlanğıc";

export interface EvaluationResult {
  score: number;
  verdict: EvaluationVerdict;
  summary: string;
  whatIsRight: string[];
  whatIsMissing: string[];
  howToImprove: string[];
  criteriaBreakdown: CriterionScore[];
  idealHint: string;
  evaluatedBy: "mock-rubric-v1" | "llm-api";
  timestamp: string;
}

export interface EvaluationRequest {
  moduleSlug: string;
  questionId: string;
  answer: string;
}
