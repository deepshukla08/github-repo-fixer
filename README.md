# GitHub Repo Fixer Agent

An agentic AI system that automatically detects and fixes build errors in public GitHub repositories — built as a learning project for **LangGraph + LangChain** concepts.

---

## What It Does

1. You provide a GitHub repo URL and a task (e.g. "Fix the build error").
2. The agent clones the repo, detects the project type, and runs the build/tests.
3. If errors are found, the agent:
   - Analyzes the error output
   - Finds the relevant source files
   - Plans a minimal fix
   - Generates precise code changes
   - Reviews its own output
   - Applies the changes and verifies again
4. You get a diff and a plain-English summary.

---

## Tech Stack

| Layer           | Technology                   |
| --------------- | ---------------------------- |
| Frontend        | React 18 + Vite 5            |
| Backend         | Node.js + Express            |
| Agent framework | LangGraph + LangChain        |
| LLM providers   | OpenAI (default) + Anthropic |
| Validation      | Zod                          |
| Git operations  | simple-git                   |
| Config          | dotenv                       |
| Language        | JavaScript (ES modules)      |

---

## Folder Structure

```
GitHub Repo Fixer/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── RepoForm.jsx          # URL + branch + task input form
│   │   │   ├── ProgressTimeline.jsx  # Step-by-step event timeline
│   │   │   ├── FinalSummary.jsx      # Success/failure summary card
│   │   │   └── DiffViewer.jsx        # Syntax-coloured git diff
│   │   ├── api/
│   │   │   └── fixerApi.js           # fetch() wrapper for the backend API
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── src/
│   │   ├── agents/                   # LangGraph node functions
│   │   │   ├── repoUnderstandingAgent.js
│   │   │   ├── setupPlannerAgent.js
│   │   │   ├── errorAnalyzerAgent.js
│   │   │   ├── fileFinderAgent.js
│   │   │   ├── fixPlannerAgent.js
│   │   │   ├── coderAgent.js
│   │   │   ├── reviewerAgent.js
│   │   │   ├── debuggerAgent.js
│   │   │   └── finalResponseAgent.js
│   │   ├── graph/
│   │   │   ├── repoFixGraph.js       # Main orchestration (mock → real StateGraph)
│   │   │   └── state.js              # State shape + createInitialState()
│   │   ├── tools/                    # Pure async helper functions
│   │   │   ├── gitTools.js
│   │   │   ├── repoScannerTool.js
│   │   │   ├── commandTools.js
│   │   │   ├── fileTools.js
│   │   │   └── searchFilesTool.js
│   │   ├── prompts/                  # LLM prompt templates (one per agent)
│   │   ├── memory/
│   │   │   ├── repoMemory.js         # Long-term per-repo memory
│   │   │   └── runHistory.js         # Run history log
│   │   ├── routes/
│   │   │   └── fixerRoutes.js        # POST /api/fixer/run
│   │   ├── utils/
│   │   │   ├── llm.js                # getLLM() — model routing
│   │   │   ├── logger.js             # Structured console logger
│   │   │   ├── validateJson.js       # parseJson() + validateWithSchema()
│   │   │   ├── safePath.js           # Path traversal / blocklist guard
│   │   │   └── workspace.js          # Per-run workspace directory management
│   │   └── server.js
│   ├── data/
│   │   ├── repo-memory.json
│   │   └── run-history.json
│   ├── workspaces/                   # Cloned repos go here (one dir per run)
│   ├── package.json
│   └── .env.example
│
├── docs/
│   ├── flow.md      # Graph flow diagram + routing table
│   ├── agents.md    # Agent catalogue + IO schemas
│   ├── tools.md     # Tool documentation
│   ├── state.md     # Full state schema + LangGraph channel reducers
│   └── safety.md    # Security rules
│
└── README.md
```

---

## Quick Start

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
# Fill in OPENAI_API_KEY (or ANTHROPIC_API_KEY + set DEFAULT_PROVIDER=anthropic)
npm run dev
# → http://localhost:3001
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
# → http://localhost:5173
```

Open **http://localhost:5173**, paste a public GitHub repo URL, and click **Run Fixer Agent**.

---

## LangGraph Concepts Practiced

| Concept             | Where                                                          |
| ------------------- | -------------------------------------------------------------- |
| Graph orchestration | `src/graph/repoFixGraph.js`                                    |
| State management    | `src/graph/state.js`                                           |
| Tool calls          | `src/tools/`                                                   |
| Conditional routing | `verificationRouter`, `reviewerRouter`, `retryRouter` in graph |
| Retry loops         | reviewer→coder loop, debugger→verify loop                      |
| Reviewer loop       | `reviewerAgent` → conditional edge back to `coderAgent`        |
| Checkpointing       | `MemorySaver` (TODO)                                           |
| Long-term memory    | `src/memory/repoMemory.js`                                     |
| Structured output   | `parseJson()` + Zod schemas in each agent                      |
| Error handling      | `state.errors`, retry counts, fallback final response          |
| File tools          | `src/tools/fileTools.js`                                       |
| Git tools           | `src/tools/gitTools.js`                                        |
| Command tools       | `src/tools/commandTools.js`                                    |
| Streaming           | TODO — replace `/run` with SSE endpoint                        |
| Runtime context     | `state.workspacePath`, `state.runId`                           |

---

## API Reference

### `POST /api/fixer/run`

**Request body:**

```json
{
  "repoUrl": "https://github.com/user/repo",
  "branch": "main",
  "userRequest": "Fix the build error"
}
```

**Response:**

```json
{
  "success": true,
  "finalResponse": "## ✅ Fix Applied Successfully\n...",
  "events": [{ "step": "cloneRepo", "status": "done", "timestamp": "..." }],
  "gitDiff": "diff --git a/...",
  "state": {}
}
```

---

## Current Status

**Phase 1 — Scaffold complete.**  
The full folder structure, all agent stubs, all tool stubs, prompts, utilities, and the mock graph are in place. The frontend and backend are wired together. Every real LLM call is stubbed with a `TODO` comment.

### ✅ Done

- Complete folder structure
- Express server with Zod input validation
- Mock graph simulating all 17 steps with realistic events
- All 9 agent stubs with prompt templates and TODO markers
- All 5 tool implementations (gitTools, repoScannerTool, commandTools, fileTools, searchFilesTool)
- LLM routing utility (`getLLM`) supporting OpenAI + Anthropic
- Safe path validation (path traversal, sensitive file, restricted dir blocklists)
- File backup before every edit/overwrite
- Command allowlist (LLM cannot inject arbitrary commands)
- Per-run workspace isolation
- Long-term repo memory + run history (JSON file storage)
- React frontend: form, progress timeline, summary card, diff viewer

### Next Steps

- [ ] Replace mock graph steps with real LangGraph `StateGraph` + `Annotation.Root()`
- [ ] Wire LLM calls into each agent (uncomment the TODO lines)
- [ ] Add LangGraph `MemorySaver` checkpointing
- [ ] Replace `POST /run` with an SSE streaming endpoint for real-time progress
- [ ] Add Zod schema validation for every agent's LLM output
- [ ] Expand support beyond Node.js (Python, Go)
- [ ] Add workspace cleanup after run completes

---

## Safety

See [docs/safety.md](docs/safety.md) for the full security rule set.  
Key points: command allowlist only, safe path validation, no push/commit/PR in v1, max retry caps.
