import { getLLM } from "../utils/llm.js";
import { parseJson } from "../utils/validateJson.js";
import { setupPlannerPrompt } from "../prompts/setupPlannerPrompt.js";
import { ALLOWED_VERIFICATION_COMMANDS } from "../tools/commandTools.js";
import { logger } from "../utils/logger.js";

/**
 * Setup Planner Agent
 *
 * Determines the correct install command and the best verification command
 * (build or test) to run for this project.
 *
 * Input state fields : state.repoMetadata (including packageJson summary)
 * Output state fields: state.setupPlan
 *
 * Model level: fast
 */
export async function setupPlannerAgent(state) {
  logger.info("[setupPlannerAgent] Starting...");

  // TODO: Replace mock with real LLM call
  // TODO: Validate selectedVerificationCommand is in ALLOWED_VERIFICATION_COMMANDS
  // TODO: If LLM suggests a disallowed command, fall back to heuristic selection

  const llm = getLLM({ level: "fast" });
  const prompt = setupPlannerPrompt(state.repoMetadata);

  // TODO: const response = await llm.invoke(prompt);
  // TODO: const output   = parseJson(response.content);

  // MOCK — derive setup plan from package.json scripts heuristically
  const scripts = state.repoMetadata?.packageJson?.scripts || {};
  const hasBuild = !!scripts.build;
  const hasTest = !!scripts.test || !!scripts["run test"];
  const pm = state.repoMetadata?.packageManager || "npm";

  const output = {
    installCommand: `${pm} install`,
    verificationCommands: [
      ...(hasBuild ? [`${pm} run build`] : []),
      ...(hasTest ? [`${pm} test`] : []),
    ],
    selectedVerificationCommand: hasBuild
      ? `${pm} run build`
      : hasTest
        ? `${pm} test`
        : "npm run build",
    reason:
      "Derived from package.json scripts. (Placeholder: LLM not yet connected.)",
  };

  logger.info("[setupPlannerAgent] Done.", output);

  return {
    ...state,
    setupPlan: output,
    events: [
      ...(state.events || []),
      { step: "setupPlanner", status: "done", output },
    ],
  };
}
