/**
 * Prompt for the Repo Understanding Agent.
 *
 * @param {Object} repoMetadata - Output from scanRepo()
 * @returns {string} - Prompt string sent to the LLM
 */
export function repoUnderstandingPrompt(repoMetadata) {
  return `You are an expert software engineer analyzing a GitHub repository.

Given the repository metadata below, identify the project type and return a structured analysis.

Repository Metadata:
${JSON.stringify(repoMetadata, null, 2)}

Return ONLY a valid JSON object — no explanation, no markdown, no code fences:
{
  "projectType": "node | python | go | java | unknown",
  "language": "javascript | typescript | python | go | java | unknown",
  "framework": "react | vue | next | express | nestjs | fastapi | django | unknown",
  "packageManager": "npm | yarn | pnpm | pip | poetry | unknown",
  "likelyBuildCommand": "the single most likely build or test command for this project",
  "notes": ["any important observations about the project structure"]
}`;
}
