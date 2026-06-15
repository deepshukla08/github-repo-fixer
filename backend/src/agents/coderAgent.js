import { getLLM } from "../utils/llm.js";
import { parseJson } from "../utils/validateJson.js";
import { coderPrompt } from "../prompts/coderPrompt.js";
import { editFile, updateFile, createFile } from "../tools/fileTools.js";
import { logger } from "../utils/logger.js";

const ALLOWED_ACTIONS = new Set(["edit_file", "update_file", "create_file"]);

/**
 * Coder Agent
 *
 * Generates precise file changes that implement the fix plan, then applies
 * them to the workspace using the file tools.
 *
 * Input state fields : state.fixPlan, state.filesRead, state.workspacePath
 * Output state fields: state.coderOutput, state.filesModified, state.reviewAttempts
 *
 * Model level: smart (code generation requires high quality)
 */
export async function coderAgent(state) {
  logger.info("[coderAgent] Starting...");

  // TODO: Replace mock with real LLM call
  // TODO: Validate each change.action is in ALLOWED_ACTIONS before applying
  // TODO: Validate change.path passes safePath() before applying
  // TODO: Apply changes using fileTools and collect modified paths
  // TODO: If a change fails to apply (e.g. oldText not found), add to state.errors

  const llm = getLLM({ level: "smart" });
  const prompt = coderPrompt(state.fixPlan, state.filesRead);

  // TODO: const response = await llm.invoke(prompt);
  // TODO: const output   = parseJson(response.content);

  // TODO (apply changes):
  // const modified = [];
  // for (const change of output.changes) {
  //   if (!ALLOWED_ACTIONS.has(change.action)) continue;
  //   if (change.action === "edit_file")   await editFile(state.workspacePath, change.path, change.oldText, change.newText);
  //   if (change.action === "update_file") await updateFile(state.workspacePath, change.path, change.content);
  //   if (change.action === "create_file") await createFile(state.workspacePath, change.path, change.content);
  //   modified.push(change.path);
  // }

  // MOCK — return empty output until LLM is connected
  const output = {
    changes: [],
    notes: [
      "Coder agent not yet implemented. Connect the LLM to enable real code generation.",
    ],
  };

  logger.info("[coderAgent] Done.", output);

  return {
    ...state,
    coderOutput: output,
    filesModified: [...(state.filesModified || [])], // TODO: spread modified here
    reviewAttempts: (state.reviewAttempts || 0) + 1,
    events: [
      ...(state.events || []),
      { step: "coder", status: "done", output },
    ],
  };
}
