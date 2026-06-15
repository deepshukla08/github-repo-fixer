import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import { logger } from "../utils/logger.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MEMORY_FILE = path.resolve(__dirname, "../../../data/repo-memory.json");

/**
 * Load the full repo memory store from disk.
 *
 * @returns {Promise<Record<string, Array>>} - Map of repoUrl → array of memory entries
 */
export async function loadRepoMemory() {
  // TODO: Add vector embeddings for semantic similarity search
  // TODO: Add pagination / eviction: keep only the last N entries per repo
  try {
    const raw = await fs.readFile(MEMORY_FILE, "utf-8");
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

/**
 * Save a memory entry for a repo after a successful run.
 *
 * @param {string} repoUrl - The cloned repo URL (used as the key)
 * @param {Object} entry   - Arbitrary fix summary data to persist
 */
export async function saveRepoMemory(repoUrl, entry) {
  // TODO: Implement memory eviction — keep only last 10 entries per repo
  // TODO: Store embeddings alongside entries for future semantic retrieval
  const memory = await loadRepoMemory();

  if (!memory[repoUrl]) memory[repoUrl] = [];
  memory[repoUrl].push({ ...entry, savedAt: new Date().toISOString() });

  await fs.mkdir(path.dirname(MEMORY_FILE), { recursive: true });
  await fs.writeFile(MEMORY_FILE, JSON.stringify(memory, null, 2), "utf-8");
  logger.info(`Repo memory saved for: ${repoUrl}`);
}

/**
 * Retrieve past memory entries for a specific repo.
 *
 * @param {string} repoUrl
 * @returns {Promise<Array>} - Array of memory entries (empty if none)
 */
export async function getRepoMemory(repoUrl) {
  const memory = await loadRepoMemory();
  return memory[repoUrl] || [];
}
