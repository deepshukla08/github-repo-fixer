import { getLLM } from "../utils/llm.js";
import { finalResponsePrompt } from "../prompts/finalResponsePrompt.js";
import { logger } from "../utils/logger.js";

/**
 * Final Response Agent
 *
 * Synthesizes the full run state into a user-friendly markdown summary that
 * is displayed in the frontend. Reports success/failure, changed files,
 * the verification command used, a diff summary, and any remaining errors.
 *
 * Input state fields : entire state
 * Output state fields: state.finalResponse
 *
 * Model level: fast
 */
export async function finalResponseAgent(state) {
  logger.info("[finalResponseAgent] Starting...");

  // TODO: Replace mock with real LLM call for natural-language summary
  // TODO: Parse gitDiff to count lines added / removed for the summary
  // TODO: Format changed file list as a markdown table with action (created/modified)

  const llm = getLLM({ level: "fast" });
  const prompt = finalResponsePrompt(state);

  // TODO: const response = await llm.invoke(prompt);
  // TODO: return { ...state, finalResponse: response.content, ... }

  // MOCK — build a basic summary without the LLM
  const succeeded = state.verificationResult?.success === true;
  const filesChanged = state.filesModified?.length || 0;
  const verifyCmd = state.setupPlan?.selectedVerificationCommand || "N/A";

  const summary = succeeded
    ? [
        "## ✅ Fix Applied Successfully",
        "",
        `**Verification:** \`${verifyCmd}\` passed`,
        `**Files changed:** ${filesChanged}`,
        ...(state.filesModified?.map((f) => `- \`${f}\``) || []),
        "",
        state.gitDiff
          ? "See the **Git Diff** section below."
          : "No diff available.",
        "",
        "_Note: This is a mock summary. Connect the Final Response Agent to the LLM for a natural-language description._",
      ].join("\n")
    : [
        "## ❌ Fix Failed",
        "",
        `**Verification:** \`${verifyCmd}\` did not pass after ${state.retryCount} attempt(s)`,
        "",
        "**Last error:**",
        "```",
        (state.verificationResult?.stderr || "Unknown error").slice(0, 600),
        "```",
        "",
        "_Note: This is a mock summary. Connect the Final Response Agent to the LLM for a natural-language description._",
      ].join("\n");

  logger.info("[finalResponseAgent] Done.");

  return {
    ...state,
    finalResponse: summary,
    events: [
      ...(state.events || []),
      { step: "finalResponse", status: "done" },
    ],
  };
}
