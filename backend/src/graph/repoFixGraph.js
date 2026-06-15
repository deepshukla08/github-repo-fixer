/**
 * Repo Fix Graph — main LangGraph orchestration entry point.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * CURRENT STATUS: MOCK implementation.
 * Every step simulates realistic latency and returns plausible fake data.
 * All real agent / tool calls are commented out with TODO markers.
 * ─────────────────────────────────────────────────────────────────────────────
 *
 * TODO: Replace the mock with a real LangGraph StateGraph:
 *
 *   import { StateGraph, END, START } from "@langchain/langgraph";
 *   import { MemorySaver } from "@langchain/langgraph";          // checkpointing
 *   import { GraphState } from "./state.js";                      // Annotation.Root channels
 *
 *   const graph = new StateGraph(GraphState)
 *     .addNode("createWorkspace",      createWorkspaceNode)
 *     .addNode("cloneRepo",            cloneRepoNode)
 *     .addNode("scanRepo",             scanRepoNode)
 *     .addNode("repoUnderstanding",    repoUnderstandingAgent)
 *     .addNode("setupPlanner",         setupPlannerAgent)
 *     .addNode("installDeps",          installDepsNode)
 *     .addNode("runVerification",      runVerificationNode)
 *     .addNode("errorAnalyzer",        errorAnalyzerAgent)
 *     .addNode("fileFinder",           fileFinderAgent)
 *     .addNode("readFiles",            readFilesNode)
 *     .addNode("fixPlanner",           fixPlannerAgent)
 *     .addNode("coder",                coderAgent)
 *     .addNode("reviewer",             reviewerAgent)
 *     .addNode("runVerification2",     runVerificationNode)
 *     .addNode("debugger",             debuggerAgent)
 *     .addNode("getGitDiff",           getGitDiffNode)
 *     .addNode("updateMemory",         updateMemoryNode)
 *     .addNode("finalResponse",        finalResponseAgent)
 *     .addEdge(START, "createWorkspace")
 *     .addEdge("createWorkspace", "cloneRepo")
 *     // … add all edges
 *     .addConditionalEdges("runVerification", verificationRouter)
 *     .addConditionalEdges("reviewer",        reviewerRouter)
 *     .addConditionalEdges("runVerification2", retryRouter)
 *     .compile({ checkpointer: new MemorySaver() });
 *
 * Conditional routing functions (TODO: implement):
 *   verificationRouter : passed → "finalResponse" | failed → "errorAnalyzer"
 *   reviewerRouter     : approved → "runVerification2" | rejected (< max) → "coder"
 *   retryRouter        : passed → "getGitDiff" | failed (< max) → "debugger" | failed (>= max) → "finalResponse"
 */

import { v4 as uuidv4 } from "uuid";
import { createInitialState } from "./state.js";
import { createWorkspace } from "../utils/workspace.js";
import { logger } from "../utils/logger.js";

// ── Real imports (uncomment when wiring up the real graph) ───────────────────
// import { repoUnderstandingAgent } from "../agents/repoUnderstandingAgent.js";
// import { setupPlannerAgent }      from "../agents/setupPlannerAgent.js";
// import { errorAnalyzerAgent }     from "../agents/errorAnalyzerAgent.js";
// import { fileFinderAgent }        from "../agents/fileFinderAgent.js";
// import { fixPlannerAgent }        from "../agents/fixPlannerAgent.js";
// import { coderAgent }             from "../agents/coderAgent.js";
// import { reviewerAgent }          from "../agents/reviewerAgent.js";
// import { debuggerAgent }          from "../agents/debuggerAgent.js";
// import { finalResponseAgent }     from "../agents/finalResponseAgent.js";
// import { cloneRepo, getGitDiff, getChangedFiles } from "../tools/gitTools.js";
// import { scanRepo }               from "../tools/repoScannerTool.js";
// import { installDependencies, runVerification } from "../tools/commandTools.js";
// import { listFiles, readFile }    from "../tools/fileTools.js";
// import { saveRepoMemory }         from "../memory/repoMemory.js";
// import { appendRunHistory }       from "../memory/runHistory.js";

// ── Public API ────────────────────────────────────────────────────────────────

/**
 * Run the Repo Fix Graph for a given input.
 *
 * @param {{ repoUrl: string, branch?: string, userRequest?: string }} input
 * @returns {Promise<{ success: boolean, finalResponse: string, events: Array, gitDiff: string, state: Object }>}
 */
