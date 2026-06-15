/**
 * Prompt for the Final Response Agent.
 *
 * @param {Object} state - Full agent graph state
 * @returns {string} - Prompt string sent to the LLM
 */
export function finalResponsePrompt(state) {
  const succeeded = state.verificationResult?.success === true;

  return `You are a helpful assistant summarizing the result of an automated code-fix session for a developer.

Session Details:
  Run ID              : ${state.runId}
  Repository          : ${state.repoUrl}
  Branch              : ${state.branch}
  User Request        : ${state.userRequest}
  Verification Command: ${state.setupPlan?.selectedVerificationCommand || "N/A"}
  Verification Passed : ${succeeded}
  Files Modified      : ${JSON.stringify(state.filesModified || [])}
  Fix Retry Attempts  : ${state.retryCount}

${state.gitDiff ? `Git Diff (first 2000 chars):\n${state.gitDiff.slice(0, 2000)}` : "No file changes were made."}

${!succeeded ? `\nRemaining Error:\n${state.verificationResult?.stderr?.slice(0, 800) || "Unknown"}` : ""}

Write a clear, honest, developer-friendly summary in markdown. Include:
- ✅ or ❌ status at the top
- What the error was (if any)
- What files were changed (if any)
- What verification command was run and whether it passed
- A one-line diff summary (e.g. "Created src/utils/helper.js")
- What the remaining problem is (if failed)

Be concise. Use markdown headers and bullet points.`;
}
