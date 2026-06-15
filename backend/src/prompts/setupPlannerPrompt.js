/**
 * Prompt for the Setup Planner Agent.
 *
 * @param {Object} repoMetadata - Repo metadata including package.json summary
 * @returns {string} - Prompt string sent to the LLM
 */
export function setupPlannerPrompt(repoMetadata) {
  return `You are a DevOps expert planning the setup and verification steps for a Node.js project.

Given the repository metadata below, determine the best install command and the most appropriate verification command to detect build or test failures.

Repository Metadata:
${JSON.stringify(repoMetadata, null, 2)}

IMPORTANT — only select commands from these allowed lists:

Install commands:
  npm install | yarn install | pnpm install

Verification commands:
  npm run build | npm test | npm run test | npm run lint |
  yarn build | yarn test | pnpm build | pnpm test

Return ONLY a valid JSON object — no explanation, no markdown, no code fences:
{
  "installCommand": "the exact install command to run",
  "verificationCommands": ["all plausible verification commands for this project"],
  "selectedVerificationCommand": "the single best command to detect errors",
  "reason": "one sentence explaining why this verification command was chosen"
}`;
}
