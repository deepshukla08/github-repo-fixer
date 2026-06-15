/**
 * Prompt for the Reviewer Agent.
 *
 * @param {Object} errorAnalysis - Output from errorAnalyzerAgent
 * @param {Object} fixPlan       - Output from fixPlannerAgent
 * @param {Object} coderOutput   - Output from coderAgent
 * @param {string} gitDiff       - Current git diff (may be empty string)
 * @returns {string} - Prompt string sent to the LLM
 */
export function reviewerPrompt(errorAnalysis, fixPlan, coderOutput, gitDiff) {
  return `You are a senior code reviewer evaluating a proposed automated fix.

Original Error:
${JSON.stringify(errorAnalysis, null, 2)}

Fix Plan:
${JSON.stringify(fixPlan, null, 2)}

Proposed Changes:
${JSON.stringify(coderOutput, null, 2)}

Git Diff:
${gitDiff || "(not yet available)"}

Review the proposed changes and assess whether they:
1. Actually address the root cause of the error
2. Do not introduce new bugs, security issues, or regressions
3. Are minimal and targeted — not over-engineered
4. Follow safe coding practices

Return ONLY a valid JSON object — no explanation, no markdown, no code fences:
{
  "approved": true,
  "issues": ["list any problems you found (empty array if none)"],
  "requiredFixes": ["specific corrections the Coder Agent must make before approval (empty if approved)"]
}

If approved is false, requiredFixes must be non-empty and actionable.`;
}
