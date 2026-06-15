import { getLLM } from "../utils/llm.js";
import { parseJson } from "../utils/validateJson.js";
import { errorAnalyzerPrompt } from "../prompts/errorAnalyzerPrompt.js";
import { logger } from "../utils/logger.js";

/**
 * Error Analyzer Agent
 *
 * Reads the failed build/test output and extracts structured error information:
 * the error type, a human-readable summary, likely files, and search terms.
 *
 * Input state fields : state.verificationResult
 * Output state fields: state.errorAnalysis
 *
 * Model level: smart (errors can be subtle and require deep reasoning)
 */
export async function errorAnalyzerAgent(state) {
  logger.info("[errorAnalyzerAgent] Starting...");

  // TODO: Replace mock with real LLM call
  // TODO: Add Zod schema validation for output shape
  // TODO: Handle case where error output is empty (no stderr, no stdout)
  // TODO: Detect known error patterns before calling LLM (e.g. "Cannot find module")

  const llm = getLLM({ level: "smart" });
  const prompt = errorAnalyzerPrompt(state.verificationResult);

  // TODO: const response = await llm.invoke(prompt);
  // TODO: const output   = parseJson(response.content);

  // MOCK — return empty placeholder until LLM is connected
  const output = {
    errorType: "unknown",
    summary:
      "Error analysis not yet implemented. Connect the LLM to enable real analysis.",
    likelyFiles: [],
    searchTerms: [],
    confidence: 0,
  };

  logger.info("[errorAnalyzerAgent] Done.", output);

  return {
    ...state,
    errorAnalysis: output,
    events: [
      ...(state.events || []),
      { step: "errorAnalyzer", status: "done", output },
    ],
  };
}
