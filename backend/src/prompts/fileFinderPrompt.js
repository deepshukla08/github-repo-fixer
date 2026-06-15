/**
 * Prompt for the File Finder Agent.
 *
 * @param {Object} errorAnalysis - Output from errorAnalyzerAgent
 * @param {Array}  fileTree      - Repo file tree from scanRepo()
 * @returns {string} - Prompt string sent to the LLM
 */
export function fileFinderPrompt(errorAnalysis, fileTree) {
  return `You are an expert at navigating JavaScript/Node.js codebases to locate the source of errors.

Given the error analysis and the repository file tree below, identify the most relevant files to read in order to understand and fix the error.

Error Analysis:
${JSON.stringify(errorAnalysis, null, 2)}

Repository File Tree:
${JSON.stringify(fileTree, null, 2)}

Return ONLY a valid JSON object — no explanation, no markdown, no code fences:
{
  "candidateFiles": ["relative file paths to read, ordered by relevance (max 10)"],
  "searchQueries": ["additional search strings to run against the codebase (max 5)"],
  "reasoningSummary": "brief explanation of why these files were selected"
}

Guidelines:
- Prioritize files directly referenced in the error message.
- Include import / entry-point files that load the failing module.
- Limit to 10 files maximum.`;
}
