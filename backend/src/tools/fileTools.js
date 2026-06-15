import fs from "fs/promises";
import path from "path";
import { safePath, isAllowedExtension } from "../utils/safePath.js";
import { logger } from "../utils/logger.js";

const IGNORE_DIRS = [
  "node_modules",
  ".git",
  "dist",
  "build",
  ".next",
  "coverage",
  ".cache",
  ".turbo",
];

// ── listFiles ─────────────────────────────────────────────────────────────────

/**
 * Recursively list all files inside the repo that pass the safety filters.
 *
 * @param {string} repoPath  - Absolute path to the cloned repo
 * @param {string} [subdir]  - Relative sub-directory to start from (internal use)
 * @param {number} [depth]   - Current recursion depth (internal use)
 * @param {number} [maxDepth]
 * @returns {Promise<string[]>} - Relative file paths
 */
export async function listFiles(
  repoPath,
  subdir = "",
  depth = 0,
  maxDepth = 6,
) {
  if (depth >= maxDepth) return [];

  const currentDir = path.join(repoPath, subdir);
  let entries;
  try {
    entries = await fs.readdir(currentDir, { withFileTypes: true });
  } catch {
    return [];
  }

  const results = [];
  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue;

    const relativePath = subdir ? `${subdir}/${entry.name}` : entry.name;

    if (entry.isDirectory()) {
      if (IGNORE_DIRS.includes(entry.name)) continue;
      const nested = await listFiles(
        repoPath,
        relativePath,
        depth + 1,
        maxDepth,
      );
      results.push(...nested);
    } else if (isAllowedExtension(entry.name)) {
      results.push(relativePath);
    }
  }

  return results;
}

// ── readFile ──────────────────────────────────────────────────────────────────

/**
 * Read a file from the repo safely.
 *
 * @param {string} repoPath     - Absolute path to the cloned repo
 * @param {string} relativePath - Relative path to the file
 * @returns {Promise<string>}   - File content as UTF-8 string
 */
export async function readFile(repoPath, relativePath) {
  const fullPath = safePath(repoPath, relativePath);
  if (!isAllowedExtension(fullPath)) {
    throw new Error(`File extension not allowed: "${relativePath}"`);
  }
  return fs.readFile(fullPath, "utf-8");
}

// ── updateFile ────────────────────────────────────────────────────────────────

/**
 * Overwrite a file with entirely new content.
 * A .bak backup is created before overwriting.
 *
 * @param {string} repoPath     - Absolute path to the cloned repo
 * @param {string} relativePath - Relative path to the file
 * @param {string} content      - New full content
 */
export async function updateFile(repoPath, relativePath, content) {
  const fullPath = safePath(repoPath, relativePath);
  if (!isAllowedExtension(fullPath)) {
    throw new Error(`File extension not allowed: "${relativePath}"`);
  }

  await _backup(fullPath);
  await fs.writeFile(fullPath, content, "utf-8");
  logger.info(`File updated: ${relativePath}`);
}

// ── editFile ──────────────────────────────────────────────────────────────────

/**
 * Replace the first occurrence of oldText with newText in a file.
 * A .bak backup is created before editing.
 *
 * @param {string} repoPath     - Absolute path to the cloned repo
 * @param {string} relativePath - Relative path to the file
 * @param {string} oldText      - Exact text to search for (must appear exactly once)
 * @param {string} newText      - Replacement text
 */
export async function editFile(repoPath, relativePath, oldText, newText) {
  const fullPath = safePath(repoPath, relativePath);
  if (!isAllowedExtension(fullPath)) {
    throw new Error(`File extension not allowed: "${relativePath}"`);
  }

  const existing = await fs.readFile(fullPath, "utf-8");
  if (!existing.includes(oldText)) {
    throw new Error(
      `editFile: oldText not found in "${relativePath}".\noldText (first 100 chars): ${oldText.slice(0, 100)}`,
    );
  }

  await _backup(fullPath);
  const updated = existing.replace(oldText, newText);
  await fs.writeFile(fullPath, updated, "utf-8");
  logger.info(`File edited: ${relativePath}`);
}

// ── createFile ────────────────────────────────────────────────────────────────

/**
 * Create a new file. Parent directories are created automatically.
 * Will not overwrite an existing file — use updateFile for that.
 *
 * @param {string} repoPath     - Absolute path to the cloned repo
 * @param {string} relativePath - Relative path for the new file
 * @param {string} content      - Initial file content
 */
export async function createFile(repoPath, relativePath, content) {
  const fullPath = safePath(repoPath, relativePath);
  if (!isAllowedExtension(fullPath)) {
    throw new Error(`File extension not allowed: "${relativePath}"`);
  }

  await fs.mkdir(path.dirname(fullPath), { recursive: true });
  await fs.writeFile(fullPath, content, "utf-8");
  logger.info(`File created: ${relativePath}`);
}

// ── Internal helpers ──────────────────────────────────────────────────────────

async function _backup(fullPath) {
  try {
    const existing = await fs.readFile(fullPath, "utf-8");
    await fs.writeFile(`${fullPath}.bak`, existing, "utf-8");
    logger.info(`Backup saved: ${fullPath}.bak`);
  } catch {
    // File may not exist yet (new file) — backup not needed
  }
}
