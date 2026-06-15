import { getLLM } from "../utils/llm.js";
import { parseJson } from "../utils/validateJson.js";
import { reviewerPrompt } from "../prompts/reviewerPrompt.js";
import { logger } from "../utils/logger.js";

/**
 * Reviewer Agent
 *
 * Reviews the proposed code changes against the original error and fix plan.
 * Returns an approval decision with any required fixes for the Coder Agent.
 *
 * Input state fields : state.errorAnalysis, state.fixPlan, state.coderOutput, state.gitDiff
 * Output state fields: state.reviewerOutput
 *
 * Model level: fast for simple diffs, smart for complex diffs (>3 changes)
 */
export async function reviewerAgent(state) {
  logger.info("[reviewerAgent] Starting...");

  // TODO: Replace mock with real LLM call
  // TODO: Add Zod schema validation for output shape
  // TODO: Detect if changes touch files outside state.fixPlan.filesToModify (flag as issue)
  // TODO: Detect new external package imports that were not in the original package.json

  const changeCount = state.coderOutput?.changes?.length || 0;
  const level = changeCount > 3 ? "smart" : "fast";

  const llm = getLLM({ level });
  const prompt = reviewerPrompt(
    state.errorAnalysis,
    state.fixPlan,
    state.coderOutput,
    state.gitDiff,
  );

  // TODO: const response = await llm.invoke(prompt);
  // TODO: const output   = parseJson(response.content);

  // MOCK — auto-approve for now
  const output = {
    approved: true,
    issues: [],
    requiredFixes: [],
  };

  logger.info("[reviewerAgent] Done.", output);

  return {
    ...state,
    reviewerOutput: output,
    events: [
      ...(state.events || []),
      {
        step: "reviewer",
        status: output.approved ? "approved" : "rejected",
        output,
      },
    ],
  };
}
