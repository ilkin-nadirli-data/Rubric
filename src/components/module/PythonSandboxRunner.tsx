"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowDownToLine,
  ArrowUpFromLine,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Loader2,
  Play,
  RotateCcw,
  Terminal,
  XCircle,
} from "lucide-react";
import { SandboxTestCase } from "@/lib/taskSupport";
import { cn } from "@/lib/utils";

interface PythonSandboxRunnerProps {
  questionId: string;
  starterCode: string;
  isOutputPrediction: boolean;
  testCases: SandboxTestCase[];
  solutionDraft: string;
  onSendToSolution: (code: string) => void;
}

interface TestCaseOutcome {
  id: string;
  label: string;
  passed: boolean;
  detail?: string;
}

const PYODIDE_WORKER_SOURCE = `
let pyodideReadyPromise = null;
let pyodideInstance = null;

async function ensurePyodide() {
  if (pyodideInstance) return pyodideInstance;
  if (!pyodideReadyPromise) {
    self.postMessage({ type: "status", status: "loading" });
    pyodideReadyPromise = (async () => {
      importScripts("https://cdn.jsdelivr.net/pyodide/v0.27.5/full/pyodide.js");
      const py = await self.loadPyodide({
        indexURL: "https://cdn.jsdelivr.net/pyodide/v0.27.5/full/"
      });
      pyodideInstance = py;
      self.postMessage({ type: "status", status: "ready" });
      return py;
    })();
  }
  return pyodideReadyPromise;
}

self.onmessage = async (event) => {
  const msg = event.data || {};
  if (msg.type === "warmup") {
    try {
      await ensurePyodide();
    } catch (err) {
      pyodideReadyPromise = null;
      self.postMessage({
        type: "status",
        status: "offline",
        message: err && err.message ? err.message : "Failed to load Python runtime"
      });
    }
    return;
  }

  if (msg.type === "run") {
    const runId = msg.runId;
    try {
      const py = await ensurePyodide();
      self.postMessage({ type: "run-started", runId });

      py.globals.set("__rubric_user_code", String(msg.code || ""));
      py.globals.set("__rubric_stdin_json", JSON.stringify(msg.stdinLines || []));
      py.globals.set("__rubric_asserts_json", JSON.stringify(msg.assertions || []));

      const rawJson = py.runPython(\`
import sys, io, json, traceback, builtins

_stdout_buf = io.StringIO()
_stderr_buf = io.StringIO()
_old_stdout, _old_stderr = sys.stdout, sys.stderr
_old_input = builtins.input

_stdin_items = json.loads(__rubric_stdin_json)
_stdin_idx = 0

def _safe_input(prompt=""):
    global _stdin_idx
    if prompt:
        _stdout_buf.write(str(prompt))
    if _stdin_idx < len(_stdin_items):
        val = str(_stdin_items[_stdin_idx])
        _stdin_idx += 1
        _stdout_buf.write(val + "\\n")
        return val
    return "10"

sys.stdout = _stdout_buf
sys.stderr = _stderr_buf
builtins.input = _safe_input

_ns = {"__name__": "__main__"}
_exec_error = None

try:
    exec(compile(__rubric_user_code, "<sandbox.py>", "exec"), _ns)
except Exception as _exc:
    _tb_lines = traceback.format_exception_only(type(_exc), _exc)
    _exec_error = "".join(_tb_lines).strip()
finally:
    sys.stdout = _old_stdout
    sys.stderr = _old_stderr
    builtins.input = _old_input

_assert_specs = json.loads(__rubric_asserts_json)
_assert_results = {}

if _exec_error is None:
    for _spec in _assert_specs:
        _aid = _spec.get("id", "")
        _expr = _spec.get("expr", "")
        try:
            _assert_results[_aid] = {"passed": bool(eval(_expr, _ns)), "detail": ""}
        except Exception as _aexc:
            _assert_results[_aid] = {"passed": False, "detail": f"{type(_aexc).__name__}: {_aexc}"}

json.dumps({
    "stdout": _stdout_buf.getvalue(),
    "stderr": _stderr_buf.getvalue(),
    "error": _exec_error,
    "assertions": _assert_results
})
\`);

      const parsed = JSON.parse(rawJson);
      self.postMessage({
        type: "result",
        runId,
        stdout: parsed.stdout || "",
        stderr: parsed.stderr || "",
        error: parsed.error || null,
        assertions: parsed.assertions || {}
      });
    } catch (err) {
      const msgText = err && err.message ? err.message : String(err);
      if (!pyodideInstance) {
        pyodideReadyPromise = null;
        self.postMessage({
          type: "status",
          status: "offline",
          message: msgText
        });
      }
      self.postMessage({
        type: "result",
        runId,
        stdout: "",
        stderr: "",
        error: msgText,
        assertions: {}
      });
    }
  }
};
`;

