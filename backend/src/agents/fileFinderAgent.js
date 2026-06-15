import { getLLM } from "../utils/llm.js";
import { parseJson } from "../utils/validateJson.js";
import { fileFinderPrompt } from "../prompts/fileFinderPrompt.js";
import { searchFiles } from "../tools/searchFilesTool.js";
import { logger } from "../utils/logger.js";

/**
 * File Finder Agent
 *
 * Uses the error analysis and the repo file tree to identify the most relevant
 * files to read before planning a fix. Also runs search queries against the codebase.
 *
 * Input state fields : state.errorAnalysis, state.repoMetadata.fileTree
 * Output state fields: state.candidateFiles
 *
 * Model level: fast
 */
export async function fileFinderAgent(state) {
  logger.info("[fileFinderAgent] Starting...");

  // TODO: Replace mock with real LLM call
  // TODO: After LLM returns searchQueries, call searchFiles() for each query
  // TODO: Merge LLM candidateFiles with searchFiles results, deduplicate, rank by relevance
  // TODO: Limit final candidateFiles list to 10 entries

  const llm = getLLM({ level: "fast" });
  const prompt = fileFinderPrompt(
    state.errorAnalysis,
    state.repoMetadata?.fileTree,
  );

  // TODO: const response = await llm.invoke(prompt);
  // TODO: const output   = parseJson(response.content);
  // TODO: for (const query of output.searchQueries) {
  //         const hits = await searchFiles(state.workspacePath, query);
  //         // merge hits.map(h => h.file) into candidateFiles
  //       }

  // MOCK — return empty list until LLM is connected
  const output = {
    candidateFiles: [],
    searchQueries: [],
    reasoningSummary:
      "File finder not yet implemented. Connect the LLM to enable real file detection.",
  };

  logger.info("[fileFinderAgent] Done.", output);

  return {
    ...state,
    candidateFiles: output.candidateFiles,
    events: [
      ...(state.events || []),
      { step: "fileFinder", status: "done", output },
    ],
  };
}
