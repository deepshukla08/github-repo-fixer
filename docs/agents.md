# Agents

## Overview

Each agent is a LangGraph **node** — an async function that receives the full graph state, calls an LLM, parses a structured JSON response, and returns updated state.

### Common pattern

```js
export async function myAgent(state) {
  const llm = getLLM({ level: "fast" | "smart" });
  const prompt = myPrompt(state.someField);
  const resp = await llm.invoke(prompt);
  const output = parseJson(resp.content);
  // optionally: validateWithSchema(output, MyZodSchema)
  return {
    ...state,
    myField: output,
    events: [...state.events, { step: "myAgent", status: "done" }],
  };
}
```

---

## Agent Catalogue

### 1. Repo Understanding Agent

|             |                                        |
| ----------- | -------------------------------------- |
| File        | `src/agents/repoUnderstandingAgent.js` |
| Model level | fast                                   |
| Input       | `state.repoMetadata`                   |
| Output      | `state.repoMetadata.understanding`     |

Output schema:

```json
{
  "projectType": "",
  "language": "",
  "framework": "",
  "packageManager": "",
  "likelyBuildCommand": "",
  "notes": []
}
```

---

### 2. Setup Planner Agent

|             |                                                 |
| ----------- | ----------------------------------------------- |
| File        | `src/agents/setupPlannerAgent.js`               |
| Model level | fast                                            |
| Input       | `state.repoMetadata` (with packageJson summary) |
| Output      | `state.setupPlan`                               |

Output schema:

```json
{
  "installCommand": "",
  "verificationCommands": [],
  "selectedVerificationCommand": "",
  "reason": ""
}
```

The `selectedVerificationCommand` **must** be in the `ALLOWED_VERIFICATION_COMMANDS` list from `commandTools.js`.

---

### 3. Error Analyzer Agent

|             |                                    |
| ----------- | ---------------------------------- |
| File        | `src/agents/errorAnalyzerAgent.js` |
| Model level | smart                              |
| Input       | `state.verificationResult`         |
| Output      | `state.errorAnalysis`              |

Output schema:

```json
{
  "errorType": "",
  "summary": "",
  "likelyFiles": [],
  "searchTerms": [],
  "confidence": 0
}
```

---

### 4. File Finder Agent

|             |                                                      |
| ----------- | ---------------------------------------------------- |
| File        | `src/agents/fileFinderAgent.js`                      |
| Model level | fast                                                 |
| Input       | `state.errorAnalysis`, `state.repoMetadata.fileTree` |
| Output      | `state.candidateFiles`                               |

Output schema:

```json
{ "candidateFiles": [], "searchQueries": [], "reasoningSummary": "" }
```

Also calls `searchFiles()` for each `searchQueries` entry and merges results.

---

### 5. Fix Planner Agent

|             |                                          |
| ----------- | ---------------------------------------- |
| File        | `src/agents/fixPlannerAgent.js`          |
| Model level | smart                                    |
| Input       | `state.errorAnalysis`, `state.filesRead` |
| Output      | `state.fixPlan`                          |

Output schema:

```json
{
  "filesToModify": [],
  "strategy": "",
  "steps": [],
  "riskLevel": "low|medium|high",
  "constraints": []
}
```

---

### 6. Coder Agent

|             |                                              |
| ----------- | -------------------------------------------- |
| File        | `src/agents/coderAgent.js`                   |
| Model level | smart                                        |
| Input       | `state.fixPlan`, `state.filesRead`           |
| Output      | `state.coderOutput`, applies changes to disk |

Output schema:

```json
{
  "changes": [
    {
      "action": "edit_file|update_file|create_file",
      "path": "",
      "oldText": "",
      "newText": "",
      "content": ""
    }
  ],
  "notes": []
}
```

After receiving the LLM output, the agent applies each change using `fileTools`.

---

### 7. Reviewer Agent

|             |                                                                              |
| ----------- | ---------------------------------------------------------------------------- |
| File        | `src/agents/reviewerAgent.js`                                                |
| Model level | fast (≤3 changes) or smart (>3 changes)                                      |
| Input       | `state.errorAnalysis`, `state.fixPlan`, `state.coderOutput`, `state.gitDiff` |
| Output      | `state.reviewerOutput`                                                       |

Output schema:

```json
{ "approved": true, "issues": [], "requiredFixes": [] }
```

---

### 8. Debugger Agent

|             |                                                                                |
| ----------- | ------------------------------------------------------------------------------ |
| File        | `src/agents/debuggerAgent.js`                                                  |
| Model level | smart                                                                          |
| Input       | `state.verificationResult`, `state.filesRead`, `state.gitDiff`                 |
| Output      | `state.coderOutput` (same shape as Coder Agent), increments `state.retryCount` |

---

### 9. Final Response Agent

|             |                                         |
| ----------- | --------------------------------------- |
| File        | `src/agents/finalResponseAgent.js`      |
| Model level | fast                                    |
| Input       | full state                              |
| Output      | `state.finalResponse` (markdown string) |
