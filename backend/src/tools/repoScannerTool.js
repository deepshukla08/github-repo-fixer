import fs from "fs/promises";
import path from "path";
import { logger } from "../utils/logger.js";

/**
 * Filenames / lock files that indicate a specific ecosystem.
 * MVP supports Node.js (package.json). Others are detected but not actioned.
 */
const ECOSYSTEM_INDICATORS = [
  "package.json",
  "package-lock.json",
  "yarn.lock",
  "pnpm-lock.yaml",
  "requirements.txt", // Python
  "pyproject.toml", // Python (modern)
  "go.mod", // Go
  "pom.xml", // Java / Maven
  "build.gradle", // Java / Gradle
];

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

/**
 * Scan a cloned repository to detect project type and gather metadata.
 *
 * @param {string} repoPath - Absolute path to the cloned repository
 * @returns {Promise<Object>} - Repo metadata object
 */
export async function scanRepo(repoPath) {
  // TODO: Add Python project support (read requirements.txt, pyproject.toml)
  // TODO: Add Go project support (read go.mod)
  // TODO: Add support for monorepos (multiple package.json files)

  logger.info(`Scanning repo: ${repoPath}`);

  // Detect which indicator files are present
  const indicators = {};
  for (const name of ECOSYSTEM_INDICATORS) {
    try {
      await fs.access(path.join(repoPath, name));
      indicators[name] = true;
    } catch {
      indicators[name] = false;
    }
  }

  // Parse package.json if it exists
  let packageJson = null;
  if (indicators["package.json"]) {
    try {
      const raw = await fs.readFile(
        path.join(repoPath, "package.json"),
        "utf-8",
      );
      packageJson = summarizePackageJson(JSON.parse(raw));
    } catch (err) {
      logger.warn(`Could not parse package.json: ${err.message}`);
    }
  }

  // Infer package manager from lock files
  let packageManager = "npm";
  if (indicators["yarn.lock"]) packageManager = "yarn";
  else if (indicators["pnpm-lock.yaml"]) packageManager = "pnpm";

  // Build a shallow file tree for agent consumption
  const fileTree = await buildFileTree(repoPath);

  return {
    isNodeProject: indicators["package.json"],
    packageManager,
    indicators,
    packageJson,
    fileTree,
  };
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function summarizePackageJson(pkg) {
  return {
    name: pkg.name,
    version: pkg.version,
    description: pkg.description,
    scripts: pkg.scripts || {},
    dependencies: Object.keys(pkg.dependencies || {}),
    devDependencies: Object.keys(pkg.devDependencies || {}),
    engines: pkg.engines,
  };
}

async function buildFileTree(dir, maxDepth = 3, depth = 0) {
  if (depth >= maxDepth) return [];

  let entries;
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch {
    return [];
  }

  const tree = [];
  for (const entry of entries) {
    // Skip hidden directories (except .env.example) and ignored dirs
    if (entry.name.startsWith(".") && entry.name !== ".env.example") continue;
    if (entry.isDirectory() && IGNORE_DIRS.includes(entry.name)) continue;

    if (entry.isDirectory()) {
      const children = await buildFileTree(
        path.join(dir, entry.name),
        maxDepth,
        depth + 1,
      );
      tree.push({ name: entry.name, type: "dir", children });
    } else {
      tree.push({ name: entry.name, type: "file" });
    }
  }

  return tree;
}
