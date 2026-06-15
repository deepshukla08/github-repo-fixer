import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import { logger } from "../utils/logger.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const HISTORY_FILE = path.resolve(__dirname, "../../../data/run-history.json");
const MAX_ENTRIES = 100;

/**
 * Load the run history array from disk.
 *
 * @returns {Promise<Array>} - Array of run summary objects, newest first
 */
export async function loadRunHistory() {
  // TODO: Add pagination support for large history files
  // TODO: Integrate LangGraph checkpoint IDs for resumable runs
  try {
    const raw = await fs.readFile(HISTORY_FILE, "utf-8");
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

/**
 * Append a run summary to the history file (newest first, capped at MAX_ENTRIES).
 *
 * @param {{ runId: string, repoUrl: string, userRequest: string, success: boolean }} runSummary
 */
export async function appendRunHistory(runSummary) {
  // TODO: Store LangGraph checkpoint ID alongside the run summary
  const history = await loadRunHistory();

  history.unshift({ ...runSummary, timestamp: new Date().toISOString() });
  const trimmed = history.slice(0, MAX_ENTRIES);

  await fs.mkdir(path.dirname(HISTORY_FILE), { recursive: true });
  await fs.writeFile(HISTORY_FILE, JSON.stringify(trimmed, null, 2), "utf-8");
  logger.info(`Run history updated. runId=${runSummary.runId}`);
}

/**
 * Find a specific run by its runId.
 *
 * @param {string} runId
 * @returns {Promise<Object|null>}
 */
export async function getRunById(runId) {
  const history = await loadRunHistory();
  return history.find((r) => r.runId === runId) ?? null;
}
