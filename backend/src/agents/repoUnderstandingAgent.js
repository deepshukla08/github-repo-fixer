import { getLLM } from "../utils/llm.js";
import { parseJson } from "../utils/validateJson.js";
import { repoUnderstandingPrompt } from "../prompts/repoUnderstandingPrompt.js";
import { logger } from "../utils/logger.js";

/**
 * Repo Understanding Agent
 *
 * Analyzes repository metadata and classifies the project type, language,
 * framework, package manager, and likely build command.
 *
 * Input state fields : state.repoMetadata (from scanRepo)
 * Output state fields: state.repoMetadata.understanding
 *
 * Model level: fast
 */
export async function repoUnderstandingAgent(state) {
  logger.info("[repoUnderstandingAgent] Starting...");

  // TODO: Add Zod schema validation for the LLM output
  // TODO: Add retry with exponential back-off on LLM call failure
  // TODO: Fall back to heuristic detection if LLM output is malformed

  const llm = getLLM({ level: "fast" });
  const prompt = repoUnderstandingPrompt(state.repoMetadata);

  // TODO: Replace mock with real LLM call:
  // const response = await llm.invoke(prompt);
  // const output   = parseJson(response.content);

  // MOCK — placeholder output until LLM is wired up
  const output = {
    projectType: "node",
    language: "javascript",
    framework: "unknown",
    packageManager: state.repoMetadata?.packageManager || "npm",
    likelyBuildCommand: "npm run build",
    notes: ["Placeholder: LLM not yet connected."],
  };

  logger.info("[repoUnderstandingAgent] Done.", output);

  return {
    ...state,
    repoMetadata: { ...state.repoMetadata, understanding: output },
    events: [
      ...(state.events || []),
      { step: "repoUnderstanding", status: "done", output },
    ],
  };
}
