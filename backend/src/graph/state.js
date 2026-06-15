/**
 * Graph State — shape definition and initial state factory.
 *
 * All nodes in the LangGraph receive and return this shape.
 * Fields are updated immutably: nodes spread state and override changed keys.
 *
 * LangGraph channel notes (for when the real StateGraph is wired up):
 *
 *   events    → append-only:  (prev, next) => [...prev, ...next]
 *   errors    → append-only:  (prev, next) => [...prev, ...next]
 *   filesRead → merge object: (prev, next) => ({ ...prev, ...next })
 *   all other → last-write:   (prev, next) => next ?? prev
 *
 * TODO: Replace this module's export with Annotation.Root() when implementing
 *       the real LangGraph StateGraph:
 *
 *   import { Annotation } from "@langchain/langgraph";
 *
 *   export const GraphState = Annotation.Root({
 *     runId:            Annotation({ reducer: (a, b) => b ?? a, default: () => "" }),
 *     events:           Annotation({ reducer: (a, b) => [...a, ...b], default: () => [] }),
 *     errors:           Annotation({ reducer: (a, b) => [...a, ...b], default: () => [] }),
 *     filesRead:        Annotation({ reducer: (a, b) => ({ ...a, ...b }), default: () => ({}) }),
 *     filesModified:    Annotation({ reducer: (a, b) => [...new Set([...a, ...b])], default: () => [] }),
 *     retryCount:       Annotation({ reducer: (a, b) => b ?? a, default: () => 0 }),
 *     reviewAttempts:   Annotation({ reducer: (a, b) => b ?? a, default: () => 0 }),
 *     // … add remaining fields
 *   });
 */

/**
 * Create a fresh initial state object.
 *
 * @param {Partial<Object>} overrides - Fields to override before the run starts
 * @returns {Object} - Initial state
 */
export function createInitialState(overrides = {}) {
  return {
    // ── Run identity ────────────────────────────────────────────────────────
    runId: "",
    repoUrl: "",
    branch: "main",
    userRequest: "",

    // ── Workspace ───────────────────────────────────────────────────────────
    workspacePath: "",

    // ── Repo scan + understanding ───────────────────────────────────────────
    repoMetadata: null, // set by scanRepo + repoUnderstandingAgent

    // ── Setup ───────────────────────────────────────────────────────────────
    setupPlan: null, // { installCommand, verificationCommands, selectedVerificationCommand, reason }
    installResult: null, // { success, command, stdout, stderr }

    // ── Verification ────────────────────────────────────────────────────────
    verificationResult: null, // { success, command, stdout, stderr }

    // ── Error analysis + file discovery ────────────────────────────────────
    errorAnalysis: null, // { errorType, summary, likelyFiles, searchTerms, confidence }
    candidateFiles: [], // relative file paths identified by fileFinderAgent
    filesRead: {}, // { "relative/path": "file content" }

    // ── Fix lifecycle ───────────────────────────────────────────────────────
    fixPlan: null, // { filesToModify, strategy, steps, riskLevel, constraints }
    coderOutput: null, // { changes: [...], notes: [] }
    reviewerOutput: null, // { approved, issues, requiredFixes }
    filesModified: [], // relative paths of files actually changed on disk

    // ── Result artifacts ────────────────────────────────────────────────────
    gitDiff: "",
    finalResponse: "",
    previewUrl: "",

    // ── Loop counters ───────────────────────────────────────────────────────
    retryCount: 0,
    maxRetries: 3,
    reviewAttempts: 0,
    maxReviewAttempts: 2,

    // ── Observability ───────────────────────────────────────────────────────
    events: [], // { step, status, timestamp, ...details }
    errors: [], // { step, message }

    // ── Caller overrides ────────────────────────────────────────────────────
    ...overrides,
  };
}
