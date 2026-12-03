import { LearningModule } from "@/types/rubric";

export const pythonBasicsPart1: LearningModule[] = [
  {
    id: "py-sub-01",
    slug: "intro-data-types",
    order: 1,
    parentTrackSlug: "python-basics",
    parentTrackTitle: "Python Basics",
    title: "Intro to Python & Basic Data Types",
    shortDescription:
      "Learn how Python stores whole numbers, decimals, text, and true/false values, plus type conversion and math operators.",
    longDescription:
      "Build a clear foundation in Python variables and core data types (`int`, `float`, `str`, `bool`). Practice explaining how values behave, how to convert safely between types, and how basic operators work.",
    difficulty: "Beginner",
    estimatedMinutes: 15,
    iconName: "boxes",
    accentVariant: "emerald",
    badgeTitle: "Type Detective",
    badgeDescription: "Mastered Python variables, core types, conversions, and operators.",
    tags: ["int & float", "str & bool", "Type Conversion", "Operators"],
    questions: [
      {
        id: "idt-q1",
        number: 1,
        title: "The Four Everyday Data Types (`int`, `float`, `str`, `bool`)",
        prompt:
          "Explain the difference between `int`, `float`, `str`, and `bool` in Python. Give one real-world example of what you would store in each type.",
        codeContext: `age = 21\nprice = 9.99\nusername = "alex"\nis_logged_in = True`,
        expectedFocus: [
          "What each of the 4 types represents",
          "Quotes for `str` and capitalized `True`/`False` for `bool`",
          "One practical example per type",
        ],
        criteria: [
          {
            id: "idt-q1-c1",
            label: "Numbers (`int` vs `float`)",
            keywords: ["int", "float", "whole", "integer", "decimal", "point"],
            weight: 35,
            strengthNote: "You clearly distinguished whole numbers (`int`) from decimal numbers (`float`).",
            missingNote: "You did not clearly explain how `int` (whole numbers) differs from `float` (numbers with a decimal point).",
            improvementTip: "Mention that `int` stores whole numbers like `21` while `float` stores decimals like `9.99`.",
          },
          {
            id: "idt-q1-c2",
            label: "Text (`str`) and True/False (`bool`)",
            keywords: ["str", "string", "text", "quote", "bool", "boolean", "true", "false"],
            weight: 35,
            strengthNote: "You accurately explained `str` for text in quotes and `bool` for `True`/`False` flags.",
            missingNote: "Your explanation is missing clear coverage of `str` (text in quotes) or `bool` (`True`/`False` values).",
            improvementTip: "Explain that `str` holds text wrapped in quotes (like `'alex'`) and `bool` holds either `True` or `False`.",
          },
          {
            id: "idt-q1-c3",
            label: "Clear real-world examples",
            keywords: ["example", "age", "price", "name", "count", "score", "="],
            weight: 30,
            strengthNote: "You backed up your explanation with concrete, relatable variable examples.",
            missingNote: "Concrete examples showing what data belongs in each type were missing or incomplete.",
            improvementTip: "Include one short example for each type, such as item count (`int`), temperature (`float`), email (`str`), and active status (`bool`).",
          },
        ],
        sampleStrongAnswer:
          "In Python, `int` stores whole numbers without decimals, like a user's age (`age = 21`) or item count. `float` stores numbers with a decimal point, such as a product price (`price = 9.99`) or temperature. `str` (string) stores text inside quotes, like a name or message (`username = 'alex'`). Finally, `bool` (boolean) stores only `True` or `False` (capitalized), which is great for yes/no states like `is_logged_in = True`.",
        idealApproachSummary:
          "Define all four types in plain language and pair each one with a simple, everyday variable example.",
      },
      {
        id: "idt-q2",
        number: 2,
        title: "Why `\"5\" + 3` Fails and How Type Conversion Fixes It",
        prompt:
          "What happens if you run `\"5\" + 3` in Python, and why? Show two ways to fix it depending on whether you want `8` (math addition) or `\"53\"` (joined text).",
        codeContext: `user_input = "5"\nbonus = 3\n# result = user_input + bonus`,
        expectedFocus: [
          "Why Python raises a `TypeError` instead of guessing",
          "Using `int(\"5\") + 3` to get `8`",
          "Using `\"5\" + str(3)` to get `\"53\"`",
        ],
        criteria: [
          {
            id: "idt-q2-c1",
            label: "Why `TypeError` happens",
            keywords: ["typeerror", "error", "string", "int", "mix", "combine", "guess"],
            weight: 35,
            strengthNote: "You explained why Python raises a `TypeError` rather than guessing between math and text joining.",
            missingNote: "You didn't explain that mixing `str` and `int` with `+` causes a `TypeError` because `+` means different things for numbers and text.",
            improvementTip: "State clearly that Python raises a `TypeError` because it won't guess whether you want addition or string concatenation.",
          },
          {
            id: "idt-q2-c2",
            label: "Converting to number with `int()`",
            keywords: ["int(", "8", "number", "math", "addition"],
            weight: 35,
            strengthNote: "You showed how `int('5') + 3` converts the string into an integer to produce `8`.",
            missingNote: "You didn't show how to convert `'5'` to an integer with `int()` to get `8`.",
            improvementTip: "Show `int(user_input) + bonus` to perform numeric addition and get `8`.",
          },
          {
            id: "idt-q2-c3",
            label: "Converting to text with `str()`",
            keywords: ["str(", "53", "concat", "join", "text"],
            weight: 30,
            strengthNote: "You also demonstrated `str(3)` to join both values as text (`'53'`).",
            missingNote: "You didn't show the second case: using `str(3)` so both sides are strings (`'53'`).",
            improvementTip: "Add `user_input + str(bonus)` to show how converting `3` to `'3'` produces `'53'`.",
          },
        ],
        sampleStrongAnswer:
          "Running `\"5\" + 3` raises a `TypeError` because `\"5\"` is a string (`str`) and `3` is an integer (`int`). Python uses `+` both to add numbers and to join strings, so it refuses to guess which one you want. If you want math addition (`8`), convert the text to an integer: `int(\"5\") + 3`. If you want joined text (`\"53\"`), convert the number to a string: `\"5\" + str(3)`.",
        idealApproachSummary:
          "Explain the `TypeError` and demonstrate both `int(\"5\") + 3 -> 8` and `\"5\" + str(3) -> \"53\"`.",
      },
      {
        id: "idt-q3",
        number: 3,
        title: "Division Operators: `/`, `//`, and `%`",
        prompt:
          "Compare Python's three division-related operators: `/`, `//`, and `%`. What does each return for `17` and `5`, and when is `%` especially useful?",
        codeContext: `print(17 / 5)\nprint(17 // 5)\nprint(17 % 5)`,
        expectedFocus: [
          "`/` always returns a `float` (`3.4`)",
          "`//` floor division drops the remainder (`3`)",
          "`%` modulo gives the remainder (`2`) — e.g., checking even/odd",
        ],
        criteria: [
          {
            id: "idt-q3-c1",
            label: "Regular division `/` returns a float",
            keywords: ["3.4", "float", "decimal", "regular division", "true division"],
            weight: 30,
            strengthNote: "You noted that `/` performs standard division and always returns a `float` (`3.4`).",
            missingNote: "You didn't mention that `/` returns a decimal `float` (`3.4`, and even `10 / 2` gives `5.0`).",
            improvementTip: "Point out that `17 / 5` evaluates to `3.4` (`float`).",
          },
          {
            id: "idt-q3-c2",
            label: "Floor division `//` rounds down to whole quotient",
            keywords: ["//", "floor", "3", "whole", "quotient", "round down"],
            weight: 35,
            strengthNote: "You accurately explained `//` (floor division) returning `3`.",
            missingNote: "The behavior of `//` (floor division giving `3` by discarding the fractional part) was not clear.",
            improvementTip: "Explain that `17 // 5` gives `3` because `5` fits into `17` three whole times.",
          },
          {
            id: "idt-q3-c3",
            label: "Modulo `%` remainder and practical use case",
            keywords: ["%", "modulo", "remainder", "2", "even", "odd", "divisible"],
            weight: 35,
            strengthNote: "You explained `%` returning the remainder (`2`) and gave a great practical use case like checking even/odd numbers.",
            missingNote: "You missed either the result of `17 % 5` (`2`) or a practical use case for `%`.",
            improvementTip: "Mention that `17 % 5` returns the leftover `2`, and `%` is commonly used to check if a number is even (`n % 2 == 0`).",
          },
        ],
        sampleStrongAnswer:
          "`/` is regular division and always returns a `float`, so `17 / 5` gives `3.4`. `//` is floor division, which divides and rounds down to the nearest whole number, so `17 // 5` gives `3`. `%` is the modulo operator, which returns only the leftover remainder, so `17 % 5` gives `2`. The `%` operator is super useful for checking if a number is even or odd (`num % 2 == 0`) or wrapping counters like minutes on a clock.",
        idealApproachSummary:
          "Show the exact outputs (`3.4`, `3`, `2`) and mention a practical use for `%` such as even/odd checks.",
      },
      {
        id: "idt-q4",
        number: 4,
        title: "Assignment `=` vs Equality `==` and `type()`",
        prompt:
          "New Python learners often mix up `=` and `==`. Explain what each one does in plain English, and explain how the built-in `type()` function helps when debugging.",
        expectedFocus: [
          "`=` stores/assigns a value into a variable",
          "`==` compares two values and returns `True` or `False`",
          "Using `type(x)` to inspect what kind of data a variable holds",
        ],
        criteria: [
          {
            id: "idt-q4-c1",
            label: "Single `=` assigns a value",
            keywords: ["assign", "store", "save", "variable", "x ="],
            weight: 35,
            strengthNote: "You clearly explained that `=` stores a value inside a variable name.",
            missingNote: "You didn't clearly state that a single `=` is the assignment operator used to store a value in a variable.",
            improvementTip: "Explain that `score = 10` puts the value `10` into the variable `score`.",
          },
          {
            id: "idt-q4-c2",
            label: "Double `==` compares two values (`bool`)",
            keywords: ["==", "compare", "equal", "true", "false", "question"],
            weight: 35,
            strengthNote: "You explained that `==` asks whether two values are equal and returns `True` or `False`.",
            missingNote: "You didn't explain that `==` compares two values and evaluates to `True` or `False`.",
            improvementTip: "Contrast `score = 10` (action: store `10`) with `score == 10` (question: is `score` equal to `10`?).",
          },
          {
            id: "idt-q4-c3",
            label: "Using `type()` to inspect variables",
            keywords: ["type(", "check", "inspect", "debug", "input"],
            weight: 30,
            strengthNote: "You explained how `type()` reveals the data type of a variable when debugging unexpected errors.",
            missingNote: "You didn't cover what `type()` does or how it helps catch type bugs.",
            improvementTip: "Add that `type(x)` tells you whether `x` is a `str`, `int`, or `float`—for example, spotting that `input()` always returns a `str`.",
          },
        ],
        sampleStrongAnswer:
          "A single `=` is the assignment operator: it stores the value on the right inside the variable name on the left (for example, `points = 10`). A double `==` is the equality comparison operator: it checks whether two values are equal and returns `True` or `False` (`points == 10` evaluates to `True`). When debugging, `type(variable)` tells you the exact data type stored in a variable, which helps you quickly catch issues like `input()` returning a `str` (`'10'`) instead of an `int` (`10`).",
        idealApproachSummary:
          "Contrast storing (`=`) with comparing (`==`), then show how `type()` spots unexpected data types.",
      },
      {
        id: "idt-q5",
        number: 5,
        title: "Combining Conditions with `and`, `or`, and `not`",
        prompt:
          "How do Python's logical operators `and`, `or`, and `not` work? Walk through how Python evaluates the two expressions below.",
        codeContext: `age = 20\nhas_ticket = False\n\ncan_enter = age >= 18 and has_ticket\nis_eligible_discount = age < 12 or not has_ticket`,
        expectedFocus: [
          "`and` requires both sides to be `True`",
          "`or` needs at least one side to be `True`, and `not` flips `True`/`False`",
          "Tracing `can_enter` (`False`) and `is_eligible_discount` (`True`)",
        ],
        criteria: [
          {
            id: "idt-q5-c1",
            label: "Rules for `and`, `or`, and `not`",
            keywords: ["both", "at least one", "either", "flip", "opposite", "invert"],
            weight: 40,
            strengthNote: "You stated the rules for `and` (both true), `or` (at least one true), and `not` (flips boolean) clearly.",
            missingNote: "One or more of the rules for `and`, `or`, and `not` was missing or unclear.",
            improvementTip: "Summarize all three: `and` needs both True, `or` needs at least one True, and `not` flips True to False (and vice versa).",
          },
          {
            id: "idt-q5-c2",
            label: "Tracing `can_enter` -> `False`",
            keywords: ["can_enter", "false", "true and false"],
            weight: 30,
            strengthNote: "You correctly traced `can_enter` to `False` (`True and False`).",
            missingNote: "You did not trace `can_enter` step by step to show why it evaluates to `False`.",
            improvementTip: "Walk through `can_enter`: `age >= 18` is `True`, `has_ticket` is `False`, so `True and False` becomes `False`.",
          },
          {
            id: "idt-q5-c3",
            label: "Tracing `is_eligible_discount` -> `True`",
            keywords: ["is_eligible_discount", "not has_ticket", "false or true", "true"],
            weight: 30,
            strengthNote: "You correctly traced `not has_ticket` (`True`) and showed why `is_eligible_discount` is `True`.",
            missingNote: "You did not trace how `not has_ticket` flips `False` to `True` in `is_eligible_discount`.",
            improvementTip: "Show that `age < 12` is `False`, `not has_ticket` flips `False` to `True`, and `False or True` evaluates to `True`.",
          },
        ],
        sampleStrongAnswer:
          "`and` returns `True` only when both conditions are `True`. `or` returns `True` if at least one condition is `True`. `not` flips a boolean to its opposite (`not False` becomes `True`). In the code, `age >= 18` is `True`, while `has_ticket` is `False`, so `can_enter` becomes `True and False`, which is `False`. For `is_eligible_discount`, `age < 12` is `False`, but `not has_ticket` flips `False` to `True`, so `False or True` evaluates to `True`.",
        idealApproachSummary:
          "Define `and`, `or`, and `not`, then trace both variables step by step (`False` and `True`).",
      },
    ],
  },
  {
    id: "py-sub-02",
    slug: "conditionals-loops",
    order: 2,
    parentTrackSlug: "python-basics",
    parentTrackTitle: "Python Basics",
    title: "Conditionals & Loops (Program Logic)",
    shortDescription:
      "Control decisions with `if / elif / else`, understand truthiness, and repeat tasks cleanly with `for` and `while` loops.",
    longDescription:
      "Programs become useful when they can make decisions and repeat work. Practice writing and explaining clear branching logic, truthy/falsy shortcuts, `for` vs `while` loops, and loop control with `break` and `continue`.",
    difficulty: "Beginner",
    estimatedMinutes: 18,
    iconName: "git-branch",
    accentVariant: "cyan",
    badgeTitle: "Logic Navigator",
    badgeDescription: "Mastered branching decisions, truthiness, and loop control in Python.",
    tags: ["if / elif / else", "Truthiness", "for & while", "break & continue"],
    questions: [
      {
        id: "cl-q1",
        number: 1,
        title: "Why Order Matters in `if / elif / else` Chains",
        prompt:
          "Look at the grading code below. A student with a score of `92` gets `\"Pass\"` instead of `\"A\"`. Explain why this bug happens and how `if / elif / else` checks conditions from top to bottom.",
        codeContext: `score = 92\nif score >= 50:\n    grade = "Pass"\nelif score >= 90:\n    grade = "A"\nelse:\n    grade = "Fail"`,
        expectedFocus: [
          "Top-to-bottom evaluation stops at the first `True` branch",
          "Why `score >= 50` catches `92` too early",
          "Reordering from strictest (`>= 90`) to broadest (`>= 50`)",
        ],
        criteria: [
          {
            id: "cl-q1-c1",
            label: "First matching branch wins and skips the rest",
            keywords: ["first", "top to bottom", "skip", "stop", "only one"],
            weight: 40,
            strengthNote: "You explained that Python runs only the first true branch in an `if / elif / else` chain and skips the rest.",
            missingNote: "You didn't explain that Python stops checking `elif` branches as soon as the first `if` condition is `True`.",
            improvementTip: "Explain that in `if / elif / else`, Python evaluates top-down and exits the chain once the first `True` condition runs.",
          },
          {
            id: "cl-q1-c2",
            label: "Why `92` triggers `score >= 50`",
            keywords: ["92", ">= 50", "pass", "never reaches", "elif"],
            weight: 30,
            strengthNote: "You pinpointed why `92 >= 50` is already `True`, preventing execution from ever reaching `elif score >= 90`.",
            missingNote: "You didn't walk through why `score = 92` satisfies `score >= 50` first.",
            improvementTip: "Show that because `92 >= 50` is `True`, Python sets `grade = 'Pass'` and never checks `score >= 90`.",
          },
          {
            id: "cl-q1-c3",
            label: "How to fix the condition order",
            keywords: ["if score >= 90", "order", "specific", "highest", "before"],
            weight: 30,
            strengthNote: "You showed the clean fix: checking the highest/most specific threshold (`score >= 90`) first.",
            missingNote: "You didn't show how reordering the conditions fixes the bug.",
            improvementTip: "Show the fixed order: check `if score >= 90:` first, then `elif score >= 50:`, and `else:` last.",
          },
        ],
        sampleStrongAnswer:
          "Python checks an `if / elif / else` chain from top to bottom, executes only the **first** branch whose condition is `True`, and skips all remaining `elif` and `else` blocks. Since `92 >= 50` is `True` on the very first line, Python assigns `grade = \"Pass\"` and never reaches `elif score >= 90:`. To fix it, always place the strictest or highest condition first: check `if score >= 90:` before `elif score >= 50:`.",
        idealApproachSummary:
          "Explain that the first matching branch wins, show why `92 >= 50` matches too early, and reorder `>= 90` first.",
      },
      {
        id: "cl-q2",
        number: 2,
        title: "Truthy and Falsy Values in `if` Statements",
        prompt:
          "In Python, you often see `if username:` instead of `if username != \"\":`. Explain what 'Truthy' and 'Falsy' mean, list common Falsy values, and note one case where `if count:` can accidentally hide a valid `0`.",
        expectedFocus: [
          "Meaning of Truthy and Falsy in boolean checks",
          "Common Falsy values (`0`, `\"\"`, `[]`, `{}`, `None`, `False`)",
          "When to use `if count is not None:` so `0` isn't treated as missing",
        ],
        criteria: [
          {
            id: "cl-q2-c1",
            label: "Plain-English meaning of Truthy vs Falsy",
            keywords: ["truthy", "falsy", "empty", "non-empty", "boolean", "condition"],
            weight: 35,
            strengthNote: "You explained Truthy and Falsy values clearly as empty/zero values vs non-empty values.",
            missingNote: "The general idea of how non-boolean values act like `True` or `False` inside `if` conditions wasn't clear.",
            improvementTip: "Explain that Python treats empty or zero values as `False` (Falsy) and non-empty values as `True` (Truthy) in conditions.",
          },
          {
            id: "cl-q2-c2",
            label: "Examples of Falsy values",
            keywords: ["0", "none", "[]", "\"\"", "''", "false", "{}"],
            weight: 35,
            strengthNote: "You listed key Falsy values like `0`, empty strings `\"\"`, empty lists `[]`, and `None`.",
            missingNote: "You didn't list enough concrete Falsy values (`0`, `\"\"`, `[]`, `None`, `False`).",
            improvementTip: "List at least four common Falsy values: `False`, `None`, `0`, `\"\"` (empty string), and `[]` (empty list).",
          },
          {
            id: "cl-q2-c3",
            label: "The `count = 0` gotcha (`is not None`)",
            keywords: ["count", "0", "is not none", "valid", "bug"],
            weight: 30,
            strengthNote: "You caught the classic `count = 0` pitfall and recommended `if count is not None:`.",
            missingNote: "You missed the case where `0` is a valid number (so `if count:` wrongly treats `0` as missing).",
            improvementTip: "Mention that if `0` is a valid number (like `0` items in a cart), `if count:` will skip it—use `if count is not None:` instead.",
          },
        ],
        sampleStrongAnswer:
          "In Python, any value placed in an `if` condition is treated as either **Falsy** (acts like `False`) or **Truthy** (acts like `True`). Common Falsy values are `False`, `None`, `0`, `0.0`, an empty string `\"\"`, and empty collections like `[]` or `{}`—almost everything else is Truthy. Writing `if username:` is a clean way to check that text isn't empty. However, if `0` is a valid number (such as `score = 0`), `if score:` is Falsy and will skip the block, so you should write `if score is not None:` instead.",
        idealApproachSummary:
          "Define Truthy/Falsy, list common Falsy values, and warn about `0` vs `None`.",
      },
      {
        id: "cl-q3",
        number: 3,
        title: "How `for` Loops and `range()` Work Together",
        prompt:
          "Explain how `range()` works with 1, 2, or 3 arguments (`range(5)`, `range(2, 6)`, `range(10, 0, -2)`). What numbers does each one produce?",
        expectedFocus: [
          "`range(stop)` starts at `0` and stops *before* `stop`",
          "`range(start, stop)` includes `start` and excludes `stop`",
          "`range(start, stop, step)` supports custom/negative steps",
        ],
        criteria: [
          {
            id: "cl-q3-c1",
            label: "`range(5)` -> `0, 1, 2, 3, 4` (stop is excluded)",
            keywords: ["0, 1, 2, 3, 4", "before 5", "exclude", "up to", "starts at 0"],
            weight: 35,
            strengthNote: "You clearly noted that `range(5)` starts at `0` and stops right before `5` (`0, 1, 2, 3, 4`).",
            missingNote: "You didn't clarify that `range(5)` starts at `0` and excludes `5`.",
            improvementTip: "Write out the exact sequence for `range(5)`: `0, 1, 2, 3, 4` (5 numbers total, stopping before 5).",
          },
          {
            id: "cl-q3-c2",
            label: "`range(2, 6)` -> `2, 3, 4, 5`",
            keywords: ["2, 3, 4, 5", "start", "stop"],
            weight: 30,
            strengthNote: "You accurately gave `2, 3, 4, 5` for `range(2, 6)`.",
            missingNote: "The output or start/stop explanation for `range(2, 6)` (`2, 3, 4, 5`) was missing.",
            improvementTip: "Show that `range(2, 6)` starts at `2` (included) and stops before `6`, giving `2, 3, 4, 5`.",
          },
          {
            id: "cl-q3-c3",
            label: "`range(10, 0, -2)` -> `10, 8, 6, 4, 2` (step)",
            keywords: ["10, 8, 6, 4, 2", "step", "-2", "countdown", "backwards"],
            weight: 35,
            strengthNote: "You explained the 3rd `step` argument and correctly traced `range(10, 0, -2)` to `10, 8, 6, 4, 2`.",
            missingNote: "You didn't explain the negative step in `range(10, 0, -2)` or missed that it stops before `0` (`10, 8, 6, 4, 2`).",
            improvementTip: "Explain that the third number is the step (`-2`), counting down `10, 8, 6, 4, 2` and stopping before `0`.",
          },
        ],
        sampleStrongAnswer:
          "`range()` generates a sequence of integers and **never includes the stop value**. With 1 argument, `range(5)` starts at `0` by default and produces `0, 1, 2, 3, 4`. With 2 arguments (`start, stop`), `range(2, 6)` starts at `2` and stops before `6`, producing `2, 3, 4, 5`. With 3 arguments (`start, stop, step`), `range(10, 0, -2)` counts backward by `2` starting at `10` and stopping before `0`, producing `10, 8, 6, 4, 2`.",
        idealApproachSummary:
          "Explain the excluded `stop` rule and write out the exact numbers generated by all three `range()` calls.",
      },
      {
        id: "cl-q4",
        number: 4,
        title: "`for` vs `while` Loops and Preventing Infinite Loops",
        prompt:
          "When should you pick a `for` loop versus a `while` loop in Python? Also explain what causes an infinite `while` loop and how to prevent it.",
        expectedFocus: [
          "Use `for` when looping over a known collection or count",
          "Use `while` when repeating until a condition changes (like user input)",
          "Updating the loop variable/state so the condition eventually becomes `False`",
        ],
        criteria: [
          {
            id: "cl-q4-c1",
            label: "When to choose a `for` loop",
            keywords: ["for", "collection", "list", "known", "fixed", "each item"],
            weight: 35,
            strengthNote: "You explained when `for` loops shine: iterating over items in a sequence or a known number of steps.",
            missingNote: "You didn't clearly describe when a `for` loop is the better choice.",
            improvementTip: "Explain that `for` is ideal when looping through a list, string, or known `range()`.",
          },
          {
            id: "cl-q4-c2",
            label: "When to choose a `while` loop",
            keywords: ["while", "unknown", "until", "condition", "input", "password"],
            weight: 30,
            strengthNote: "You gave a clear scenario for `while` loops, where the number of repeats isn't known ahead of time.",
            missingNote: "You didn't explain when `while` is preferred (repeating until a condition changes).",
            improvementTip: "Give an example for `while`, such as asking a user to type a valid password until they get it right.",
          },
          {
            id: "cl-q4-c3",
            label: "Cause and prevention of infinite loops",
            keywords: ["infinite", "forever", "never false", "update", "+= 1", "break"],
            weight: 35,
            strengthNote: "You clearly explained why infinite loops happen and how updating state or using `break` prevents them.",
            missingNote: "You didn't explain how forgetting to update the condition variable causes an infinite loop.",
            improvementTip: "Mention that an infinite loop happens if the condition stays `True` forever (like forgetting `count += 1`), so always update the checked variable or provide a `break` condition.",
          },
        ],
        sampleStrongAnswer:
          "Use a `for` loop when you already have a collection of items (like a list of names) or know how many times to repeat (`range(10)`). Use a `while` loop when you don't know how many tries it will take and want to keep repeating **until** a condition changes—for example, prompting a player until they type `'quit'`. An infinite `while` loop happens when the condition stays `True` forever, usually because you forgot to update the loop variable inside the body (like forgetting `tries += 1`). Updating the variable on every pass or adding a `break` safeguard prevents it.",
        idealApproachSummary:
          "Contrast known-sequence `for` loops with condition-driven `while` loops, and show how updating loop variables prevents infinite loops.",
      },
      {
        id: "cl-q5",
        number: 5,
        title: "`break` vs `continue` Inside a Loop",
        prompt:
          "Explain the difference between `break` and `continue` inside a loop. What will be printed by each loop if we iterate over `[1, 2, 3, 4]` and trigger `break` vs `continue` when `n == 3`?",
        codeContext: `nums = [1, 2, 3, 4]\nfor n in nums:\n    if n == 3:\n        continue  # What changes if this is 'break'?\n    print(n)`,
        expectedFocus: [
          "`break` stops the entire loop immediately",
          "`continue` skips only the current iteration and moves to the next item",
          "Exact output difference: `1, 2, 4` (`continue`) vs `1, 2` (`break`)",
        ],
        criteria: [
          {
            id: "cl-q5-c1",
            label: "`break` exits the whole loop",
            keywords: ["break", "exit", "stop", "entire", "completely", "terminate"],
            weight: 35,
            strengthNote: "You explained that `break` immediately exits the entire loop.",
            missingNote: "You didn't clearly state that `break` stops the whole loop altogether.",
            improvementTip: "State clearly that `break` jumps out of the loop completely and no remaining items are checked.",
          },
          {
            id: "cl-q5-c2",
            label: "`continue` skips only the current pass",
            keywords: ["continue", "skip", "current", "next item", "next iteration"],
            weight: 35,
            strengthNote: "You explained that `continue` skips just the rest of the current pass and moves on to the next item.",
            missingNote: "You didn't explain that `continue` only skips the current item and keeps looping.",
            improvementTip: "Clarify that `continue` skips `print(n)` for the current item and continues with the next number in the list.",
          },
          {
            id: "cl-q5-c3",
            label: "Tracing the outputs (`1, 2, 4` vs `1, 2`)",
            keywords: ["1, 2, 4", "1, 2", "4"],
            weight: 30,
            strengthNote: "You accurately traced both outputs: `1, 2, 4` with `continue` and `1, 2` with `break`.",
            missingNote: "You didn't write out the exact printed numbers for both `continue` (`1, 2, 4`) and `break` (`1, 2`).",
            improvementTip: "Show both outputs side by side: `continue` prints `1, 2, 4` (skipping `3`), whereas `break` prints only `1, 2`.",
          },
        ],
        sampleStrongAnswer:
          "`continue` skips the rest of the **current** loop pass and jumps straight to the next item, while `break` stops the **entire** loop right away. In the given code, `continue` skips printing `3` and moves on to `4`, so it prints `1`, `2`, and `4`. If we replace `continue` with `break`, the loop exits completely as soon as `n == 3`, so it prints only `1` and `2`.",
        idealApproachSummary:
          "Contrast skipping one turn (`continue` -> `1, 2, 4`) with exiting the loop (`break` -> `1, 2`).",
      },
    ],
  },
  {
    id: "py-sub-03",
    slug: "data-structures",
    order: 3,
    parentTrackSlug: "python-basics",
    parentTrackTitle: "Python Basics",
    title: "Data Structures",
    shortDescription:
      "Work with `list` and `tuple`, master indexing and slicing, modify lists with `.append()`, and understand mutability.",
    longDescription:
      "Explore how Python organizes groups of values. Learn when data should be changeable (`list`) vs fixed (`tuple`), how positive/negative indexing and slicing work, and how Python's major collections compare.",
    difficulty: "Beginner",
    estimatedMinutes: 18,
    iconName: "database",
    accentVariant: "emerald",
    badgeTitle: "Structure Architect",
    badgeDescription: "Mastered lists, tuples, slicing, mutability, and collection choices.",
    tags: ["list & tuple", "Indexing & Slicing", ".append()", "Mutability"],
    questions: [
      {
        id: "ds-q1",
        number: 1,
        title: "`list` vs `tuple`: Changeable vs Fixed Sequences",
        prompt:
          "How are a `list` (`[1, 2, 3]`) and a `tuple` (`(1, 2, 3)`) similar, and what is the main difference between them? Give an example of when a `tuple` makes more sense than a `list`.",
        expectedFocus: [
          "Both are ordered sequences that support indexing",
          "`list` is mutable (can change); `tuple` is immutable (cannot change)",
          "Practical use case for `tuple` (coordinates, RGB colors, dict keys)",
        ],
        criteria: [
          {
            id: "ds-q1-c1",
            label: "Shared features (ordered, indexed)",
            keywords: ["order", "index", "sequence", "brackets", "parentheses"],
            weight: 25,
            strengthNote: "You noted that both `list` and `tuple` keep items in order and let you access items by index.",
            missingNote: "You didn't mention how lists and tuples are similar (both are ordered and indexed).",
            improvementTip: "Start by noting both store ordered items accessed by index (`[0]`), using `[]` for lists and `()` for tuples.",
          },
          {
            id: "ds-q1-c2",
            label: "`list` is changeable (mutable) vs `tuple` is fixed (immutable)",
            keywords: ["mutable", "immutable", "change", "modify", "cannot", "fixed", "append"],
            weight: 45,
            strengthNote: "You clearly explained that lists can be modified after creation while tuples cannot be changed.",
            missingNote: "The core difference—that lists can be changed in place while tuples are fixed—was missing.",
            improvementTip: "Explain that you can add, remove, or replace items in a `list`, whereas changing a `tuple` raises a `TypeError`.",
          },
          {
            id: "ds-q1-c3",
            label: "Real-world example for choosing `tuple`",
            keywords: ["coordinate", "gps", "latitude", "rgb", "key", "constant", "pair"],
            weight: 30,
            strengthNote: "You provided a sensible real-world reason to pick a `tuple`, such as fixed coordinates or dictionary keys.",
            missingNote: "You didn't give a clear example of when a `tuple` is better than a `list`.",
            improvementTip: "Give an example like `(latitude, longitude)` GPS coordinates or `(r, g, b)` colors that shouldn't accidentally be altered.",
          },
        ],
        sampleStrongAnswer:
          "Both `list` (`[...]`) and `tuple` (`(...)`) store an ordered sequence of items that you can read by index like `items[0]`. The main difference is that a `list` is **mutable**—you can add, remove, or update items after creating it—while a `tuple` is **immutable**, meaning its contents are locked once created. A `tuple` makes more sense for fixed data that shouldn't accidentally change, like `(latitude, longitude)` coordinates, RGB colors `(255, 0, 128)`, or when you need a dictionary key.",
        idealApproachSummary:
          "Note that both are ordered sequences, contrast mutable `list` vs immutable `tuple`, and give a fixed-data example.",
      },
      {
        id: "ds-q2",
        number: 2,
        title: "List Indexing and Slicing (`items[-1]` and `items[1:4]`)",
        prompt:
          "Given `letters = [\"a\", \"b\", \"c\", \"d\", \"e\"]`, explain what `letters[0]`, `letters[-1]`, and `letters[1:4]` each return, and explain the start/stop rule for slicing.",
        codeContext: `letters = ["a", "b", "c", "d", "e"]\nprint(letters[0])\nprint(letters[-1])\nprint(letters[1:4])`,
        expectedFocus: [
          "Zero-based indexing (`letters[0]` -> `'a'`)",
          "Negative indexing from the end (`letters[-1]` -> `'e'`)",
          "Slicing `start:stop` includes `start` and stops before `stop` (`['b', 'c', 'd']`)",
        ],
        criteria: [
          {
            id: "ds-q2-c1",
            label: "Zero-based index `letters[0]` -> `'a'`",
            keywords: ["0", "'a'", "\"a\"", "first"],
            weight: 25,
            strengthNote: "You correctly explained zero-based indexing (`letters[0]` returns `'a'`).",
            missingNote: "You didn't state that Python starts counting at `0` so `letters[0]` is `'a'`.",
            improvementTip: "Mention that Python lists are 0-indexed, making `letters[0]` the first item `'a'`.",
          },
          {
            id: "ds-q2-c2",
            label: "Negative index `letters[-1]` -> `'e'`",
            keywords: ["-1", "'e'", "\"e\"", "last", "end"],
            weight: 35,
            strengthNote: "You explained how negative indices count from the end (`letters[-1]` returns `'e'`).",
            missingNote: "You didn't explain `letters[-1]` returning the last element `'e'`.",
            improvementTip: "Explain that `-1` points to the last item in the list (`'e'`), `-2` to second-from-last, and so on.",
          },
          {
            id: "ds-q2-c3",
            label: "Slice `letters[1:4]` -> `['b', 'c', 'd']` and stop rule",
            keywords: ["b", "c", "d", "before 4", "exclude", "not included", "new list"],
            weight: 40,
            strengthNote: "You gave `['b', 'c', 'd']` for `letters[1:4]` and explained that index `4` is excluded.",
            missingNote: "Your explanation of `letters[1:4]` missed either the exact output `['b', 'c', 'd']` or the rule that `stop` (`4`) is excluded.",
            improvementTip: "Show that `letters[1:4]` grabs indices `1, 2, 3` (`['b', 'c', 'd']`) because slicing includes `start` and stops right before `stop`.",
          },
        ],
        sampleStrongAnswer:
          "Python uses zero-based indexing, so `letters[0]` returns the first item, `\"a\"`. Negative indices count backward from the end, so `letters[-1]` returns the last item, `\"e\"`. Slicing with `letters[1:4]` returns a new list `[\"b\", \"c\", \"d\"]` because `start:stop` **includes** the start index (`1`) and stops **right before** the stop index (`4`), without changing the original list.",
        idealApproachSummary:
          "Give all three outputs (`'a'`, `'e'`, `['b', 'c', 'd']`) and highlight the inclusive-start / exclusive-stop slice rule.",
      },
      {
        id: "ds-q3",
        number: 3,
        title: "Adding Items to a List: `.append()` vs `.extend()`",
        prompt:
          "Suppose `cart = [\"apple\", \"banana\"]`. What is the difference between calling `cart.append([\"milk\", \"bread\"])` versus `cart.extend([\"milk\", \"bread\"])`? How many items end up in `cart` in each case?",
        codeContext: `cart = ["apple", "banana"]\n# Option A: cart.append(["milk", "bread"])\n# Option B: cart.extend(["milk", "bread"])`,
        expectedFocus: [
          "`.append(x)` adds `x` as a single item (creating a nested list of length 3)",
          "`.extend(iterable)` unpacks and adds each item individually (length 4)",
          "Both modify the list in place and return `None`",
        ],
        criteria: [
          {
            id: "ds-q3-c1",
            label: "`.append()` adds one nested list (length 3)",
            keywords: ["append", "single", "nested", "3", "inside"],
            weight: 40,
            strengthNote: "You explained that `.append()` inserts the whole list as one nested element, resulting in 3 items.",
            missingNote: "You didn't show that `.append(['milk', 'bread'])` creates a nested list inside `cart` with length `3`.",
            improvementTip: "Show Option A's result: `['apple', 'banana', ['milk', 'bread']]` (3 items total).",
          },
          {
            id: "ds-q3-c2",
            label: "`.extend()` adds each item separately (length 4)",
            keywords: ["extend", "each", "individual", "unpack", "flat", "4"],
            weight: 40,
            strengthNote: "You showed that `.extend()` adds each element individually for a flat list of 4 items.",
            missingNote: "You didn't show that `.extend(['milk', 'bread'])` unpacks the items so `cart` has 4 strings.",
            improvementTip: "Show Option B's result: `['apple', 'banana', 'milk', 'bread']` (4 items total).",
          },
          {
            id: "ds-q3-c3",
            label: "In-place modification detail",
            keywords: ["in place", "in-place", "none", "modif", "+="],
            weight: 20,
            strengthNote: "You also noted that both methods modify `cart` directly in place (and return `None`).",
            missingNote: "Adding a note that `.append()` and `.extend()` modify the list in place (returning `None`) makes the answer even stronger.",
            improvementTip: "Bonus clarity: mention both modify `cart` in place and return `None`, so you shouldn't write `cart = cart.append(...)`.",
          },
        ],
        sampleStrongAnswer:
          "`.append()` always adds its argument as **one single item** at the end of the list, so Option A produces a nested list `[\"apple\", \"banana\", [\"milk\", \"bread\"]]` with **3** items. `.extend()` loops through the given collection and adds each element individually, so Option B produces `[\"apple\", \"banana\", \"milk\", \"bread\"]` with **4** items. Both methods change `cart` in place and return `None`.",
        idealApproachSummary:
          "Show the exact resulting lists and item counts (`3` nested vs `4` flat) and note in-place modification.",
      },
      {
        id: "ds-q4",
        number: 4,
        title: "List Aliasing: Why Two Variables Change Together",
        prompt:
          "In the snippet below, we only append `4` to `b`, yet `print(a)` prints `[1, 2, 3, 4]`. Explain why this happens and how to create a separate copy of `a` instead.",
        codeContext: `a = [1, 2, 3]\nb = a\nb.append(4)\nprint(a)`,
        expectedFocus: [
          "`b = a` copies the reference (both point to the same list in memory)",
          "Mutating via `b.append(4)` affects the shared list",
          "Making an independent copy with `a.copy()`, `a[:]`, or `list(a)`",
        ],
        criteria: [
          {
            id: "ds-q4-c1",
            label: "Shared list reference (`b = a` doesn't copy the list)",
            keywords: ["same list", "reference", "point", "memory", "alias", "both"],
            weight: 45,
            strengthNote: "You clearly explained that `b = a` makes both names point to the exact same list in memory.",
            missingNote: "You didn't explain that `b = a` points both variables to the same list rather than duplicating it.",
            improvementTip: "Explain that `b = a` creates a second label pointing to the same list object in memory.",
          },
          {
            id: "ds-q4-c2",
            label: "In-place mutation affects both names",
            keywords: ["mutable", "append", "in place", "modif", "shared"],
            weight: 25,
            strengthNote: "You connected list mutability (`.append()`) to why the change shows up through `a`.",
            missingNote: "You didn't connect list mutability to why `b.append(4)` modifies the shared object.",
            improvementTip: "Note that because lists are mutable, `b.append(4)` changes that shared list directly.",
          },
          {
            id: "ds-q4-c3",
            label: "How to make an actual copy (`.copy()` / `[:]`) ",
            keywords: [".copy()", "[:]", "list(a)", "copy"],
            weight: 30,
            strengthNote: "You showed how to make a separate list copy using `a.copy()`, `a[:]`, or `list(a)`.",
            missingNote: "You didn't show how to create a separate copy so `a` stays `[1, 2, 3]`.",
            improvementTip: "Show `b = a.copy()` (or `b = a[:]`) so modifying `b` leaves `a` untouched.",
          },
        ],
        sampleStrongAnswer:
          "Writing `b = a` does **not** create a new list—it makes both `a` and `b` point to the exact same list in memory. Because lists are mutable, calling `b.append(4)` modifies that shared list in place, so reading `a` shows `[1, 2, 3, 4]` too. To keep `a` unchanged, create a separate copy with `b = a.copy()`, `b = a[:]`, or `b = list(a)`.",
        idealApproachSummary:
          "Explain shared references (`b = a`), in-place mutation, and copying with `a.copy()` or `a[:]`.",
      },
      {
        id: "ds-q5",
        number: 5,
        title: "Picking the Right Tool: `list`, `tuple`, `dict`, or `set`",
        prompt:
          "Briefly compare Python's four core collections—`list`, `tuple`, `dict`, and `set`—by matching each one to the job it does best.",
        expectedFocus: [
          "`list`: ordered, changeable sequence",
          "`tuple`: ordered, unchangeable record",
          "`dict`: key-to-value lookup, and `set`: unique items with fast membership checks",
        ],
        criteria: [
          {
            id: "ds-q5-c1",
            label: "`list` and `tuple` roles",
            keywords: ["list", "tuple", "order", "change", "fixed", "immutable"],
            weight: 35,
            strengthNote: "You clearly positioned `list` for ordered changeable items and `tuple` for fixed ordered records.",
            missingNote: "The comparison of `list` vs `tuple` roles was missing or incomplete.",
            improvementTip: "Describe `list` as an ordered changeable sequence (like a to-do list) and `tuple` as a fixed record (like `(x, y)`).",
          },
          {
            id: "ds-q5-c2",
            label: "`dict` for key-value pairs",
            keywords: ["dict", "dictionary", "key", "value", "lookup", "map"],
            weight: 35,
            strengthNote: "You highlighted `dict` for fast key-to-value lookups.",
            missingNote: "You didn't explain `dict` (storing labeled `key: value` pairs for instant lookup).",
            improvementTip: "Explain that `dict` maps unique keys to values, such as looking up a user's email by username.",
          },
          {
            id: "ds-q5-c3",
            label: "`set` for unique items and fast `in` checks",
            keywords: ["set", "unique", "duplicate", "membership", "fast"],
            weight: 30,
            strengthNote: "You explained `set` as an unordered collection of unique items ideal for removing duplicates and fast `in` checks.",
            missingNote: "You didn't explain what makes `set` special (no duplicates and very fast membership checks).",
            improvementTip: "Add that a `set` automatically removes duplicates and checks `x in my_set` much faster than a `list`.",
          },
        ],
        sampleStrongAnswer:
          "Use a **`list`** (`[...]`) when you need an ordered collection that grows or changes, like tasks in a queue. Use a **`tuple`** (`(...)`) for fixed ordered data that shouldn't change, like `(width, height)`. Use a **`dict`** (`{key: value}`) when you want to label data and look values up by key, like a phonebook or user profile. Use a **`set`** (`{...}`) when you only care about **unique** items—such as removing duplicate emails or quickly checking whether an ID has already been seen.",
        idealApproachSummary:
          "Give a clear one-sentence strength and use case for all four: `list`, `tuple`, `dict`, and `set`.",
      },
    ],
  },
  {
    id: "py-sub-04",
    slug: "functions-errors-wrapup",
    order: 4,
    parentTrackSlug: "python-basics",
    parentTrackTitle: "Python Basics",
    title: "Functions, Errors & Wrap-Up",
    shortDescription:
      "Write clean functions with `def` and `return`, use default parameters, catch crashes with `try / except`, and use `random`.",
    longDescription:
      "Tie the fundamentals together into clean, crash-resistant programs. Practice distinguishing `return` from `print()`, setting safe default parameters, catching bad input with `try / except`, and using Python's `random` module.",
    difficulty: "Core",
    estimatedMinutes: 20,
    iconName: "shield-alert",
    accentVariant: "cyan",
    badgeTitle: "Function Forger",
    badgeDescription: "Mastered functions, return values, error handling, and small Python programs.",
    tags: ["def & return", "Default Params", "try / except", "random Module"],
    questions: [
      {
        id: "few-q1",
        number: 1,
        title: "`return` vs `print()` Inside a Function",
        prompt:
          "Why does `total = add(3, 4) * 2` crash with a `TypeError` when `add` uses `print(a + b)` instead of `return a + b`? Explain the difference between `print()` and `return`.",
        codeContext: `def add(a, b):\n    print(a + b)\n\ntotal = add(3, 4) * 2`,
        expectedFocus: [
          "`print()` only displays text on the screen and gives nothing back",
          "A function without `return` automatically returns `None`",
          "`return` sends an actual value back to the caller (and ends the function)",
        ],
        criteria: [
          {
            id: "few-q1-c1",
            label: "`print()` displays on screen vs `return` sends value back",
            keywords: ["screen", "console", "display", "send", "back", "caller", "reuse"],
            weight: 35,
            strengthNote: "You clearly distinguished displaying output on the screen (`print`) from handing a usable value back to code (`return`).",
            missingNote: "You didn't clearly contrast showing text on screen (`print`) with sending a value back to the caller (`return`).",
            improvementTip: "Explain that `print()` only shows text to a human in the terminal, while `return` hands the result back so other code can use it.",
          },
          {
            id: "few-q1-c2",
            label: "Missing `return` produces `None` (`None * 2` -> `TypeError`)",
            keywords: ["none", "typeerror", "none * 2"],
            weight: 40,
            strengthNote: "You nailed the exact crash cause: without `return`, `add(3, 4)` returns `None`, and `None * 2` raises a `TypeError`.",
            missingNote: "You didn't mention that a function without `return` evaluates to `None`, causing `None * 2` to fail.",
            improvementTip: "Point out that when a function has no `return`, Python implicitly returns `None`, so `None * 2` triggers a `TypeError`.",
          },
          {
            id: "few-q1-c3",
            label: "Fixing the function with `return a + b`",
            keywords: ["return a + b", "14", "stops"],
            weight: 25,
            strengthNote: "You showed the fix (`return a + b`) so `total` evaluates cleanly to `14`.",
            missingNote: "Show the corrected line `return a + b` and the resulting value `14`.",
            improvementTip: "Replace `print(a + b)` with `return a + b` so `add(3, 4) * 2` evaluates to `14`.",
          },
        ],
        sampleStrongAnswer:
          "`print()` only displays text on the screen for a person to read—it does not send a value back to the rest of your code. When a Python function finishes without a `return` statement, it automatically returns `None`. That means `add(3, 4)` prints `7` to the console, but evaluates to `None`, and `None * 2` crashes with a `TypeError`. Changing `print(a + b)` to `return a + b` hands the number `7` back to the caller so `total` becomes `14`.",
        idealApproachSummary:
          "Contrast screen output (`print`) with returning data (`return`), explain the implicit `None`, and show `return a + b`.",
      },
      {
        id: "few-q2",
        number: 2,
        title: "Parameters, Default Values, and the Mutable Default Trap",
        prompt:
          "How do default parameters work in a function like `def greet(name, greeting=\"Hello\"):`? Also explain why using an empty list as a default (`def add_tag(tag, tags=[]):`) is a famous Python bug and how to avoid it.",
        expectedFocus: [
          "Optional arguments when a default value is set",
          "Why `tags=[]` is created once and shared across function calls",
          "Using `tags=None` and `if tags is None: tags = []`",
        ],
        criteria: [
          {
            id: "few-q2-c1",
            label: "How normal default parameters work",
            keywords: ["optional", "default", "override", "greet("],
            weight: 30,
            strengthNote: "You explained how default parameters make arguments optional while still allowing callers to override them.",
            missingNote: "You didn't explain how basic default parameters work when calling `greet('Sam')` vs `greet('Sam', 'Hi')`.",
            improvementTip: "Explain that `greet('Sam')` uses `'Hello'`, while `greet('Sam', 'Hi')` overrides the default.",
          },
          {
            id: "few-q2-c2",
            label: "Why `tags=[]` is shared across calls",
            keywords: ["once", "shared", "same list", "defined", "keep", "persist"],
            weight: 35,
            strengthNote: "You explained that Python creates the default list only once when `def` runs, so every call shares the same list.",
            missingNote: "You didn't explain why `tags=[]` causes tags from earlier calls to stick around.",
            improvementTip: "Note that default values are evaluated once when the function is defined, so every call mutates the exact same list.",
          },
          {
            id: "few-q2-c3",
            label: "Safe fix using `tags=None`",
            keywords: ["none", "is none", "tags = []"],
            weight: 35,
            strengthNote: "You demonstrated the idiomatic `tags=None` pattern to create a fresh list on each call.",
            missingNote: "You didn't include the standard fix (`def add_tag(tag, tags=None):` + `if tags is None: tags = []`).",
            improvementTip: "Use `tags=None` in the signature and write `if tags is None: tags = []` inside the function.",
          },
        ],
        sampleStrongAnswer:
          "A default parameter makes an argument optional: calling `greet(\"Mia\")` uses `\"Hello\"`, while `greet(\"Mia\", \"Welcome\")` overrides it. However, Python creates default values **only once** when the `def` line runs—not on every call. If you write `def add_tag(tag, tags=[]):`, every call shares and mutates the exact same list, keeping items from previous calls! To avoid this, use `None` as the default:\n\n```python\ndef add_tag(tag, tags=None):\n    if tags is None:\n        tags = []\n    tags.append(tag)\n    return tags\n```",
        idealApproachSummary:
          "Show how defaults make arguments optional, explain why `[]` is shared across calls, and fix it with `None`.",
      },
      {
        id: "few-q3",
        number: 3,
        title: "Preventing Crashes with `try` and `except`",
        prompt:
          "Suppose you ask a user for their age with `int(input(\"Age: \"))` and they type `\"twenty\"`. What error happens, how can `try / except ValueError` handle it nicely, and why is catching a specific error better than a bare `except:`?",
        expectedFocus: [
          "`int(\"twenty\")` raises `ValueError`",
          "Wrapping the risky line in `try:` and handling `except ValueError:`",
          "Why specific `except ValueError:` avoids hiding real bugs",
        ],
        criteria: [
          {
            id: "few-q3-c1",
            label: "`ValueError` when converting non-numeric text",
            keywords: ["valueerror", "crash", "twenty", "convert"],
            weight: 30,
            strengthNote: "You identified that `int('twenty')` raises a `ValueError`.",
            missingNote: "You didn't name `ValueError` as the exception raised when `int()` gets non-numeric text.",
            improvementTip: "Mention specifically that `int('twenty')` raises a `ValueError` because the string has the right type (`str`) but invalid digits.",
          },
          {
            id: "few-q3-c2",
            label: "Using `try` and `except ValueError` cleanly",
            keywords: ["try", "except", "friendly", "message", "again"],
            weight: 40,
            strengthNote: "You demonstrated how `try / except ValueError` catches the bad input and prints a friendly message instead of crashing.",
            missingNote: "You didn't show or explain how `try:` and `except ValueError:` work together.",
            improvementTip: "Put `age = int(input('Age: '))` inside `try:` and print a helpful message inside `except ValueError:`.",
          },
          {
            id: "few-q3-c3",
            label: "Why bare `except:` is risky",
            keywords: ["bare", "specific", "hide", "mask", "bug", "ctrl+c", "keyboardinterrupt"],
            weight: 30,
            strengthNote: "You explained why catching `ValueError` specifically is much safer than a bare `except:` that hides unrelated bugs.",
            missingNote: "You didn't explain why `except ValueError:` is safer than a catch-all `except:`.",
            improvementTip: "Explain that a bare `except:` catches everything—including typos (`NameError`) and `Ctrl+C` (`KeyboardInterrupt`)—making bugs hard to find.",
          },
        ],
        sampleStrongAnswer:
          "Typing `\"twenty\"` into `int(input(\"Age: \"))` crashes the program with a `ValueError` because `\"twenty\"` isn't made of digits. By placing the conversion inside a `try:` block and adding `except ValueError:`, Python catches that error and lets you show a friendly message like `'Please enter a number'` instead of crashing. Catching `ValueError` specifically is much better than a bare `except:` because bare `except:` swallows unexpected bugs (like typos or `Ctrl+C`), making debugging much harder.",
        idealApproachSummary:
          "Identify `ValueError`, show the `try / except ValueError:` flow, and explain why bare `except:` hides real bugs.",
      },
      {
        id: "few-q4",
        number: 4,
        title: "Using Python's `random` Module (`randint` vs `choice`)",
        prompt:
          "How do you import Python's `random` module, and what is the difference between `random.randint(1, 6)` and `random.choice(options)`? Note whether `6` is included in `randint(1, 6)`!",
        expectedFocus: [
          "`import random` before calling its functions",
          "`random.randint(a, b)` picks an integer and *includes* both `a` and `b`",
          "`random.choice(seq)` picks one random element from a non-empty list/sequence",
        ],
        criteria: [
          {
            id: "few-q4-c1",
            label: "Importing `random`",
            keywords: ["import random", "from random import"],
            weight: 25,
            strengthNote: "You showed how to load the built-in module with `import random`.",
            missingNote: "You forgot to mention importing the module first (`import random`).",
            improvementTip: "Start with `import random` (or `from random import randint, choice`).",
          },
          {
            id: "few-q4-c2",
            label: "`random.randint(1, 6)` includes both endpoints (`1` and `6`)",
            keywords: ["randint", "include", "inclusive", "both", "6", "dice"],
            weight: 40,
            strengthNote: "You highlighted the key detail that `random.randint(1, 6)` is inclusive on both ends (unlike `range`).",
            missingNote: "You didn't clarify that `random.randint(1, 6)` **includes** `6` (unlike `range(1, 6)`).",
            improvementTip: "Emphasize that `random.randint(1, 6)` can return `1, 2, 3, 4, 5, or 6`—both endpoints are included!",
          },
          {
            id: "few-q4-c3",
            label: "`random.choice(options)` picks an item from a sequence",
            keywords: ["choice", "list", "item", "element", "sequence"],
            weight: 35,
            strengthNote: "You explained `random.choice()` picking a random item from a list or tuple.",
            missingNote: "You didn't explain how `random.choice()` picks an element from a list or string.",
            improvementTip: "Add an example like `random.choice(['rock', 'paper', 'scissors'])` picking one item from a list.",
          },
        ],
        sampleStrongAnswer:
          "First, load the standard module at the top of your file with `import random`. `random.randint(1, 6)` picks a random whole number between `1` and `6` **inclusive**—unlike `range()`, `6` IS included, making it ideal for rolling a 6-sided die. `random.choice(options)` takes a non-empty sequence (like `['red', 'blue', 'green']`) and returns one randomly selected item from it.",
        idealApproachSummary:
          "Show `import random`, highlight that `randint(1, 6)` includes `6`, and contrast it with `random.choice()` on a list.",
      },
      {
        id: "few-q5",
        number: 5,
        title: "Wrap-Up: Designing a Clean Number-Guessing Function",
        prompt:
          "Describe (or write short code for) how you would combine `random.randint`, a `while` loop, `try / except`, and `if / elif / else` to build a simple number-guessing game from 1 to 10.",
        expectedFocus: [
          "Pick secret number once *before* the loop (`random.randint(1, 10)`)",
          "Loop with `try / except ValueError` to read guesses safely",
          "Compare guess (`too low`, `too high`, or `correct` + `break`/`return`)",
        ],
        criteria: [
          {
            id: "few-q5-c1",
            label: "Generating secret number once outside the loop",
            keywords: ["secret", "randint", "before", "outside"],
            weight: 30,
            strengthNote: "You generated the secret number once before the loop starts so it doesn't change on every guess.",
            missingNote: "Make sure the secret `random.randint(1, 10)` is picked once *before* the `while` loop begins.",
            improvementTip: "Set `secret = random.randint(1, 10)` before entering the `while` loop so the target stays fixed.",
          },
          {
            id: "few-q5-c2",
            label: "Looping + safe `try / except ValueError` input",
            keywords: ["while", "try", "except", "valueerror", "int(", "input"],
            weight: 35,
            strengthNote: "You combined a `while` loop with `try / except ValueError` so invalid typing doesn't crash the game.",
            missingNote: "Your design missed either the `while` loop or `try / except ValueError` around `int(input(...))`.",
            improvementTip: "Inside `while True:`, wrap `guess = int(input(...))` in `try / except ValueError` and `continue` if the user typed text.",
          },
          {
            id: "few-q5-c3",
            label: "High / Low / Win `if / elif / else` + exit",
            keywords: ["if", "elif", "low", "high", "break", "return", "=="],
            weight: 35,
            strengthNote: "You handled 'too low', 'too high', and winning (`break` or `return`) cleanly with `if / elif / else`.",
            missingNote: "You didn't include the `if / elif / else` check for too low, too high, and breaking out on a correct guess.",
            improvementTip: "Compare `guess == secret` (win and `break`), `elif guess < secret` ('Too low'), and `else` ('Too high').",
          },
        ],
        sampleStrongAnswer:
          "First, pick `secret = random.randint(1, 10)` **before** the loop so the answer stays the same. Next, run a `while True:` loop that reads user input inside a `try:` block with `guess = int(input('Guess 1-10: '))`, catching `except ValueError:` with `continue` if they type non-numbers. Finally, use `if guess == secret:` to congratulate the player and `break` (or `return`), `elif guess < secret:` to print `'Too low!'`, and `else:` to print `'Too high!'`.",
        idealApproachSummary:
          "Pick `randint` once outside the loop, validate input with `try/except` inside `while`, and branch with `if/elif/else` + `break`.",
      },
    ],
  },
];