export function PythonSandboxRunner({
  questionId,
  starterCode,
  isOutputPrediction,
  testCases,
  solutionDraft,
  onSendToSolution,
}: PythonSandboxRunnerProps) {
  const [isOpen, setIsOpen] = useState(!isOutputPrediction);
  const [codeByQuestion, setCodeByQuestion] = useState<Record<string, string>>(
    {}
  );
  const [stdinText, setStdinText] = useState("");
  const [showStdin, setShowStdin] = useState(false);

  const [runtimeStatus, setRuntimeStatus] = useState<
    "idle" | "loading" | "ready" | "offline"
  >("idle");
  const [isRunning, setIsRunning] = useState(false);
  const [stdout, setStdout] = useState<string>("");
  const [runtimeError, setRuntimeError] = useState<string | null>(null);
  const [outcomes, setOutcomes] = useState<TestCaseOutcome[] | null>(null);
  const [copiedNotice, setCopiedNotice] = useState<string | null>(null);

  const workerRef = useRef<Worker | null>(null);
  const workerBlobUrlRef = useRef<string | null>(null);
  const activeRunIdRef = useRef<number>(0);
  const execTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const currentCode =
    codeByQuestion[questionId] !== undefined
      ? codeByQuestion[questionId]
      : starterCode;

  // Reset output & collapse/expand cleanly when switching tasks
  useEffect(() => {
    setIsOpen(!isOutputPrediction);
    setStdout("");
    setRuntimeError(null);
    setOutcomes(null);
    setCopiedNotice(null);
  }, [questionId, isOutputPrediction]);

  const terminateWorker = useCallback(() => {
    if (execTimeoutRef.current) {
      clearTimeout(execTimeoutRef.current);
      execTimeoutRef.current = null;
    }
    if (workerRef.current) {
      workerRef.current.terminate();
      workerRef.current = null;
    }
    if (workerBlobUrlRef.current) {
      URL.revokeObjectURL(workerBlobUrlRef.current);
      workerBlobUrlRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      terminateWorker();
    };
  }, [terminateWorker]);

  const getOrCreateWorker = useCallback((): Worker | null => {
    if (typeof window === "undefined" || typeof Worker === "undefined") {
      setRuntimeStatus("offline");
      return null;
    }

    if (workerRef.current) {
      return workerRef.current;
    }

    try {
      const blob = new Blob([PYODIDE_WORKER_SOURCE], {
        type: "application/javascript",
      });
      const url = URL.createObjectURL(blob);
      const worker = new Worker(url);
      workerBlobUrlRef.current = url;
      workerRef.current = worker;

      worker.onmessage = (event: MessageEvent) => {
        const data = event.data ?? {};

        if (data.type === "status") {
          if (data.status === "loading") setRuntimeStatus("loading");
          if (data.status === "ready") setRuntimeStatus("ready");
          if (data.status === "offline") setRuntimeStatus("offline");
          return;
        }

        if (data.type === "run-started" && data.runId === activeRunIdRef.current) {
          // Once Pyodide is warm and actually executing Python code, enforce a strict 4.5s infinite-loop guard
          if (execTimeoutRef.current) clearTimeout(execTimeoutRef.current);
          execTimeoutRef.current = setTimeout(() => {
            if (activeRunIdRef.current === data.runId) {
              terminateWorker();
              setRuntimeStatus("idle");
              setIsRunning(false);
              setRuntimeError(
                "Execution timed out after 4.5 seconds. Check your code for an infinite while/for loop!"
              );
              setOutcomes(
                testCases.map((tc) => ({
                  id: tc.id,
                  label: tc.label,
                  passed: false,
                  detail: "Timed out",
                }))
              );
            }
          }, 4500);
          return;
        }

        if (data.type === "result" && data.runId === activeRunIdRef.current) {
          if (execTimeoutRef.current) {
            clearTimeout(execTimeoutRef.current);
            execTimeoutRef.current = null;
          }
          setIsRunning(false);

          const outText = String(data.stdout ?? "");
          const errText = data.error ? String(data.error) : null;
          const assertMap = (data.assertions ?? {}) as Record<
            string,
            { passed: boolean; detail?: string }
          >;

          setStdout(outText);
          setRuntimeError(errText);

          const evaluatedCases: TestCaseOutcome[] = testCases.map((tc) => {
            if (tc.kind === "no_error") {
              return {
                id: tc.id,
                label: tc.label,
                passed: !errText,
                detail: errText ?? undefined,
              };
            }
            if (tc.kind === "stdout_contains") {
              const target = (tc.expectedText ?? "").trim();
              const normalizedOut = outText.trim();
              const passed =
                !errText &&
                target.length > 0 &&
                normalizedOut.includes(target);
              return {
                id: tc.id,
                label: tc.label,
                passed,
                detail: passed
                  ? undefined
                  : errText
                    ? "Fix runtime error first"
                    : `Actual output: ${normalizedOut ? `"${normalizedOut.slice(0, 60)}"` : "(nothing printed)"}`,
              };
            }
            if (tc.kind === "python_assert") {
              const res = assertMap[tc.id];
              return {
                id: tc.id,
                label: tc.label,
                passed: !errText && Boolean(res?.passed),
                detail: res?.detail || undefined,
              };
            }
            return { id: tc.id, label: tc.label, passed: !errText };
          });

          setOutcomes(evaluatedCases);
        }
      };

      worker.onerror = () => {
        setRuntimeStatus("offline");
        setIsRunning(false);
        setRuntimeError(
          "Python WebAssembly sandbox could not be initialized in this browser session."
        );
      };

      return worker;
    } catch {
      setRuntimeStatus("offline");
      return null;
    }
  }, [terminateWorker, testCases]);

  function handleRunPython() {
    if (!currentCode.trim()) {
      setRuntimeError("Write at least one line of Python 3 code to run.");
      return;
    }

    const worker = getOrCreateWorker();
    if (!worker) {
      setRuntimeError(
        "Browser Python runtime is unavailable right now—you can still submit your code below for full AI rubric evaluation."
      );
      return;
    }

    const nextRunId = activeRunIdRef.current + 1;
    activeRunIdRef.current = nextRunId;
    setIsRunning(true);
    setRuntimeError(null);

    // Initial download safety timeout (22s in case Pyodide CDN is unreachable)
    if (execTimeoutRef.current) clearTimeout(execTimeoutRef.current);
    execTimeoutRef.current = setTimeout(() => {
      if (activeRunIdRef.current === nextRunId) {
        terminateWorker();
        setRuntimeStatus("offline");
        setIsRunning(false);
        setRuntimeError(
          "Python runtime took too long to download (you may be offline). You can still submit your answer below for full rubric grading!"
        );
      }
    }, 22000);

    const stdinLines = stdinText
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    const assertions = testCases
      .filter((tc) => tc.kind === "python_assert" && tc.pythonExpr)
      .map((tc) => ({ id: tc.id, expr: tc.pythonExpr as string }));

    worker.postMessage({
      type: "run",
      runId: nextRunId,
      code: currentCode,
      stdinLines,
      assertions,
    });
  }

  function flashNotice(msg: string) {
    setCopiedNotice(msg);
    setTimeout(() => setCopiedNotice(null), 2200);
  }

  const passedCount = outcomes ? outcomes.filter((o) => o.passed).length : 0;

  return (
    <div className="overflow-hidden rounded-2xl border border-[#D6DFD2] bg-[#F8FAF7] shadow-sage-card">
      {/* Sandbox Header Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D6DFD2] bg-[#EBF1E9] px-5 py-3.5 sm:px-6">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className="flex items-center gap-2.5 text-left"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#198754]/25 bg-[#DCE7DC] text-[#198754]">
            <Terminal className="h-4 w-4" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-bold text-[#16211B]">
                Interactive Python 3 Sandbox & Test Runner
              </span>
              <span
                className={cn(
                  "rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold",
                  runtimeStatus === "ready"
                    ? "border-[#157347] bg-[#198754] text-[#F8FAF7]"
                    : runtimeStatus === "loading"
                      ? "border-[#198754]/30 bg-[#DCE7DC] text-[#183326]"
                      : runtimeStatus === "offline"
                        ? "border-[#C79A45]/45 bg-[#F7EEDB] text-[#6B4A0E]"
                        : "border-[#D6DFD2] bg-[#F5F8F3] text-[#4F5E55]"
                )}
              >
                {runtimeStatus === "ready"
                  ? "Python 3.12 Ready"
                  : runtimeStatus === "loading"
                    ? "Loading Runtime..."
                    : runtimeStatus === "offline"
                      ? "Offline Fallback"
                      : "On-Demand WASM"}
              </span>
            </div>
            <p className="text-xs text-[#4F5E55]">
              {isOutputPrediction
                ? "Trace the code first—open this scratchpad anytime to verify expressions."
                : "Write, run, and verify live stdout & sample test cases before submitting."}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#C6D4C4] bg-[#F8FAF7] px-3 py-1.5 text-xs font-medium text-[#183326] transition-colors hover:border-[#198754]/50 hover:bg-[#DCE7DC]"
        >
          <span>{isOpen ? "Hide Sandbox" : "Open Sandbox"}</span>
          {isOpen ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </button>
      </div>

      {isOpen && (
        <div className="space-y-4 p-5 sm:p-6">
          {runtimeStatus === "offline" && (
            <div className="flex items-start gap-2.5 rounded-xl border border-[#C79A45]/40 bg-[#F7EEDB] px-4 py-3 text-xs text-[#6B4A0E]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#9E6E19]" />
              <span>
                In-browser Python WebAssembly runtime could not be loaded (check
                network access to CDN). You can still write and submit your
                solution below for full AI rubric evaluation!
              </span>
            </div>
          )}

          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={isRunning}
                onClick={handleRunPython}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#198754] px-4 py-2 text-xs font-bold text-[#F8FAF7] shadow-emerald-glow transition-all hover:bg-[#157347] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isRunning ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>
                      {runtimeStatus === "loading"
                        ? "Booting Python..."
                        : "Running..."}
                    </span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>Run Code & Tests</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  onSendToSolution(currentCode);
                  flashNotice("Copied into Your Solution box below!");
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#C6D4C4] bg-[#DCE7DC] px-3 py-2 text-xs font-semibold text-[#183326] transition-colors hover:border-[#198754]/50 hover:bg-[#D0DFD0]"
              >
                <ArrowDownToLine className="h-3.5 w-3.5 text-[#198754]" />
                <span>Copy to Solution Box</span>
              </button>

              {solutionDraft.trim().length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setCodeByQuestion((prev) => ({
                      ...prev,
                      [questionId]: solutionDraft,
                    }));
                    flashNotice("Loaded code from Your Solution box!");
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#D6DFD2] bg-[#F2F5F0] px-3 py-2 text-xs font-medium text-[#183326] transition-colors hover:border-[#198754]/45 hover:bg-[#E3ECE2]"
                >
                  <ArrowUpFromLine className="h-3.5 w-3.5 text-[#4F5E55]" />
                  <span>Load from Solution</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowStdin((prev) => !prev)}
                className="rounded-lg border border-[#D6DFD2] bg-[#F2F5F0] px-2.5 py-1.5 text-[11px] text-[#4F5E55] transition-colors hover:border-[#C5D1C1] hover:text-[#16211B]"
              >
                {showStdin ? "Hide input() values" : "Custom input()"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setCodeByQuestion((prev) => ({
                    ...prev,
                    [questionId]: starterCode,
                  }));
                  setStdout("");
                  setRuntimeError(null);
                  setOutcomes(null);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-[#D6DFD2] bg-[#F2F5F0] px-2.5 py-1.5 text-[11px] text-[#4F5E55] transition-colors hover:border-[#C5D1C1] hover:text-[#16211B]"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          {copiedNotice && (
            <p className="text-xs font-semibold text-[#157347]">
              {copiedNotice}
            </p>
          )}

          {/* Code Editor — Soft Matte Sage-Slate Studio Surface */}
          <div className="rounded-xl border border-[#2B3B34] bg-[#1E2B25] p-3.5">
            <div className="mb-2 flex items-center justify-between font-mono text-[11px] text-[#9EB2A6]">
              <span>sandbox.py</span>
              <span>Shift + Enter to Run</span>
            </div>
            <textarea
              rows={6}
              value={currentCode}
              onChange={(e) => {
                const val = e.target.value;
                setCodeByQuestion((prev) => ({
                  ...prev,
                  [questionId]: val,
                }));
              }}
              onKeyDown={(e) => {
                if (e.shiftKey && e.key === "Enter") {
                  e.preventDefault();
                  handleRunPython();
                }
                if (e.key === "Tab") {
                  e.preventDefault();
                  const target = e.currentTarget;
                  const start = target.selectionStart;
                  const end = target.selectionEnd;
                  const updated =
                    currentCode.slice(0, start) +
                    "    " +
                    currentCode.slice(end);
                  setCodeByQuestion((prev) => ({
                    ...prev,
                    [questionId]: updated,
                  }));
                  requestAnimationFrame(() => {
                    target.selectionStart = start + 4;
                    target.selectionEnd = start + 4;
                  });
                }
              }}
              spellCheck={false}
              className="w-full resize-y bg-transparent font-mono text-xs leading-relaxed text-[#EAF1EC] focus:outline-none sm:text-sm"
            />
          </div>

          {showStdin && (
            <div className="rounded-xl border border-[#D6DFD2] bg-[#F2F5F0] p-3">
              <label className="mb-1.5 block text-[11px] font-medium text-[#183326]">
                Simulated <code className="font-semibold text-[#157347]">input()</code> lines
                (one value per line if your code calls <code>input()</code>):
              </label>
              <textarea
                rows={2}
                value={stdinText}
                onChange={(e) => setStdinText(e.target.value)}
                placeholder={"25\npython"}
                className="w-full resize-y rounded-lg border border-[#D6DFD2] bg-[#F8FAF7] p-2 font-mono text-xs text-[#16211B] focus:border-[#198754] focus:outline-none"
              />
            </div>
          )}

          {/* Console Output & Sample Test Cases */}
          {(stdout.length > 0 || runtimeError || outcomes) && (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {/* Live Console */}
              <div className="rounded-xl border border-[#2B3B34] bg-[#1E2B25] p-4">
                <div className="mb-2 flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-[#9EB2A6]">
                  <span>Console Output (stdout)</span>
                  <span
                    className={
                      runtimeError ? "text-[#F4A39B]" : "text-[#63C795]"
                    }
                  >
                    {runtimeError ? "Error" : "Exit 0"}
                  </span>
                </div>
                {stdout.length > 0 ? (
                  <pre className="max-h-40 overflow-auto whitespace-pre-wrap font-mono text-xs leading-relaxed text-[#EAF1EC]">
                    {stdout}
                  </pre>
                ) : !runtimeError ? (
                  <p className="font-mono text-xs italic text-[#9EB2A6]/80">
                    (No output printed — use print(...) to inspect values)
                  </p>
                ) : null}

                {runtimeError && (
                  <pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap rounded-lg border border-[#C75C52]/45 bg-[#33201E] p-2.5 font-mono text-xs text-[#F7D0CC]">
                    {runtimeError}
                  </pre>
                )}
              </div>

              {/* Sample Test Cases */}
              {outcomes && (
                <div className="rounded-xl border border-[#D6DFD2] bg-[#F2F5F0] p-4">
                  <div className="mb-2.5 flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-[#4F5E55]">
                    <span>Sample Test Checks</span>
                    <span
                      className={cn(
                        "font-bold",
                        passedCount === outcomes.length
                          ? "text-[#157347]"
                          : "text-[#8C5E14]"
                      )}
                    >
                      {passedCount}/{outcomes.length} Passed
                    </span>
                  </div>

                  <ul className="space-y-2">
                    {outcomes.map((tc) => (
                      <li
                        key={tc.id}
                        className={cn(
                          "rounded-lg border px-3 py-2 text-xs",
                          tc.passed
                            ? "border-[#198754]/30 bg-[#DCE7DC] text-[#16211B]"
                            : "border-[#C79A45]/40 bg-[#F7EEDB] text-[#6B4A0E]"
                        )}
                      >
                        <div className="flex items-start gap-2">
                          {tc.passed ? (
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#198754]" />
                          ) : (
                            <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9E6E19]" />
                          )}
                          <div className="min-w-0">
                            <div className="font-medium">{tc.label}</div>
                            {tc.detail && !tc.passed && (
                              <div className="mt-0.5 truncate font-mono text-[11px] text-[#4F5E55]">
                                {tc.detail}
                              </div>
                            )}
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
