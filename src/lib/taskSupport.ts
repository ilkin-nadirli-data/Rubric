import { LearningModule, QuestionItem } from "@/types/rubric";

export interface SandboxTestCase {
  id: string;
  label: string;
  kind: "no_error" | "stdout_contains" | "python_assert";
  expectedText?: string;
  pythonExpr?: string;
}

export interface TaskLearningSupport {
  isOutputPrediction: boolean;
  isBugFix: boolean;
  level1Hint: string;
  level2Steps: string[];
  sandboxStarterCode: string;
  testCases: SandboxTestCase[];
}

function stripInlineCodeForConceptualHint(text: string): string {
  return text
    .replace(/`[^`]+`/g, "")
    .replace(/\(\s*\)/g, "")
    .replace(/\(\s*->\s*\)/g, "")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([,.:;])/g, "$1")
    .trim();
}

function redactFullCodeAssignment(step: string): string {
  // Keep conceptual structure and method/exception names while preventing copy-paste full answers
  return step
    .replace(/return\s+`[^`]{18,}`/gi, "return the computed value")
    .trim();
}

function extractExpectedStdout(question: QuestionItem): string | null {
  const promptMatch = question.prompt.match(/Expected Output:\s*`([^`]+)`/i);
  if (promptMatch && promptMatch[1]) {
    return promptMatch[1].trim();
  }

  const multilineMatch = question.prompt.match(
    /Expected Output:\s*\n+([^\n`]+)$/i
  );
  if (multilineMatch && multilineMatch[1]) {
    return multilineMatch[1].trim();
  }

  return null;
}

function extractDefinedFunctionName(codeContext?: string): string | null {
  if (!codeContext) return null;
  const match = codeContext.match(/def\s+([a-zA-Z_][a-zA-Z0-9_]*)\s*\(/);
  return match?.[1] ?? null;
}

const CURATED_FUNCTION_TESTS: Record<string, SandboxTestCase[]> = {
  "m14-q1": [
    {
      id: "m14-q1-valid",
      label: 'add_ten("25") returns 35',
      kind: "python_assert",
      pythonExpr: 'add_ten("25") == 35',
    },
    {
      id: "m14-q1-invalid",
      label: 'add_ten("abc") returns "Invalid input"',
      kind: "python_assert",
      pythonExpr: 'add_ten("abc") == "Invalid input"',
    },
  ],
  "m14-q3": [
    {
      id: "m14-q3-empty",
      label: 'pick_word([]) safely returns "List is empty"',
      kind: "python_assert",
      pythonExpr: 'pick_word([]) == "List is empty"',
    },
    {
      id: "m14-q3-nonempty",
      label: 'pick_word(["python"]) returns "python"',
      kind: "python_assert",
      pythonExpr: 'pick_word(["python"]) == "python"',
    },
  ],
};

export function getTaskLearningSupport(
  module: LearningModule,
  question: QuestionItem
): TaskLearningSupport {
  const lowerTitle = question.title.toLowerCase();
  const lowerPrompt = question.prompt.toLowerCase();

  const isOutputPrediction =
    lowerTitle.includes("output prediction") ||
    lowerPrompt.includes("what does the code below print") ||
    lowerPrompt.includes("trace the starter code below");

  const isBugFix =
    lowerTitle.includes("bug") ||
    lowerTitle.includes("spot & fix") ||
    lowerPrompt.includes("crashes with") ||
    lowerPrompt.includes("identify the bug");

  const plainCriterionConcepts = question.criteria
    .map((c) => stripInlineCodeForConceptualHint(c.label))
    .filter((label) => label.length > 2)
    .join(", ");

  let level1Hint: string;
  if (isOutputPrediction) {
    level1Hint = `Trace the program one line at a time from top to bottom before running anything. Track each variable's current value and data type at every step—especially focusing on ${
      plainCriterionConcepts || "each operation and condition"
    }—then write both the exact printed output and why each step produced it.`;
  } else if (isBugFix) {
    level1Hint = `Read the starter snippet carefully and identify the exact line where Python's data types, edge cases, or loop/index logic clash. Focus your fix on ${
      plainCriterionConcepts || "the failing line and its edge case"
    } while keeping the original goal intact.`;
  } else {
    level1Hint = `Plan your solution in three small parts: prepare or validate the input values, apply the core ${module.title} logic (${
      plainCriterionConcepts || "key operations"
    }), and make sure your code outputs or returns the result in the exact format requested.`;
  }

  const level2Steps = (
    question.expectedFocus.length > 0
      ? question.expectedFocus
      : question.criteria.map((c) => c.improvementTip)
  ).map((step, idx) => `Step ${idx + 1}: ${redactFullCodeAssignment(step)}`);

  const sandboxStarterCode = isOutputPrediction
    ? `# Prediction Scratchpad (trace the snippet above first, then test small ideas here!)\n# Example: print(type(10))\n`
    : question.codeContext
      ? question.codeContext
      : `# Write and test your Python 3 solution for "${question.title}"\n`;

  const testCases: SandboxTestCase[] = [
    {
      id: `${question.id}-no-error`,
      label: "Executes cleanly with zero syntax or runtime errors",
      kind: "no_error",
    },
  ];

  const fnName = extractDefinedFunctionName(question.codeContext);
  if (fnName && !isOutputPrediction) {
    testCases.push({
      id: `${question.id}-fn-callable`,
      label: `Function ${fnName}() is defined and callable`,
      kind: "python_assert",
      pythonExpr: `callable(${fnName})`,
    });
  }

  const curated = CURATED_FUNCTION_TESTS[question.id];
  if (curated) {
    testCases.push(...curated);
  } else {
    const expectedOut = extractExpectedStdout(question);
    if (expectedOut && !isOutputPrediction) {
      testCases.push({
        id: `${question.id}-stdout`,
        label: `Printed output includes "${expectedOut}"`,
        kind: "stdout_contains",
        expectedText: expectedOut,
      });
    }
  }

  return {
    isOutputPrediction,
    isBugFix,
    level1Hint,
    level2Steps,
    sandboxStarterCode,
    testCases,
  };
}
