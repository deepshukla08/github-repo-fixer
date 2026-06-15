import fs from "fs/promises";
import path from "path";
import { logger } from "../utils/logger.js";

const ALLOWED_EXTENSIONS = new Set([
  ".js",
  ".jsx",
  ".ts",
  ".tsx",
  ".json",
  ".css",
  ".html",
  ".md",
]);

const IGNORE_DIRS = new Set([
  "node_modules",
  ".git",
  "dist",
  "build",
  ".next",
  "coverage",
  ".cache",
  ".turbo",
]);

const MAX_RESULTS = 20;
const MAX_FILE_SIZE = 200_000; // 200 KB — skip very large files

/**
 * Search all allowed files in the repo for lines matching a query string.
 * Case-insensitive substring match.
 *
 * @param {string} repoPath - Absolute path to the cloned repository
 * @param {string} query    - Search term (case-insensitive substring)
 * @returns {Promise<Array<{ file: string, line: number, snippet: string }>>}
 */
export async function searchFiles(repoPath, query) {
  // TODO: Support regex queries for more precise searches
  // TODO: Add relevance scoring (e.g. exact match > partial match)
  // TODO: Return surrounding context lines (±2) for better readability

  if (!query || !query.trim()) return [];

  logger.info(`searchFiles: query="${query}"  root=${repoPath}`);

  const allFiles = await _gatherFiles(repoPath);
  const results = [];
  const lowerQuery = query.toLowerCase();

  for (const filePath of allFiles) {
    if (results.length >= MAX_RESULTS) break;

    try {
      const stat = await fs.stat(filePath);
      if (stat.size > MAX_FILE_SIZE) continue;

      const content = await fs.readFile(filePath, "utf-8");
      const lines = content.split("\n");

      for (let i = 0; i < lines.length; i++) {
        if (lines[i].toLowerCase().includes(lowerQuery)) {
          results.push({
            file: path.relative(repoPath, filePath),
            line: i + 1,
            snippet: lines[i].trim().slice(0, 200),
          });
          if (results.length >= MAX_RESULTS) break;
        }
      }
    } catch {
      // Skip files that cannot be read (binary, permissions, etc.)
    }
  }

  logger.info(`searchFiles: ${results.length} result(s) for "${query}"`);
  return results;
}

// ── Internal helpers ──────────────────────────────────────────────────────────

async function _gatherFiles(dir, acc = []) {
  let entries;
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch {
    return acc;
  }

  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue;

    const fullPath = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      if (IGNORE_DIRS.has(entry.name)) continue;
      await _gatherFiles(fullPath, acc);
    } else {
      const ext = path.extname(entry.name).toLowerCase();
      if (ALLOWED_EXTENSIONS.has(ext)) {
        acc.push(fullPath);
      }
    }
  }

  return acc;
}
