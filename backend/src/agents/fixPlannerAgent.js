import { getLLM } from "../utils/llm.js";
import { parseJson } from "../utils/validateJson.js";
import { fixPlannerPrompt } from "../prompts/fixPlannerPrompt.js";
import { logger } from "../utils/logger.js";

/**
 * Fix Planner Agent
 *
 * Reads the error analysis and the contents of relevant files, then produces
 * a structured fix plan: which files to touch, the strategy, step-by-step
 * instructions, risk level, and constraints for the Coder Agent.
 *
 * Input state fields : state.errorAnalysis, state.filesRead
 * Output state fields: state.fixPlan
 *
 * Model level: smart (planning requires deep reasoning)
 */
export async function fixPlannerAgent(state) {
  logger.info("[fixPlannerAgent] Starting...");

  // TODO: Replace mock with real LLM call
  // TODO: Add Zod schema validation for output shape
  // TODO: Reject plans with riskLevel "high" if retryCount > 1 (avoid thrashing)
  // TODO: Add context management: truncate filesRead if total tokens exceed budget

  const llm = getLLM({ level: "smart" });
  const prompt = fixPlannerPrompt(state.errorAnalysis, state.filesRead);

  // TODO: const response = await llm.invoke(prompt);
  // TODO: const output   = parseJson(response.content);

  // MOCK — return empty placeholder
  const output = {
    filesToModify: [],
    strategy:
      "Fix planner not yet implemented. Connect the LLM to enable real planning.",
    steps: [],
    riskLevel: "low",
    constraints: [],
  };

  logger.info("[fixPlannerAgent] Done.", output);

  return {
    ...state,
    fixPlan: output,
    events: [
      ...(state.events || []),
      { step: "fixPlanner", status: "done", output },
    ],
  };
}
