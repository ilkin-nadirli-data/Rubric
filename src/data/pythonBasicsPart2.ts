import { LearningModule } from "@/types/rubric";

export const pythonBasicsPart2: LearningModule[] = [
  {
    id: "py-sub-05",
    slug: "dicts-sets-comprehensions",
    order: 5,
    parentTrackSlug: "python-basics",
    parentTrackTitle: "Python Basics",
    title: "Dictionaries, Sets & Comprehensions",
    shortDescription:
      "Master safe `dict` lookups, `set` operations for unique items, and expressive one-line list comprehensions.",
    longDescription:
      "Level up your everyday Python code by working fluently with key-value dictionaries, deduplicating and comparing collections with sets, and transforming sequences concisely with list comprehensions.",
    difficulty: "Core",
    estimatedMinutes: 20,
    iconName: "sparkles",
    accentVariant: "emerald",
    badgeTitle: "Comprehension Crafter",
    badgeDescription: "Mastered dictionaries, sets, and clean Pythonic comprehensions.",
    tags: ["dict.get()", "dict.items()", "Set Ops", "List Comprehensions"],
    questions: [
      {
        id: "dsc-q1",
        number: 1,
        title: "Safe Dictionary Lookups: `user[\"role\"]` vs `user.get(\"role\")`",
        prompt:
          "What happens if `" +
          "\"role\"` is missing from `user` when you run `user[\"role\"]` versus `user.get(\"role\", \"guest\")`? When would you prefer each approach?",
        codeContext: `user = {"name": "Nora"}\n# A: role = user["role"]\n# B: role = user.get("role", "guest")`,
        expectedFocus: [
          "`user[\"role\"]` raises `KeyError` if missing",
          "`user.get(\"role\", \"guest\")` safely returns `None` or the fallback `'guest'`",
          "When strict required keys (`[]`) vs optional keys (`.get()`) make sense",
        ],
        criteria: [
          {
            id: "dsc-q1-c1",
            label: "`user[\"role\"]` raises `KeyError` when missing",
            keywords: ["keyerror", "crash", "error", "missing"],
            weight: 35,
            strengthNote: "You correctly noted that square-bracket lookup raises a `KeyError` when the key doesn't exist.",
            missingNote: "You didn't mention that `user['role']` raises a `KeyError` when `'role'` is missing.",
            improvementTip: "State explicitly that `user['role']` throws a `KeyError` if `'role'` isn't in the dictionary.",
          },
          {
            id: "dsc-q1-c2",
            label: "`.get()` returns `None` or a custom default",
            keywords: [".get", "none", "guest", "default", "fallback", "safe"],
            weight: 35,
            strengthNote: "You explained that `.get()` never crashes on missing keys, returning `None` or the provided fallback `'guest'`.",
            missingNote: "You didn't explain how `.get()` returns `None` by default or `'guest'` when a fallback argument is supplied.",
            improvementTip: "Explain that `user.get('role')` returns `None`, while `user.get('role', 'guest')` returns `'guest'`.",
          },
          {
            id: "dsc-q1-c3",
            label: "Choosing between `[]` and `.get()`",
            keywords: ["optional", "required", "must exist", "prefer", "when"],
            weight: 30,
            strengthNote: "You gave clear guidance on using `.get()` for optional fields and `[]` when a missing key signals a bug.",
            missingNote: "You didn't explain when `[]` is still useful versus `.get()`.",
            improvementTip: "Add that `.get()` is ideal for optional settings, while `[]` is good when a key *must* exist and you want to catch bugs early.",
          },
        ],
        sampleStrongAnswer:
          "If `\"role\"` is missing, `user[\"role\"]` immediately raises a `KeyError`. In contrast, `user.get(\"role\", \"guest\")` never crashes—it returns `None` if no fallback is given, or `\"guest\"` when you pass a default value. Use `.get()` whenever a field is optional (like user settings or API JSON), and use `user[key]` when the key is strictly required and its absence means something went wrong.",
        idealApproachSummary:
          "Contrast `KeyError` on `[]` with fallback values on `.get()`, and explain optional vs required keys.",
      },
      {
        id: "dsc-q2",
        number: 2,
        title: "Looping Over Dictionaries with `.keys()`, `.values()`, and `.items()`",
        prompt:
          "If you write a plain `for x in scores:` on a dictionary, what is `x`? How do `.values()` and `.items()` let you loop differently?",
        codeContext: `scores = {"Alice": 95, "Ben": 88}\nfor x in scores:\n    print(x)`,
        expectedFocus: [
          "Looping directly over a `dict` yields keys (`'Alice'`, `'Ben'`)",
          "`.values()` yields only values (`95`, `88`)",
          "`.items()` yields `(key, value)` pairs for clean `for name, score in scores.items():` unpacking",
        ],
        criteria: [
          {
            id: "dsc-q2-c1",
            label: "Plain `for x in scores:` iterates over keys",
            keywords: ["key", "alice", "ben", "default"],
            weight: 35,
            strengthNote: "You correctly identified that looping directly over a dictionary gives its keys.",
            missingNote: "You didn't clarify that `for x in scores:` loops over the dictionary's keys (`'Alice'`, `'Ben'`).",
            improvementTip: "Explain that iterating directly over a dictionary yields its keys, just like `scores.keys()`.",
          },
          {
            id: "dsc-q2-c2",
            label: "`.values()` gives just the values",
            keywords: [".values()", "95", "88", "only values"],
            weight: 25,
            strengthNote: "You explained how `.values()` loops over the stored values (`95`, `88`).",
            missingNote: "You didn't mention `.values()` for iterating through just the dictionary values.",
            improvementTip: "Mention `scores.values()` when you only need the numbers (`95`, `88`), such as calculating an average.",
          },
          {
            id: "dsc-q2-c3",
            label: "`.items()` unpacks `(key, value)` pairs together",
            keywords: [".items()", "pair", "tuple", "name, score", "both", "unpack"],
            weight: 40,
            strengthNote: "You demonstrated `.items()` with tuple unpacking (`for name, score in scores.items():`).",
            missingNote: "You didn't show how `.items()` lets you access both key and value at the same time.",
            improvementTip: "Show `for name, score in scores.items():` as the cleanest way to read both key and value together.",
          },
        ],
        sampleStrongAnswer:
          "Writing `for x in scores:` loops over the dictionary's **keys** by default (`\"Alice\"`, then `\"Ben\"`). If you only want the numbers (`95`, `88`), loop over `scores.values()`. When you need both the key and its value together, use `for name, score in scores.items():`, which yields `(key, value)` pairs that unpack cleanly on each pass.",
        idealApproachSummary:
          "Explain default key iteration, `.values()`, and `(key, value)` unpacking with `.items()`.",
      },
      {
        id: "dsc-q3",
        number: 3,
        title: "Deduplicating and Comparing Data with `set`",
        prompt:
          "Given two lists of workshop attendees, how can Python `set` objects remove duplicate names and find: (1) people who attended **both** workshops, and (2) everyone who attended **at least one**?",
        codeContext: `day1 = ["Sam", "Lee", "Sam", "Ava"]\nday2 = ["Lee", "Noah", "Ava"]`,
        expectedFocus: [
          "Converting with `set(day1)` removes duplicates (`'Sam'` appears once)",
          "Intersection (`s1 & s2` or `.intersection()`) finds people in both",
          "Union (`s1 | s2` or `.union()`) combines unique people from either day",
        ],
        criteria: [
          {
            id: "dsc-q3-c1",
            label: "Removing duplicates with `set(...)`",
            keywords: ["set(", "duplicate", "unique", "once"],
            weight: 30,
            strengthNote: "You explained how wrapping a list in `set()` automatically strips duplicate items.",
            missingNote: "You didn't show converting the lists with `set(day1)` and `set(day2)` to remove duplicates.",
            improvementTip: "Start with `s1 = set(day1)` and `s2 = set(day2)` to automatically remove the duplicate `'Sam'`.",
          },
          {
            id: "dsc-q3-c2",
            label: "Intersection (`&` or `.intersection()`) for both workshops",
            keywords: ["&", "intersection", "both", "lee", "ava"],
            weight: 35,
            strengthNote: "You showed intersection (`s1 & s2` or `.intersection()`) to find attendees present on both days.",
            missingNote: "You didn't show set intersection (`&` or `.intersection()`) to find people in both lists.",
            improvementTip: "Use `s1 & s2` (or `s1.intersection(s2)`) to get `{'Lee', 'Ava'}`.",
          },
          {
            id: "dsc-q3-c3",
            label: "Union (`|` or `.union()`) for at least one workshop",
            keywords: ["|", "union", "either", "at least one", "all unique"],
            weight: 35,
            strengthNote: "You showed union (`s1 | s2` or `.union()`) to combine everyone without duplicates.",
            missingNote: "You didn't show set union (`|` or `.union()`) to combine unique attendees across both days.",
            improvementTip: "Use `s1 | s2` (or `s1.union(s2)`) to get all unique attendees `{'Sam', 'Lee', 'Ava', 'Noah'}`.",
          },
        ],
        sampleStrongAnswer:
          "Converting the lists with `s1 = set(day1)` and `s2 = set(day2)` automatically removes duplicates (so `\"Sam\"` only appears once). To find people who attended **both** days, use set intersection: `s1 & s2` (or `s1.intersection(s2)`), which gives `{\"Lee\", \"Ava\"}`. To get everyone who attended **at least one** day without duplicates, use set union: `s1 | s2` (or `s1.union(s2)`), giving `{\"Sam\", \"Lee\", \"Ava\", \"Noah\"}`.",
        idealApproachSummary:
          "Convert with `set()`, use `&` / `.intersection()` for overlap, and `|` / `.union()` for all unique names.",
      },
      {
        id: "dsc-q4",
        number: 4,
        title: "Rewriting a Loop as a List Comprehension",
        prompt:
          "Rewrite the `for` loop below as a single-line list comprehension, and explain what each part of `[expression for item in iterable]` does.",
        codeContext: `nums = [1, 2, 3, 4]\nsquares = []\nfor n in nums:\n    squares.append(n * n)`,
        expectedFocus: [
          "Exact comprehension: `squares = [n * n for n in nums]`",
          "Breaking down output expression (`n * n`) and loop clause (`for n in nums`)",
          "When list comprehensions help readability (and when to keep a normal loop)",
        ],
        criteria: [
          {
            id: "dsc-q4-c1",
            label: "Correct list comprehension syntax",
            keywords: ["[n * n for n in nums]", "[n**2 for n in nums]", "for n in nums"],
            weight: 45,
            strengthNote: "You wrote the exact list comprehension `[n * n for n in nums]` cleanly.",
            missingNote: "The rewritten list comprehension `[n * n for n in nums]` was missing or had syntax issues.",
            improvementTip: "Write `squares = [n * n for n in nums]`.",
          },
          {
            id: "dsc-q4-c2",
            label: "Explaining the parts of the comprehension",
            keywords: ["expression", "left", "each item", "new list", "brackets"],
            weight: 35,
            strengthNote: "You clearly broke down how the front expression transforms each item produced by `for n in nums`.",
            missingNote: "You didn't explain how the parts inside `[expression for item in list]` work together.",
            improvementTip: "Explain that `for n in nums` pulls each number, `n * n` transforms it, and `[...]` collects the results into a new list.",
          },
          {
            id: "dsc-q4-c3",
            label: "Readability note (keep simple, avoid overly nested ones)",
            keywords: ["readable", "concise", "complex", "simple", "clean"],
            weight: 20,
            strengthNote: "You also noted when comprehensions improve readability versus when a normal loop is clearer.",
            missingNote: "Mentioning when comprehensions are best (short transformations vs multi-step logic) rounds out the explanation.",
            improvementTip: "Note that comprehensions are great for short, one-step transformations, while multi-line logic stays cleaner as a normal `for` loop.",
          },
        ],
        sampleStrongAnswer:
          "You can write it in one line as `squares = [n * n for n in nums]`. Inside the square brackets, `for n in nums` loops through each number in `nums`, and the left part `n * n` calculates the value placed into the brand-new list—no empty list setup or `.append()` needed. List comprehensions are concise and readable for simple transformations, though complex multi-step logic is still clearer in a regular `for` loop.",
        idealApproachSummary:
          "Write `squares = [n * n for n in nums]`, explain its two parts, and note readability best practices.",
      },
      {
        id: "dsc-q5",
        number: 5,
        title: "Filtering Inside List and Dictionary Comprehensions",
        prompt:
          "How do you add an `if` filter to a comprehension so it only keeps even numbers from `nums = [1, 2, 3, 4, 5, 6]`? Also show how curly braces `{k: v ...}` can build a dictionary comprehension.",
        expectedFocus: [
          "Trailing `if` filter: `[n for n in nums if n % 2 == 0]`",
          "Order: expression first, `for` clause middle, `if` filter at the end",
          "Dictionary comprehension syntax `{n: n * n for n in ...}`",
        ],
        criteria: [
          {
            id: "dsc-q5-c1",
            label: "Filtered list comprehension `[n for n in nums if n % 2 == 0]`",
            keywords: ["if n % 2 == 0", "even", "end", "filter"],
            weight: 45,
            strengthNote: "You wrote the trailing `if n % 2 == 0` filter accurately to keep only even numbers.",
            missingNote: "You didn't show `[n for n in nums if n % 2 == 0]` with the filter placed at the end.",
            improvementTip: "Place the filter at the end: `evens = [n for n in nums if n % 2 == 0]`.",
          },
          {
            id: "dsc-q5-c2",
            label: "How the filter works step by step",
            keywords: ["only when", "true", "include", "keep", "2, 4, 6"],
            weight: 25,
            strengthNote: "You explained that items are only transformed and kept when the `if` condition is `True`.",
            missingNote: "Explain that Python checks `n % 2 == 0` on each number and only keeps `2, 4, 6`.",
            improvementTip: "Note that only numbers where `n % 2 == 0` is `True` make it into `[2, 4, 6]`.",
          },
          {
            id: "dsc-q5-c3",
            label: "Dictionary comprehension `{key: value for ...}`",
            keywords: ["{", ":", "dict", "key: value", "n: n"],
            weight: 30,
            strengthNote: "You demonstrated dictionary comprehension syntax using `{key: value for ...}`.",
            missingNote: "You didn't include a dictionary comprehension example using `{key: value for ...}`.",
            improvementTip: "Show a short dict comprehension such as `{n: n * n for n in nums if n % 2 == 0}`.",
          },
        ],
        sampleStrongAnswer:
          "Place an `if` condition at the **end** of the comprehension: `evens = [n for n in nums if n % 2 == 0]`. Python loops over each `n`, checks `n % 2 == 0`, and only adds `n` to the result (`[2, 4, 6]`) when the check is `True`. To build a dictionary comprehension instead, use curly braces and a `key: value` pair on the left, such as `even_squares = {n: n * n for n in nums if n % 2 == 0}`, which creates `{2: 4, 4: 16, 6: 36}`.",
        idealApproachSummary:
          "Show `[n for n in nums if n % 2 == 0]` and demonstrate `{k: v for ...}` for dictionary comprehensions.",
      },
    ],
  },
  {
    id: "py-sub-06",
    slug: "strings-files-modules",
    order: 6,
    parentTrackSlug: "python-basics",
    parentTrackTitle: "Python Basics",
    title: "Strings, Files & Modules",
    shortDescription:
      "Clean and format text with string methods and `f-strings`, read/write files safely with `with open()`, and organize modules.",
    longDescription:
      "Real programs constantly clean messy text, read and save files, and split code across files. Practice Python's essential string methods, `f-strings`, safe file handling, file modes, and module imports.",
    difficulty: "Core",
    estimatedMinutes: 20,
    iconName: "file-code",
    accentVariant: "cyan",
    badgeTitle: "File Ranger",
    badgeDescription: "Mastered text processing, f-strings, safe file I/O, and Python modules.",
    tags: ["String Methods", "f-strings", "with open()", "Imports"],
    questions: [
      {
        id: "sfm-q1",
        number: 1,
        title: "Cleaning Text with `.strip()`, `.lower()`, `.split()`, and `.join()`",
        prompt:
          "Strings in Python are immutable (cannot change in place). Explain what `.strip()`, `.lower()`, `.split(\",\")`, and `\"-\".join(words)` return, and why you must reassign the result (`text = text.strip()`).",
        codeContext: `raw = "  PyThOn, Java, SQL  "\nclean = raw.strip().lower()`,
        expectedFocus: [
          "What `.strip()`, `.lower()`, `.split()`, and `.join()` each do",
          "`split()` turns a string into a `list`; `join()` turns a `list` back into a `str`",
          "Strings are immutable, so string methods always return a brand-new string",
        ],
        criteria: [
          {
            id: "sfm-q1-c1",
            label: "`.strip()` and `.lower()` behavior",
            keywords: ["strip", "whitespace", "space", "lower", "lowercase"],
            weight: 30,
            strengthNote: "You explained `.strip()` removing outer whitespace/newlines and `.lower()` lowercasing text.",
            missingNote: "You didn't clearly explain `.strip()` (trimming leading/trailing spaces) and `.lower()`.",
            improvementTip: "Explain that `.strip()` trims whitespace/newlines from both ends and `.lower()` converts letters to lowercase.",
          },
          {
            id: "sfm-q1-c2",
            label: "`.split()` (`str -> list`) vs `.join()` (`list -> str`)",
            keywords: ["split", "list", "join", "string", "-"],
            weight: 35,
            strengthNote: "You clearly contrasted `.split()` breaking a string into a list and `.join()` gluing a list into a string.",
            missingNote: "You didn't explain how `.split()` produces a `list` and `.join()` combines a list of strings with a separator.",
            improvementTip: "Show `'a,b'.split(',') -> ['a', 'b']` and `'-'.join(['a', 'b']) -> 'a-b'`.",
          },
          {
            id: "sfm-q1-c3",
            label: "Why reassignment (`text = text.strip()`) is needed",
            keywords: ["immutable", "new string", "reassign", "original", "unchanged"],
            weight: 35,
            strengthNote: "You explained string immutability: methods return a new string rather than changing the original.",
            missingNote: "You didn't explain why calling `raw.strip()` alone leaves `raw` unchanged (strings are immutable).",
            improvementTip: "Emphasize that strings are immutable, so `raw.strip()` returns a new string and leaves `raw` untouched unless reassigned.",
          },
        ],
        sampleStrongAnswer:
          "`.strip()` removes extra spaces and newlines from both ends of a string, and `.lower()` converts all letters to lowercase. `.split(\",\")` breaks a string into a `list` of substrings wherever a comma appears, while `\"-\".join(words)` glues a list of strings into one string separated by `\"-\"`. Because Python strings are **immutable**, none of these methods modify the original string—they return a brand-new string, so you must save the result (`clean = raw.strip()`).",
        idealApproachSummary:
          "Explain all four methods, highlight `str <-> list` conversion, and connect reassignment to string immutability.",
      },
      {
        id: "sfm-q2",
        number: 2,
        title: "Clean String Formatting with `f-strings`",
        prompt:
          "Why are Python `f-strings` (`f\"Hello {name}\"`) preferred over older `+` concatenation? Show how an `f-string` automatically handles numbers and how `:.2f` formats a decimal price.",
        codeContext: `item = "Notebook"\nprice = 12.5\n# Format as: "Notebook costs $12.50"`,
        expectedFocus: [
          "Prefixing with `f` and embedding expressions inside `{...}`",
          "No manual `str()` conversion needed for numbers",
          "Formatting decimals cleanly with `{price:.2f}` (`12.50`)",
        ],
        criteria: [
          {
            id: "sfm-q2-c1",
            label: "`f` prefix and `{...}` placeholders",
            keywords: ["f\"", "f'", "{", "placeholder", "readable"],
            weight: 35,
            strengthNote: "You explained the `f` prefix and `{...}` curly braces for embedding variables and expressions directly.",
            missingNote: "You didn't show how `f\"...\"` embeds variables inside `{...}`.",
            improvementTip: "Show `f\"{item} costs ${price:.2f}\"` with the leading `f` before the quotes.",
          },
          {
            id: "sfm-q2-c2",
            label: "Automatic string conversion (no `TypeError` with numbers)",
            keywords: ["str(", "automatic", "convert", "number", "concatenation"],
            weight: 30,
            strengthNote: "You noted that `f-strings` convert numbers automatically without needing `str(price)`.",
            missingNote: "You didn't mention that `+` concatenation requires manual `str(price)`, whereas `f-strings` handle numbers automatically.",
            improvementTip: "Mention that unlike `+`, `f-strings` automatically convert `int` and `float` values to text.",
          },
          {
            id: "sfm-q2-c3",
            label: "Decimal formatting with `:.2f` (`12.50`)",
            keywords: [":.2f", "12.50", "two decimal", "2 decimal", "round"],
            weight: 35,
            strengthNote: "You demonstrated `{price:.2f}` to display `12.5` with two decimal places (`12.50`).",
            missingNote: "You didn't explain how `{price:.2f}` formats `12.5` into `12.50`.",
            improvementTip: "Show `{price:.2f}` inside the `f-string` to round/pad a float to 2 decimal places (`12.50`).",
          },
        ],
        sampleStrongAnswer:
          "With `+` concatenation, joining strings and numbers is clunky because you have to wrap every number in `str(...)` (`item + \" costs $\" + str(price)`). An `f-string` starts with `f` before the quotes and lets you place variables or math expressions directly inside `{...}`, converting them to text automatically. Adding a format spec like `f\"{item} costs ${price:.2f}\"` formats `12.5` cleanly to two decimal places: `\"Notebook costs $12.50\"`.",
        idealApproachSummary:
          "Contrast clunky `+ str(...)` with `f\"{item} costs ${price:.2f}\"` and explain `:.2f`.",
      },
      {
        id: "sfm-q3",
        number: 3,
        title: "Safe File Handling with `with open(...) as f:`",
        prompt:
          "Why do Python developers strongly recommend `with open(\"notes.txt\", \"r\") as f:` instead of calling `f = open(...)` and `f.close()` manually?",
        expectedFocus: [
          "Automatic file closing as soon as the `with` block exits",
          "Guaranteed cleanup even if an error/exception occurs mid-block",
          "Preventing locked files, data loss, or resource leaks",
        ],
        criteria: [
          {
            id: "sfm-q3-c1",
            label: "Automatic `.close()` when leaving the block",
            keywords: ["automatic", "close", "exit", "block", "forget"],
            weight: 35,
            strengthNote: "You explained that the `with` statement automatically closes the file when the block finishes.",
            missingNote: "You didn't clearly state that `with` closes the file automatically when leaving the indented block.",
            improvementTip: "Explain that Python closes `f` automatically as soon as execution leaves the `with` block.",
          },
          {
            id: "sfm-q3-c2",
            label: "Closes safely even when an error happens inside",
            keywords: ["error", "exception", "crash", "even if", "guarantee"],
            weight: 40,
            strengthNote: "You highlighted the biggest benefit: the file still closes safely even if an error happens inside the block!",
            missingNote: "You missed the crucial error-safety point: if an error occurs before a manual `f.close()`, the file stays open, whereas `with` still closes it.",
            improvementTip: "Point out that if code crashes before a manual `f.close()`, that line never runs—`with` guarantees cleanup even on errors.",
          },
          {
            id: "sfm-q3-c3",
            label: "Why unclosed files cause problems",
            keywords: ["leak", "lock", "flush", "save", "memory", "corrupt"],
            weight: 25,
            strengthNote: "You explained the real-world risks of leaving files open (unflushed writes, OS file locks, resource leaks).",
            missingNote: "Briefly mentioning what goes wrong when files stay open (locked files or unwritten data) strengthens your answer.",
            improvementTip: "Mention that leaving files open can lock the file on Windows or delay buffered text from being saved to disk.",
          },
        ],
        sampleStrongAnswer:
          "If you open a file manually with `f = open(...)`, it's easy to forget `f.close()`, or an error might happen in the middle of your code so `f.close()` is never reached. Leaving files open can cause resource leaks, lock the file on Windows, or leave written text unflushed in memory. Using `with open(\"notes.txt\", \"r\") as f:` acts as a context manager that **guarantees** the file is closed automatically as soon as the block finishes—even if an exception occurs inside.",
        idealApproachSummary:
          "Explain automatic closing, guaranteed cleanup during exceptions, and avoiding file locks/unflushed writes.",
      },
      {
        id: "sfm-q4",
        number: 4,
        title: "File Modes: Read `\"r\"`, Write `\"w\"`, and Append `\"a\"`",
        prompt:
          "Compare the three main text file modes in `open(filename, mode)`: `\"r\"`, `\"w\"`, and `\"a\"`. Which mode can accidentally wipe out an existing file if you're not careful?",
        expectedFocus: [
          "`\"r\"` reads an existing file (raises `FileNotFoundError` if missing)",
          "`\"w\"` creates or **overwrites/erases** an existing file from scratch",
          "`\"a\"` appends new text to the end without erasing old content",
        ],
        criteria: [
          {
            id: "sfm-q4-c1",
            label: "Read mode `\"r\"` behavior",
            keywords: ["\"r\"", "'r'", "read", "filenotfounderror", "existing"],
            weight: 30,
            strengthNote: "You explained read mode `'r'` (default mode, errors if the file does not exist).",
            missingNote: "You didn't explain `'r'` mode (read-only, raises `FileNotFoundError` if the file is missing).",
            improvementTip: "Explain that `'r'` opens a file for reading only and raises `FileNotFoundError` if it doesn't exist.",
          },
          {
            id: "sfm-q4-c2",
            label: "Write mode `\"w\"` overwrites/wipes existing content",
            keywords: ["\"w\"", "'w'", "overwrite", "erase", "wipe", "replace"],
            weight: 40,
            strengthNote: "You clearly warned that `'w'` mode completely overwrites/erases an existing file as soon as it opens.",
            missingNote: "You didn't highlight that `'w'` wipes out any existing file contents immediately.",
            improvementTip: "Warn clearly that `'w'` creates the file if missing, or **completely erases** its old contents if it already exists.",
          },
          {
            id: "sfm-q4-c3",
            label: "Append mode `\"a\"` adds to the end safely",
            keywords: ["\"a\"", "'a'", "append", "end", "keep", "log"],
            weight: 30,
            strengthNote: "You contrasted `'a'` mode keeping existing lines and adding new text at the end.",
            missingNote: "You didn't explain how `'a'` (append) differs from `'w'`.",
            improvementTip: "Contrast `'a'` (append), which keeps all existing content and writes new lines at the end (great for log files).",
          },
        ],
        sampleStrongAnswer:
          "`\"r\"` (read mode, the default) opens an existing file for reading and raises `FileNotFoundError` if the file doesn't exist. `\"w\"` (write mode) creates the file if needed, but **dangerously erases/overwrites** the entire file if it already exists! `\"a\"` (append mode) also creates the file if missing, but preserves everything already inside and adds new text at the very end—making `\"a\"` much safer for logs or history files.",
        idealApproachSummary:
          "Define `'r'`, `'w'`, and `'a'`, and warn clearly that `'w'` overwrites existing files.",
      },
      {
        id: "sfm-q5",
        number: 5,
        title: "Imports and `if __name__ == \"__main__\":`",
        prompt:
          "Compare `import math` with `from math import sqrt`, and explain why Python files often put demo/startup code inside `if __name__ == \"__main__\":`.",
        expectedFocus: [
          "`import math` keeps namespace prefix (`math.sqrt`) vs `from math import sqrt`",
          "Avoiding name collisions across modules",
          "`if __name__ == \"__main__\":` runs when executed directly, not when imported",
        ],
        criteria: [
          {
            id: "sfm-q5-c1",
            label: "`import math` vs `from math import sqrt`",
            keywords: ["math.sqrt", "from math import", "prefix", "namespace", "collision"],
            weight: 45,
            strengthNote: "You clearly contrasted `math.sqrt(16)` (explicit module prefix) with `sqrt(16)` (direct import).",
            missingNote: "You didn't explain how calling functions differs between `import math` (`math.sqrt()`) and `from math import sqrt` (`sqrt()`).",
            improvementTip: "Show that `import math` requires `math.sqrt(16)` (preventing name clashes), while `from math import sqrt` lets you call `sqrt(16)` directly.",
          },
          {
            id: "sfm-q5-c2",
            label: "When `__name__ == \"__main__\"` is True",
            keywords: ["__name__", "__main__", "directly", "run", "script"],
            weight: 30,
            strengthNote: "You explained that `__name__` equals `'__main__'` when the file is run directly as a script.",
            missingNote: "You didn't explain when `__name__` is set to `'__main__'` (running `python file.py` directly).",
            improvementTip: "Explain that Python sets `__name__ = '__main__'` only when you run that file directly.",
          },
          {
            id: "sfm-q5-c3",
            label: "Preventing code from auto-running on `import`",
            keywords: ["import", "other file", "reuse", "prevent", "test"],
            weight: 25,
            strengthNote: "You explained that the guard stops test/startup code from running automatically when another file imports your helper functions.",
            missingNote: "You didn't mention what happens when another file imports the module (the block is skipped).",
            improvementTip: "Add that when another file imports your module, `__name__` is the module's filename, so test code inside that `if` block won't accidentally run.",
          },
        ],
        sampleStrongAnswer:
          "`import math` loads the whole module under its name, so you call `math.sqrt(16)`—which makes it obvious where `sqrt` came from and avoids name clashes. `from math import sqrt` brings just `sqrt` into the current file so you can write `sqrt(16)` directly. Placing startup or test code inside `if __name__ == \"__main__\":` ensures that code only runs when you execute the file directly (`python helpers.py`), and **not** when another file imports helper functions from `helpers`.",
        idealApproachSummary:
          "Contrast `math.sqrt()` vs `sqrt()`, then explain running a script directly vs importing it from another file.",
      },
    ],
  },
  {
    id: "py-sub-07",
    slug: "functions-deep-dive-iterators",
    order: 7,
    parentTrackSlug: "python-basics",
    parentTrackTitle: "Python Basics",
    title: "Functions Deep Dive & Iterators",
    shortDescription:
      "Use `*args` and `**kwargs`, understand variable scope, write clean loops with `enumerate`/`zip`, and build `yield` generators.",
    longDescription:
      "Bridge from Python Basics into intermediate Python craftsmanship. Master flexible function signatures, local vs global scope, clean Pythonic iteration helpers, memory-friendly `yield` generators, and custom `lambda` sorting.",
    difficulty: "Intermediate",
    estimatedMinutes: 22,
    iconName: "function-square",
    accentVariant: "emerald",
    badgeTitle: "Iterator Master",
    badgeDescription: "Mastered flexible functions, scope, Pythonic iterators, and generators.",
    tags: ["*args & **kwargs", "Scope", "enumerate & zip", "Generators (yield)"],
    questions: [
      {
        id: "fdi-q1",
        number: 1,
        title: "Flexible Arguments with `*args` and `**kwargs`",
        prompt:
          "What do `*args` and `**kwargs` allow a Python function to accept, and what data types are `args` and `kwargs` inside the function? Give a short example.",
        codeContext: `def summarize_order(*args, **kwargs):\n    print(args)\n    print(kwargs)`,
        expectedFocus: [
          "`*args` collects extra positional arguments into a `tuple`",
          "`**kwargs` collects extra named (keyword) arguments into a `dict`",
          "Short example call showing how arguments land in `args` and `kwargs`",
        ],
        criteria: [
          {
            id: "fdi-q1-c1",
            label: "`*args` collects positional arguments into a `tuple`",
            keywords: ["*args", "positional", "tuple", "any number"],
            weight: 35,
            strengthNote: "You accurately stated that `*args` packs extra positional arguments into a `tuple`.",
            missingNote: "You didn't mention that `*args` collects positional arguments as a `tuple`.",
            improvementTip: "Specify that `*args` gathers any number of positional arguments into a `tuple`.",
          },
          {
            id: "fdi-q1-c2",
            label: "`**kwargs` collects keyword arguments into a `dict`",
            keywords: ["**kwargs", "keyword", "named", "dict", "dictionary"],
            weight: 35,
            strengthNote: "You accurately stated that `**kwargs` packs named `key=value` arguments into a `dict`.",
            missingNote: "You didn't mention that `**kwargs` collects named keyword arguments as a `dict`.",
            improvementTip: "Specify that `**kwargs` gathers `name=value` keyword arguments into a `dict`.",
          },
          {
            id: "fdi-q1-c3",
            label: "Clear function call example",
            keywords: ["summarize_order(", "def ", "=", "("],
            weight: 30,
            strengthNote: "You illustrated how calling the function populates both `args` and `kwargs`.",
            missingNote: "Include a short function call showing what `args` and `kwargs` contain.",
            improvementTip: "Add an example like `summarize_order('tea', 'cake', table=4)` -> `args = ('tea', 'cake')`, `kwargs = {'table': 4}`.",
          },
        ],
        sampleStrongAnswer:
          "`*args` lets a function accept any number of extra **positional** arguments and packs them into a `tuple`. `**kwargs` lets it accept any number of extra **keyword** (`name=value`) arguments and packs them into a `dict`. For example, calling `summarize_order(\"coffee\", \"muffin\", table=5, rush=True)` sets `args` to `(\"coffee\", \"muffin\")` and `kwargs` to `{\"table\": 5, \"rush\": True}`.",
        idealApproachSummary:
          "Identify `args` as a `tuple` of positional args, `kwargs` as a `dict` of keyword args, and show one sample call.",
      },
      {
        id: "fdi-q2",
        number: 2,
        title: "Local vs Global Variable Scope",
        prompt:
          "Explain the difference between a **local** variable created inside a function and a **global** variable created outside. Why does reassigning `score = score + 10` inside a function raise `UnboundLocalError`, and what is cleaner than using `global`?",
        codeContext: `score = 100\n\ndef add_bonus():\n    score = score + 10  # Raises UnboundLocalError!`,
        expectedFocus: [
          "Local variables exist only while the function runs; globals live at file level",
          "Assigning to `score` inside a function makes Python treat `score` as local",
          "Passing parameters and using `return` instead of mutating globals",
        ],
        criteria: [
          {
            id: "fdi-q2-c1",
            label: "Local vs global lifetime and visibility",
            keywords: ["local", "global", "inside", "outside", "function"],
            weight: 35,
            strengthNote: "You clearly distinguished local variables (visible only inside the function) from module-level globals.",
            missingNote: "You didn't explain the basic visibility difference between local and global variables.",
            improvementTip: "Explain that local variables only exist inside the function call, while global variables are defined at the top level of the file.",
          },
          {
            id: "fdi-q2-c2",
            label: "Why `UnboundLocalError` happens on `score = score + 10`",
            keywords: ["unboundlocalerror", "assign", "local", "before"],
            weight: 35,
            strengthNote: "You explained why assignment inside `add_bonus()` marks `score` as local before it has a value.",
            missingNote: "You didn't explain why `score = score + 10` triggers `UnboundLocalError`.",
            improvementTip: "Explain that because `score = ...` assigns to `score`, Python treats `score` as a brand-new local variable that hasn't been given a value yet on the right side.",
          },
          {
            id: "fdi-q2-c3",
            label: "Clean solution: pass as parameter and `return`",
            keywords: ["return", "parameter", "argument", "global score", "cleaner"],
            weight: 30,
            strengthNote: "You recommended passing `score` in as a parameter and returning the updated value rather than relying on `global`.",
            missingNote: "You didn't suggest the clean alternative to `global`: passing `score` as a parameter and returning `score + 10`.",
            improvementTip: "Recommend `def add_bonus(current_score): return current_score + 10` and `score = add_bonus(score)` instead of overusing `global`.",
          },
        ],
        sampleStrongAnswer:
          "A **local** variable is created inside a function and disappears when the function finishes; a **global** variable is defined outside at the file level. You can read a global inside a function, but as soon as you assign `score = ...` inside `add_bonus()`, Python treats `score` as a **local** variable—so evaluating `score + 10` fails with `UnboundLocalError` because local `score` has no value yet. While `global score` works, it is much cleaner and easier to test if you pass `score` in as an argument and return the new value: `def add_bonus(s): return s + 10`.",
        idealApproachSummary:
          "Contrast local vs global scope, explain why assignment triggers `UnboundLocalError`, and prefer parameters + `return`.",
      },
      {
        id: "fdi-q3",
        number: 3,
        title: "Cleaner Loops with `enumerate()` and `zip()`",
        prompt:
          "Why are `enumerate(tasks, start=1)` and `zip(names, scores)` cleaner and less error-prone than writing `for i in range(len(tasks)):`?",
        expectedFocus: [
          "`enumerate()` gives `(index, item)` directly without `tasks[i]`",
          "`zip()` pairs items from two or more sequences side by side",
          "Fewer off-by-one / `IndexError` bugs and cleaner readability",
        ],
        criteria: [
          {
            id: "fdi-q3-c1",
            label: "`enumerate()` provides `(index, item)` + `start=1`",
            keywords: ["enumerate", "index", "start=1", "tasks[i]", "both"],
            weight: 40,
            strengthNote: "You explained how `enumerate()` yields both the counter and the value directly without manual indexing.",
            missingNote: "You didn't explain how `enumerate(tasks, start=1)` gives both number and item directly.",
            improvementTip: "Show `for idx, task in enumerate(tasks, start=1):` eliminating manual `tasks[i]` lookups.",
          },
          {
            id: "fdi-q3-c2",
            label: "`zip()` pairs multiple lists in parallel",
            keywords: ["zip", "pair", "parallel", "two lists", "together", "shortest"],
            weight: 35,
            strengthNote: "You explained how `zip()` walks through two or more collections in parallel.",
            missingNote: "You didn't explain how `zip(names, scores)` pairs elements across lists.",
            improvementTip: "Show `for name, score in zip(names, scores):` pairing matching items side by side.",
          },
          {
            id: "fdi-q3-c3",
            label: "Avoiding `IndexError` and working with any iterable",
            keywords: ["indexerror", "readable", "clean", "generator", "len"],
            weight: 25,
            strengthNote: "You pointed out how avoiding manual indices prevents `IndexError` bugs and works even on iterators without `len()`.",
            missingNote: "Mentioning safety against `IndexError` (or working with iterables that don't support `len()`) completes the comparison.",
            improvementTip: "Mention that `zip()` and `enumerate()` prevent `IndexError` mistakes and work on generators/files that have no `len()`.",
          },
        ],
        sampleStrongAnswer:
          "Using `for i in range(len(tasks)):` forces you to write noisy `tasks[i]` lookups and doesn't work on streams/generators that have no `len()`. Instead, `for num, task in enumerate(tasks, start=1):` gives you both the counter and the item directly in one clean step. When looping over two related lists at once, `for name, score in zip(names, scores):` pairs items side by side and stops safely at the shorter list (or checks equal length with `strict=True`), preventing `IndexError` bugs.",
        idealApproachSummary:
          "Show `enumerate()` for `(index, value)`, `zip()` for parallel pairing, and highlight `IndexError` prevention.",
      },
      {
        id: "fdi-q4",
        number: 4,
        title: "Generators and the `yield` Keyword",
        prompt:
          "How does a function that uses `yield` behave differently from a normal function that uses `return`? Why is a generator helpful when processing a huge 10 GB log file?",
        expectedFocus: [
          "`yield` produces values one at a time and pauses/resumes function state",
          "`return` finishes immediately and exits the function",
          "Memory savings: processing one line at a time instead of loading 10 GB into RAM",
        ],
        criteria: [
          {
            id: "fdi-q4-c1",
            label: "`yield` pauses and resumes vs `return` exits completely",
            keywords: ["pause", "resume", "one at a time", "remember", "state", "generator"],
            weight: 40,
            strengthNote: "You clearly explained that `yield` pauses the function and resumes where it left off on the next step.",
            missingNote: "You didn't explain that `yield` pauses the function's state to produce items one by one, unlike `return`.",
            improvementTip: "Contrast `return` (ends the function immediately) with `yield` (hands back one value, pauses, and resumes next time).",
          },
          {
            id: "fdi-q4-c2",
            label: "Memory efficiency on huge files (lazy evaluation)",
            keywords: ["memory", "ram", "10 gb", "one line", "lazy", "all at once"],
            weight: 40,
            strengthNote: "You connected generators directly to memory efficiency—keeping only one line in RAM instead of 10 GB.",
            missingNote: "You didn't explain why a generator prevents running out of memory on a 10 GB log file.",
            improvementTip: "Explain that building a `list` loads all 10 GB into RAM at once, whereas a generator keeps only one line in memory at a time.",
          },
          {
            id: "fdi-q4-c3",
            label: "Iterating with `for` or `next()` (single-pass nature)",
            keywords: ["for ", "next(", "once", "exhaust"],
            weight: 20,
            strengthNote: "You noted how generators are consumed lazily with a `for` loop or `next()`.",
            missingNote: "Mentioning how you consume a generator (`for line in read_logs():` or `next()`) makes the explanation concrete.",
            improvementTip: "Mention that calling a generator function returns a generator iterator that produces values as you loop over it with `for` or `next()`.",
          },
        ],
        sampleStrongAnswer:
          "A normal function with `return` computes everything, returns a single result, and exits completely. A function with `yield` returns a **generator** that produces values **lazily, one at a time**: each time a `for` loop (or `next()`) asks for the next item, the function runs until `yield`, hands back that item, pauses all its local variables, and resumes from that exact line next time. For a 10 GB log file, building a full `list` would crash RAM, whereas yielding one line at a time uses almost zero memory.",
        idealApproachSummary:
          "Explain pause-and-resume with `yield`, lazy iteration with `for`/`next()`, and constant RAM usage on large files.",
      },
      {
        id: "fdi-q5",
        number: 5,
        title: "Custom Sorting with `sorted()` and `lambda`",
        prompt:
          "Given `products = [(\"Keyboard\", 75), (\"Mouse\", 25), (\"Monitor\", 220)]`, how do you use `sorted()` with a `lambda` function to sort from cheapest to most expensive? Also note the difference between `sorted(products)` and `products.sort()`.",
        codeContext: `products = [("Keyboard", 75), ("Mouse", 25), ("Monitor", 220)]`,
        expectedFocus: [
          "`sorted(products, key=lambda item: item[1])`",
          "What `lambda item: item[1]` does (tells Python to compare index `1`, the price)",
          "`sorted()` returns a new list vs `.sort()` modifies the list in place",
        ],
        criteria: [
          {
            id: "fdi-q5-c1",
            label: "Using `key=lambda item: item[1]`",
            keywords: ["key=", "lambda", "[1]", "price"],
            weight: 45,
            strengthNote: "You wrote `key=lambda item: item[1]` accurately to sort tuples by price.",
            missingNote: "You didn't show `sorted(products, key=lambda item: item[1])`.",
            improvementTip: "Use `sorted(products, key=lambda p: p[1])` so Python compares the second element (`price`) of each tuple.",
          },
          {
            id: "fdi-q5-c2",
            label: "What a `lambda` is in plain English",
            keywords: ["anonymous", "one-line", "small function", "without def", "short"],
            weight: 25,
            strengthNote: "You explained `lambda` simply as a small inline function written without `def`.",
            missingNote: "You didn't briefly explain what `lambda` means (a quick one-line anonymous function).",
            improvementTip: "Explain that `lambda p: p[1]` is a tiny anonymous one-line function equivalent to `def get_price(p): return p[1]`.",
          },
          {
            id: "fdi-q5-c3",
            label: "`sorted(products)` vs `products.sort()`",
            keywords: ["new list", "in place", "in-place", "original", "none"],
            weight: 30,
            strengthNote: "You clearly contrasted `sorted()` returning a new list with `.sort()` changing the list in place (and returning `None`).",
            missingNote: "You didn't compare `sorted(products)` (returns a new list) vs `products.sort()` (sorts in place).",
            improvementTip: "Contrast the two: `sorted(products, ...)` returns a brand-new sorted list leaving `products` unchanged, while `products.sort(...)` mutates `products` in place and returns `None`.",
          },
        ],
        sampleStrongAnswer:
          "Write `by_price = sorted(products, key=lambda item: item[1])`. A `lambda` is a short, unnamed one-line function; passing `key=lambda item: item[1]` tells Python to compare each tuple using index `1` (the price: `25`, `75`, `220`) instead of sorting alphabetically by product name. As for the difference: `sorted(products)` creates and returns a **new** sorted list (leaving `products` untouched) and works on any iterable, whereas `products.sort()` sorts the existing list **in place** and returns `None`.",
        idealApproachSummary:
          "Show `sorted(products, key=lambda x: x[1])`, explain `lambda` simply, and contrast new-list `sorted()` vs in-place `.sort()`.",
      },
    ],
  },
];
