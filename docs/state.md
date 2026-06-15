# State Schema

The graph state is a **flat JavaScript object** shared by all nodes.
Each node receives the full state and returns a (possibly modified) copy.

## Full Schema

```json
{
  "runId": "uuid-v4",
  "repoUrl": "https://github.com/user/repo",
  "branch": "main",
  "userRequest": "Fix the build error",

  "workspacePath": "/abs/path/to/workspaces/<runId>/<repoName>",

  "repoMetadata": {
    "isNodeProject": true,
    "packageManager": "npm | yarn | pnpm",
    "indicators": { "package.json": true, "yarn.lock": false },
    "packageJson": {
      "name": "",
      "version": "",
      "description": "",
      "scripts": {},
      "dependencies": [],
      "devDependencies": []
    },
    "fileTree": [{ "name": "", "type": "dir|file", "children": [] }],
    "understanding": {
      "projectType": "",
      "language": "",
      "framework": "",
      "packageManager": "",
      "likelyBuildCommand": "",
      "notes": []
    }
  },

  "setupPlan": {
    "installCommand": "",
    "verificationCommands": [],
    "selectedVerificationCommand": "",
    "reason": ""
  },

  "installResult": {
    "success": true,
    "command": "",
    "stdout": "",
    "stderr": ""
  },
  "verificationResult": {
    "success": false,
    "command": "",
    "stdout": "",
    "stderr": ""
  },

  "errorAnalysis": {
    "errorType": "syntax_error | missing_module | type_error | ...",
    "summary": "",
    "likelyFiles": [],
    "searchTerms": [],
    "confidence": 0.0
  },

  "candidateFiles": ["relative/path.js"],
  "filesRead": { "relative/path.js": "file content string" },

  "fixPlan": {
    "filesToModify": [],
    "strategy": "",
    "steps": [],
    "riskLevel": "low | medium | high",
    "constraints": []
  },

  "coderOutput": {
    "changes": [
      {
        "action": "edit_file | update_file | create_file",
        "path": "relative/path.js",
        "oldText": "exact text (edit_file only)",
        "newText": "replacement (edit_file only)",
        "content": "full content (update_file / create_file only)"
      }
    ],
    "notes": []
  },

  "reviewerOutput": {
    "approved": true,
    "issues": [],
    "requiredFixes": []
  },

  "filesModified": ["relative/path.js"],
  "gitDiff": "unified diff string",
  "finalResponse": "markdown summary string",

  "retryCount": 0,
  "maxRetries": 3,
  "reviewAttempts": 0,
  "maxReviewAttempts": 2,

  "events": [{ "step": "cloneRepo", "status": "done", "timestamp": "ISO8601" }],
  "errors": [{ "step": "coder", "message": "editFile: oldText not found" }]
}
```

## LangGraph Channel Reducers

When implementing the real `StateGraph`, use these reducers in `Annotation.Root()`:

| Field            | Reducer                                | Reason                                |
| ---------------- | -------------------------------------- | ------------------------------------- |
| `events`         | `(a, b) => [...a, ...b]`               | Append-only event log                 |
| `errors`         | `(a, b) => [...a, ...b]`               | Append-only error log                 |
| `filesRead`      | `(a, b) => ({ ...a, ...b })`           | Merge map (new reads add to existing) |
| `filesModified`  | `(a, b) => [...new Set([...a, ...b])]` | Deduped union                         |
| `retryCount`     | `(a, b) => (b ?? a)`                   | Last write wins                       |
| `reviewAttempts` | `(a, b) => (b ?? a)`                   | Last write wins                       |
| all others       | `(a, b) => (b ?? a)`                   | Last write wins                       |