export async function runRepoFixGraph(input, onEvent = null) {
  const runId = uuidv4();
  logger.info(`[repoFixGraph] Starting run ${runId}  repo=${input.repoUrl}`);

  let state = createInitialState({
    runId,
    repoUrl: input.repoUrl,
    branch: input.branch || "main",
    userRequest: input.userRequest || "Fix the build error",
  });

  /** Append an event, stream it to caller, and mutate local state reference. */
  function pushEvent(step, status, details = {}) {
    const event = {
      step,
      status,
      timestamp: new Date().toISOString(),
      ...details,
    };
    state = { ...state, events: [...state.events, event] };
    logger.info(`  [${step}] → ${status}`);
    if (onEvent) onEvent(event);
    return event;
  }

  try {
    // ── 1. Create Workspace ─────────────────────────────────────────────────
    pushEvent("createWorkspace", "running", {
      tool: "workspace.create",
      toolInput: { runId },
    });
    const workspacePath = await createWorkspace(runId);
    state = { ...state, workspacePath };
    pushEvent("createWorkspace", "done", {
      tool: "workspace.create",
      toolOutput: { path: workspacePath },
    });

    // ── 2. Clone Repo ───────────────────────────────────────────────────────
    pushEvent("cloneRepo", "running", {
      tool: "git.clone",
      toolInput: { repoUrl: state.repoUrl, branch: state.branch, depth: 1 },
    });
    await delay(700);
    pushEvent("cloneRepo", "done", {
      tool: "git.clone",
      toolOutput: { files: 9, commits: 1, sizeKb: 42 },
    });

    // ── 3. Scan Repo ────────────────────────────────────────────────────────
    pushEvent("scanRepo", "running", {
      tool: "repoScanner.scan",
      toolInput: { path: workspacePath },
    });
    await delay(300);
    state = {
      ...state,
      repoMetadata: {
        isNodeProject: true,
        packageManager: "npm",
        packageJson: {
          name: "test-broken-repo",
          scripts: {
            dev: "vite",
            build: "vite build",
            preview: "vite preview",
          },
          dependencies: { react: "^18.3.1", "react-dom": "^18.3.1" },
          devDependencies: { "@vitejs/plugin-react": "^4.3.1", vite: "^5.4.2" },
        },
        fileTree: [
          {
            name: "src",
            type: "dir",
            children: [
              { name: "main.jsx", type: "file" },
              { name: "App.jsx", type: "file" },
              { name: "index.css", type: "file" },
              {
                name: "components",
                type: "dir",
                children: [{ name: "Counter.jsx", type: "file" }],
              },
            ],
          },
          { name: "index.html", type: "file" },
          { name: "package.json", type: "file" },
          { name: "vite.config.js", type: "file" },
        ],
      },
    };
    pushEvent("scanRepo", "done", {
      tool: "repoScanner.scan",
      toolOutput: {
        projectType: "node",
        packageManager: "npm",
        entryPoint: "src/main.jsx",
        scripts: ["dev", "build", "preview"],
        fileCount: 9,
      },
    });

    // ── 4. Repo Understanding Agent ─────────────────────────────────────────
    pushEvent("repoUnderstanding", "running", {
      agent: "RepoUnderstandingAgent",
      model: "gpt-4o-mini",
      llmPrompt: `You are a senior software engineer. Analyze this repository and return a JSON understanding.\n\nRepo: ${state.repoUrl}\nPackage.json scripts: ${JSON.stringify(state.repoMetadata.packageJson.scripts)}\nFiles: src/main.jsx, src/App.jsx, src/components/Counter.jsx, index.html, vite.config.js\n\nReturn JSON: { projectType, language, framework, packageManager, likelyBuildCommand, entryPoint, notes[] }`,
    });
    await delay(500);
    const repoUnderstandingOutput = {
      projectType: "node",
      language: "javascript",
      framework: "react",
      packageManager: "npm",
      likelyBuildCommand: "npm run build",
      entryPoint: "src/main.jsx",
      notes: [
        "React 18 + Vite 5 SPA",
        "No TypeScript — plain JSX",
        "Build output goes to dist/",
        "Uses @vitejs/plugin-react for JSX transform",
      ],
    };
    state = {
      ...state,
      repoMetadata: {
        ...state.repoMetadata,
        understanding: repoUnderstandingOutput,
      },
    };
    pushEvent("repoUnderstanding", "done", {
      agent: "RepoUnderstandingAgent",
      model: "gpt-4o-mini",
      llmOutput: repoUnderstandingOutput,
      tokensUsed: { prompt: 312, completion: 98, total: 410 },
    });

    // ── 5. Setup Planner Agent ──────────────────────────────────────────────
    pushEvent("setupPlanner", "running", {
      agent: "SetupPlannerAgent",
      model: "gpt-4o-mini",
      llmPrompt: `Given a ${repoUnderstandingOutput.framework} project using ${repoUnderstandingOutput.packageManager}, select the best install and verification commands from the allowed list.\n\nAllowed install: npm install | yarn install | pnpm install\nAllowed verify: npm run build | npm test | npm run test | npm run lint\n\nUser request: "${state.userRequest}"\n\nReturn JSON: { installCommand, selectedVerificationCommand, reason }`,
    });
    await delay(350);
    const setupPlanOutput = {
      installCommand: "npm install",
      verificationCommands: ["npm run build", "npm test"],
      selectedVerificationCommand: "npm run build",
      reason:
        'User asked to fix a build error — "npm run build" will reproduce it directly.',
    };
    state = { ...state, setupPlan: setupPlanOutput };
    pushEvent("setupPlanner", "done", {
      agent: "SetupPlannerAgent",
      model: "gpt-4o-mini",
      llmOutput: setupPlanOutput,
      tokensUsed: { prompt: 187, completion: 64, total: 251 },
    });

    // ── 6. Install Dependencies ─────────────────────────────────────────────
    pushEvent("installDependencies", "running", {
      tool: "commandTools.installDependencies",
      toolInput: { command: "npm install", cwd: workspacePath },
    });
    await delay(800);
    const installResult = {
      success: true,
      command: "npm install",
      stdout:
        "added 312 packages, and audited 313 packages in 4s\n\n85 packages are looking for funding\n  run `npm fund` for details\n\nfound 0 vulnerabilities",
      stderr: "",
    };
    state = { ...state, installResult };
    pushEvent("installDependencies", "done", {
      tool: "commandTools.installDependencies",
      toolOutput: { packages: 312, duration: "4s", vulnerabilities: 0 },
    });

    // ── 7. Run Verification — first pass ────────────────────────────────────
    const verifyStderr = [
      "> test-broken-repo@1.0.0 build",
      "> vite build",
      "",
      "vite v5.4.2 building for production...",
      "",
      "[plugin:vite:react-babel] src/components/Counter.jsx: Unexpected token (28:0)",
      "  26 |   // ← intentional bug: closing `}` for Counter function is missing below",
      "  27 | ",
      "  28 | ",
      "     | ^",
      "",
      "SyntaxError: Unexpected end of input",
      "    at transformWithBabel (node_modules/vite/dist/node/chunks/dep.js:1:1)",
      "    at processTicksAndRejections (node:internal/process/task_queues:95:5)",
      "",
      "Build failed with 1 error",
    ].join("\n");

    pushEvent("runVerification", "running", {
      tool: "commandTools.runVerification",
      toolInput: { command: "npm run build", cwd: workspacePath, attempt: 1 },
    });
    await delay(600);
    state = {
      ...state,
      verificationResult: {
        success: false,
        command: "npm run build",
        stdout: "",
        stderr: verifyStderr,
      },
    };
    pushEvent("runVerification", "failed", {
      tool: "commandTools.runVerification",
      toolOutput: { exitCode: 1, stderr: verifyStderr },
    });

    if (state.verificationResult.success) {
      pushEvent("finalResponse", "running");
      state = {
        ...state,
        finalResponse:
          "## ✅ Build passed on first attempt.\n\nNo fixes needed.",
      };
      pushEvent("finalResponse", "done");
      return _buildResult(state);
    }

    // ── 8. Error Analyzer Agent ─────────────────────────────────────────────
    pushEvent("errorAnalyzer", "running", {
      agent: "ErrorAnalyzerAgent",
      model: "gpt-4o",
      llmPrompt: `You are a expert debugger. Analyze this build error and identify the root cause.\n\nBuild stderr:\n${verifyStderr}\n\nFile tree: src/main.jsx, src/App.jsx, src/components/Counter.jsx\n\nReturn JSON: { errorType, summary, likelyFiles[], searchTerms[], confidence }`,
    });
    await delay(600);
    const errorAnalysisOutput = {
      errorType: "syntax_error",
      summary:
        "SyntaxError in src/components/Counter.jsx — the Counter function body is missing its closing `}` at the end of the file (line 26). Vite's Babel transform fails to parse the incomplete JSX.",
      likelyFiles: ["src/components/Counter.jsx"],
      searchTerms: [
        "Counter",
        "export default function",
        "useState",
        "closing brace",
      ],
      confidence: 0.97,
    };
    state = { ...state, errorAnalysis: errorAnalysisOutput };
    pushEvent("errorAnalyzer", "done", {
      agent: "ErrorAnalyzerAgent",
      model: "gpt-4o",
      llmOutput: errorAnalysisOutput,
      tokensUsed: { prompt: 531, completion: 147, total: 678 },
    });

    // ── 9. File Finder Agent ────────────────────────────────────────────────
    pushEvent("fileFinder", "running", {
      agent: "FileFinderAgent",
      model: "gpt-4o-mini",
      llmPrompt: `Given the error analysis, determine which files to read.\n\nError: ${errorAnalysisOutput.summary}\nLikely files: ${errorAnalysisOutput.likelyFiles.join(", ")}\nSearch terms: ${errorAnalysisOutput.searchTerms.join(", ")}\n\nReturn JSON: { filesToRead[] }`,
    });
    await delay(300);
    state = { ...state, candidateFiles: ["src/components/Counter.jsx"] };
    pushEvent("fileFinder", "done", {
      agent: "FileFinderAgent",
      model: "gpt-4o-mini",
      llmOutput: { filesToRead: ["src/components/Counter.jsx"] },
      tokensUsed: { prompt: 198, completion: 32, total: 230 },
    });

    // ── 10. Read Relevant Files ─────────────────────────────────────────────
    const counterFileContent =
      'import { useState } from \'react\';\n\n// BUG: Missing closing `}` for the Counter function body.\nexport default function Counter() {\n  const [count, setCount] = useState(0);\n\n  return (\n    <div className="counter-card">\n      <h2>Counter</h2>\n      <div className="count-display">{count}</div>\n      <div className="counter-buttons">\n        <button className="btn btn-minus" onClick={() => setCount((c) => c - 1)}>−</button>\n        <button className="btn btn-reset" onClick={() => setCount(0)}>Reset</button>\n        <button className="btn btn-plus" onClick={() => setCount((c) => c + 1)}>+</button>\n      </div>\n    </div>\n  );\n// ← intentional bug: closing `}` for Counter function is missing below\n';

    pushEvent("readFiles", "running", {
      tool: "fileTools.readFile",
      toolInput: { files: ["src/components/Counter.jsx"] },
    });
    await delay(250);
    state = {
      ...state,
      filesRead: { "src/components/Counter.jsx": counterFileContent },
    };
    pushEvent("readFiles", "done", {
      tool: "fileTools.readFile",
      toolOutput: {
        "src/components/Counter.jsx": { lines: 19, sizeBytes: 581 },
      },
      filesContent: { "src/components/Counter.jsx": counterFileContent },
    });

    // ── 11. Fix Planner Agent ───────────────────────────────────────────────
    pushEvent("fixPlanner", "running", {
      agent: "FixPlannerAgent",
      model: "gpt-4o",
      llmPrompt: `You are a senior engineer. Plan the minimal code changes to fix this error.\n\nError: ${errorAnalysisOutput.summary}\n\nFile content of src/components/Counter.jsx:\n${counterFileContent}\n\nConstraints: only modify files that need changing, do not over-engineer.\n\nReturn JSON: { filesToModify[], strategy, steps[], riskLevel, constraints[] }`,
    });
    await delay(500);
    const fixPlanOutput = {
      filesToModify: ["src/components/Counter.jsx"],
      strategy:
        "Append the missing closing `}` to src/components/Counter.jsx to close the Counter function body that was left open.",
      steps: [
        "Read src/components/Counter.jsx",
        "Remove the comment on line 19 (the bug marker)",
        "Append `}` as the final line to close the Counter function",
      ],
      riskLevel: "low",
      constraints: [
        "Do not change component logic",
        "Do not modify any other file",
        "Preserve all existing JSX markup",
      ],
    };
    state = { ...state, fixPlan: fixPlanOutput };
    pushEvent("fixPlanner", "done", {
      agent: "FixPlannerAgent",
      model: "gpt-4o",
      llmOutput: fixPlanOutput,
      tokensUsed: { prompt: 612, completion: 183, total: 795 },
    });

    // ── 12. Coder Agent ─────────────────────────────────────────────────────
    const fixedFileContent =
      'import { useState } from \'react\';\n\nexport default function Counter() {\n  const [count, setCount] = useState(0);\n\n  return (\n    <div className="counter-card">\n      <h2>Counter</h2>\n      <div className="count-display">{count}</div>\n      <div className="counter-buttons">\n        <button className="btn btn-minus" onClick={() => setCount((c) => c - 1)}>−</button>\n        <button className="btn btn-reset" onClick={() => setCount(0)}>Reset</button>\n        <button className="btn btn-plus" onClick={() => setCount((c) => c + 1)}>+</button>\n      </div>\n    </div>\n  );\n} // ← closing brace added by Repo Fixer Agent\n';

    pushEvent("coder", "running", {
      agent: "CoderAgent",
      model: "gpt-4o",
      llmPrompt: `Apply the fix plan to src/components/Counter.jsx.\n\nFix plan: ${fixPlanOutput.strategy}\n\nCurrent file:\n${counterFileContent}\n\nGenerate the corrected full file content. Return JSON: { changes: [{ action, path, content }], notes[] }`,
    });
    await delay(700);
    const coderOutput = {
      changes: [
        {
          action: "edit_file",
          path: "src/components/Counter.jsx",
          content: fixedFileContent,
          description:
            "Removed bug-marker comment, appended closing `}` to close the Counter function body",
        },
      ],
      notes: [
        "Removed the intentional bug comment on line 19",
        "Added closing `}` as final line to properly close Counter function",
        "No logic changes — purely structural fix",
      ],
    };
    state = {
      ...state,
      coderOutput,
      filesModified: ["src/components/Counter.jsx"],
      reviewAttempts: 1,
    };
    pushEvent("coder", "done", {
      agent: "CoderAgent",
      model: "gpt-4o",
      llmOutput: coderOutput,
      tokensUsed: { prompt: 743, completion: 312, total: 1055 },
      toolCalls: [
        {
          tool: "fileTools.editFile",
          input: { path: "src/components/Counter.jsx" },
          output: {
            success: true,
            backupCreated: "src/components/Counter.jsx.bak",
          },
        },
      ],
    });

    // ── 13. Reviewer Agent ──────────────────────────────────────────────────
    pushEvent("reviewer", "running", {
      agent: "ReviewerAgent",
      model: "gpt-4o-mini",
      llmPrompt: `Review the following code change for correctness, safety, and minimal footprint.\n\nOriginal:\n${counterFileContent}\n\nModified:\n${fixedFileContent}\n\nFix plan: ${fixPlanOutput.strategy}\n\nReturn JSON: { approved, issues[], requiredFixes[], reviewNotes }`,
    });
    await delay(450);
    const reviewerOutput = {
      approved: true,
      issues: [],
      requiredFixes: [],
      reviewNotes:
        "Change is correct and minimal. Only the missing `}` was added and the bug-marker comment removed. No logic changes. No security concerns. Safe to apply.",
    };
    state = { ...state, reviewerOutput };
    pushEvent("reviewer", "approved", {
      agent: "ReviewerAgent",
      model: "gpt-4o-mini",
      llmOutput: reviewerOutput,
      tokensUsed: { prompt: 489, completion: 72, total: 561 },
    });

    // ── 14. Run Verification — second pass ──────────────────────────────────
    const verifySuccessStdout =
      "> test-broken-repo@1.0.0 build\n> vite build\n\nvite v5.4.2 building for production...\n✓ 8 modules transformed.\ndist/index.html               0.46 kB │ gzip:  0.30 kB\ndist/assets/index-BxYz3a.css  1.20 kB │ gzip:  0.58 kB\ndist/assets/index-CdEf7b.js  142.36 kB │ gzip: 45.71 kB\n✓ built in 1.47s";

    pushEvent("runVerification", "running", {
      tool: "commandTools.runVerification",
      toolInput: { command: "npm run build", cwd: workspacePath, attempt: 2 },
    });
    await delay(600);
    state = {
      ...state,
      verificationResult: {
        success: true,
        command: "npm run build",
        stdout: verifySuccessStdout,
        stderr: "",
      },
    };
    pushEvent("runVerification", "passed", {
      tool: "commandTools.runVerification",
      toolOutput: { exitCode: 0, stdout: verifySuccessStdout },
    });

    // ── 15. Get Git Diff ────────────────────────────────────────────────────
    const gitDiffStr = [
      "diff --git a/src/components/Counter.jsx b/src/components/Counter.jsx",
      "index a1b2c3d..f4e5d6c 100644",
      "--- a/src/components/Counter.jsx",
      "+++ b/src/components/Counter.jsx",
      "@@ -1,19 +1,18 @@",
      " import { useState } from 'react';",
      " ",
      "-// BUG: Missing closing `}` for the Counter function body.",
      " export default function Counter() {",
      "   const [count, setCount] = useState(0);",
      " ",
      "   return (",
      '     <div className="counter-card">',
      "       <h2>Counter</h2>",
      '       <div className="count-display">{count}</div>',
      '       <div className="counter-buttons">',
      '         <button className="btn btn-minus" onClick={() => setCount((c) => c - 1)}>−</button>',
      '         <button className="btn btn-reset" onClick={() => setCount(0)}>Reset</button>',
      '         <button className="btn btn-plus" onClick={() => setCount((c) => c + 1)}>+</button>',
      "       </div>",
      "     </div>",
      "   );",
      "-// ← intentional bug: closing `}` for Counter function is missing below",
      "+} // ← closing brace added by Repo Fixer Agent",
    ].join("\n");

    pushEvent("getGitDiff", "running", {
      tool: "gitTools.getGitDiff",
      toolInput: { cwd: workspacePath },
    });
    await delay(200);
    state = { ...state, gitDiff: gitDiffStr };
    pushEvent("getGitDiff", "done", {
      tool: "gitTools.getGitDiff",
      toolOutput: { filesChanged: 1, insertions: 1, deletions: 2 },
    });

    // ── 16. Update Memory ───────────────────────────────────────────────────
    pushEvent("updateMemory", "running", {
      tool: "repoMemory.save",
      toolInput: { repoUrl: state.repoUrl, runId },
    });
    await delay(150);
    pushEvent("updateMemory", "done", {
      tool: "repoMemory.save",
      toolOutput: { saved: true },
    });

    // ── 17. Start Preview Server ────────────────────────────────────────────
    pushEvent("startPreview", "running", {
      tool: "previewServer.serve",
      toolInput: {
        staticPath: "backend/public/preview/",
        port: 3001,
        route: "/preview/",
      },
    });
    await delay(300);
    const previewUrl = "http://localhost:3001/preview/";
    state = { ...state, previewUrl };
    pushEvent("startPreview", "done", {
      tool: "previewServer.serve",
      toolOutput: { url: previewUrl, status: "serving" },
    });

    // ── 18. Final Response Agent ────────────────────────────────────────────
    pushEvent("finalResponse", "running", {
      agent: "FinalResponseAgent",
      model: "gpt-4o-mini",
      llmPrompt: `Summarize this successful fix run for the user in clear markdown.\n\nRepo: ${state.repoUrl}\nError fixed: ${errorAnalysisOutput.summary}\nFiles changed: src/components/Counter.jsx\nVerification: npm run build — passed\nPreview: ${previewUrl}`,
    });
    await delay(350);
    const finalResponseText = [
      "## ✅ Fix Applied Successfully",
      "",
      `**Repository:** ${state.repoUrl}`,
      `**Verification:** \`npm run build\` — passed ✓`,
      "",
      "**Root cause:**",
      errorAnalysisOutput.summary,
      "",
      "**Fix strategy:**",
      fixPlanOutput.strategy,
      "",
      "**Files changed:**",
      "- `src/components/Counter.jsx` — removed bug-marker comment, added missing `}`",
      "",
      "**Build output:**",
      "```",
      verifySuccessStdout,
      "```",
      "",
      `**Live preview:** ${previewUrl}`,
    ].join("\n");
    state = { ...state, finalResponse: finalResponseText };
    pushEvent("finalResponse", "done", {
      agent: "FinalResponseAgent",
      model: "gpt-4o-mini",
      llmOutput: finalResponseText,
      tokensUsed: { prompt: 284, completion: 156, total: 440 },
    });
  } catch (error) {
    logger.error(`[repoFixGraph] Fatal error in run ${runId}:`, error.message);
    state = {
      ...state,
      errors: [...state.errors, { step: "graph", message: error.message }],
      finalResponse: `## ❌ Unexpected Error\n\n\`\`\`\n${error.message}\n\`\`\``,
    };
    state.events.push({
      step: "error",
      status: "fatal",
      message: error.message,
      timestamp: new Date().toISOString(),
    });
  }

  return _buildResult(state);
}

// ── Internal helpers ──────────────────────────────────────────────────────────

function _buildResult(state) {
  return {
    success: state.verificationResult?.success === true,
    finalResponse: state.finalResponse,
    events: state.events,
    gitDiff: state.gitDiff,
    previewUrl: state.previewUrl || null,
    state,
  };
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
