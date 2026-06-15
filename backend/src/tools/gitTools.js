import simpleGit from "simple-git";
import path from "path";
import { logger } from "../utils/logger.js";

/**
 * Clone a public GitHub repository (shallow clone) into the workspace.
 *
 * Only HTTPS GitHub URLs are accepted. No SSH, no credentials.
 *
 * @param {string} repoUrl       - Public GitHub HTTPS URL (e.g. https://github.com/user/repo)
 * @param {string} branch        - Branch to clone (default: "main")
 * @param {string} workspacePath - Absolute path of the workspace directory
 * @returns {Promise<{ success: boolean, repoPath: string, error?: string }>}
 */
export async function cloneRepo(repoUrl, branch = "main", workspacePath) {
  // TODO: Validate repoUrl strictly — must start with https://github.com/
  // TODO: Add a per-clone timeout (simpleGit supports timeout via options)
  // TODO: Strip .git suffix from repoName for cleaner directory names

  const repoName = repoUrl
    .split("/")
    .pop()
    .replace(/\.git$/, "");
  const repoPath = path.join(workspacePath, repoName);

  try {
    logger.info(`Cloning ${repoUrl} (branch: ${branch}) → ${repoPath}`);
    const git = simpleGit();
    await git.clone(repoUrl, repoPath, [
      "--branch",
      branch,
      "--depth",
      "1", // shallow clone — faster, less data
      "--single-branch",
    ]);
    logger.info(`Clone successful: ${repoPath}`);
    return { success: true, repoPath };
  } catch (error) {
    logger.error(`Clone failed: ${error.message}`);
    return { success: false, repoPath, error: error.message };
  }
}

/**
 * Get the unified diff of all uncommitted changes in the cloned repo.
 *
 * @param {string} repoPath - Absolute path to the cloned repository
 * @returns {Promise<string>} - Unified diff string (empty string if no changes)
 */
export async function getGitDiff(repoPath) {
  // TODO: Also include untracked new files in the diff output
  try {
    const git = simpleGit(repoPath);
    const diff = await git.diff();
    return diff;
  } catch (error) {
    logger.error(`getGitDiff failed: ${error.message}`);
    return "";
  }
}

/**
 * Return a list of file paths that have been modified since the initial clone.
 *
 * @param {string} repoPath - Absolute path to the cloned repository
 * @returns {Promise<string[]>} - Relative file paths of changed files
 */
export async function getChangedFiles(repoPath) {
  // TODO: Distinguish added / modified / deleted files for richer reporting
  try {
    const git = simpleGit(repoPath);
    const status = await git.status();
    return status.files.map((f) => f.path);
  } catch (error) {
    logger.error(`getChangedFiles failed: ${error.message}`);
    return [];
  }
}
