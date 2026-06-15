/**
 * Prompt for the Fix Planner Agent.
 *
 * @param {Object} errorAnalysis - Output from errorAnalyzerAgent
 * @param {Object} filesRead     - Map of { relativePath: fileContent }
 * @returns {string} - Prompt string sent to the LLM
 */
export function fixPlannerPrompt(errorAnalysis, filesRead) {
  const filesContext = Object.entries(filesRead || {})
    .map(
      ([p, content]) => `### ${p}\n\`\`\`\n${content.slice(0, 2000)}\n\`\`\``,
    )
    .join("\n\n");

  return `You are a senior software engineer planning a minimal, safe fix for a build or test error.

Error Analysis:
${JSON.stringify(errorAnalysis, null, 2)}

Relevant Source Files:
${filesContext || "(no files provided)"}

Plan the smallest change set that resolves the error. Avoid unnecessary refactoring or style changes.

Return ONLY a valid JSON object — no explanation, no markdown, no code fences:
{
  "filesToModify": ["relative paths of files that need to change"],
  "strategy": "one-paragraph description of the fix approach",
  "steps": ["ordered list of concrete implementation steps"],
  "riskLevel": "low | medium | high",
  "constraints": ["things the Coder Agent must NOT do while implementing this fix"]
}

Risk guidelines:
  low    = changing 1–2 lines, creating a missing file, fixing a typo
  medium = modifying logic in an existing function
  high   = changing interfaces, removing exports, touching multiple files`;
}
