# Agent Flow

## Graph Diagram

```
START
  ↓
Create Workspace
  ↓
Clone Repo
  ↓
Repo Scanner
  ↓
Repo Understanding Agent
  ↓
Setup Planner Agent
  ↓
Install Dependencies
  ↓
Run Verification Command
  ↓
Verification passed?
    ├── Yes → Final Response Agent → END
    └── No
         ↓
       Error Analyzer Agent
         ↓
       File Finder Agent
         ↓
       Read Relevant Files
         ↓
       Fix Planner Agent
         ↓
       Coder Agent
         ↓
       Apply Changes + Get Git Diff (intermediate)
         ↓
       Reviewer Agent
         ↓
       Approved?
         ├── No  and  reviewAttempts < maxReviewAttempts → Coder Agent (loop)
         └── Yes
              ↓
            Run Verification Again
              ↓
            Passed?
              ├── Yes → Get Git Diff → Update Memory → Final Response Agent → END
              └── No  and  retryCount < maxRetries    → Debugger Agent → Apply Patch → Run Verification Again (loop)
              └── No  and  retryCount >= maxRetries   → Final Response Agent (with error) → END
```

## Conditional Routing

| Decision Point                | Condition                                          | Next Node                    |
| ----------------------------- | -------------------------------------------------- | ---------------------------- |
| After first `runVerification` | `verificationResult.success === true`              | `finalResponse`              |
| After first `runVerification` | `verificationResult.success === false`             | `errorAnalyzer`              |
| After `reviewer`              | `reviewerOutput.approved === true`                 | `runVerification` (2nd pass) |
| After `reviewer`              | `!approved && reviewAttempts < maxReviewAttempts`  | `coder` (retry loop)         |
| After `reviewer`              | `!approved && reviewAttempts >= maxReviewAttempts` | `finalResponse` (error)      |
| After 2nd `runVerification`   | `success === true`                                 | `getGitDiff`                 |
| After 2nd `runVerification`   | `!success && retryCount < maxRetries`              | `debugger` (loop)            |
| After 2nd `runVerification`   | `!success && retryCount >= maxRetries`             | `finalResponse` (error)      |

## LangGraph Implementation Notes

- Use `StateGraph` + `Annotation.Root()` from `@langchain/langgraph`
- `events` and `errors` arrays use **append** reducers
- `filesRead` uses a **merge** reducer (spreads new entries)
- All other fields use **last-write-wins**
- Retry loops are implemented as conditional backward edges
- Checkpointing: `MemorySaver` (in-memory) or `SqliteSaver` (persistent)
- Streaming: use `.stream()` on the compiled graph to emit state deltas as SSE
