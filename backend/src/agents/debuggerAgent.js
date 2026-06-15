import { getLLM } from "../utils/llm.js";
import { parseJson } from "../utils/validateJson.js";
import { debuggerPrompt } from "../prompts/debuggerPrompt.js";
import { editFile, updateFile, createFile } from "../tools/fileTools.js";
import { logger } from "../utils/logger.js";

const ALLOWED_ACTIONS = new Set(["edit_file", "update_file", "create_file"]);

/**
 * Debugger Agent
 *
 * Called when verification still fails after a fix attempt. Analyzes the
 * remaining error in the context of the applied diff and produces an
 * incremental corrective patch.
 *
 * Input state fields : state.verificationResult, state.filesRead, state.gitDiff
 * Output state fields: state.coderOutput (reused), state.retryCount
 *
 * Model level: smart (requires deep reasoning about applied vs remaining errors)
 */
export async function debuggerAgent(state) {
  logger.info("[debuggerAgent] Starting...");

  // TODO: Replace mock with real LLM call
  // TODO: Compare current error with previous error to detect regression vs new error
  // TODO: Re-read modified files after previous fix to get current content
  // TODO: Apply corrective changes using fileTools (same logic as coderAgent)

  const llm = getLLM({ level: "smart" });
  const prompt = debuggerPrompt(
    state.verificationResult,
    state.filesRead,
    state.gitDiff,
  );

  // TODO: const response = await llm.invoke(prompt);
  // TODO: const output   = parseJson(response.content);

  // TODO (apply changes):
  // for (const change of output.changes) {
  //   if (!ALLOWED_ACTIONS.has(change.action)) continue;
  //   if (change.action === "edit_file")   await editFile(state.workspacePath, change.path, change.oldText, change.newText);
  //   if (change.action === "update_file") await updateFile(state.workspacePath, change.path, change.content);
  //   if (change.action === "create_file") await createFile(state.workspacePath, change.path, change.content);
  // }

  // MOCK — return empty corrective output
  const output = {
    changes: [],
    notes: [
      "Debugger agent not yet implemented. Connect the LLM to enable real debugging.",
    ],
  };

  logger.info("[debuggerAgent] Done.", output);

  return {
    ...state,
    coderOutput: output,
    retryCount: (state.retryCount || 0) + 1,
    events: [
      ...(state.events || []),
      { step: "debugger", status: "done", output },
    ],
  };
}
