import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import { v4 as uuidv4 } from "uuid";
import { logger } from "./logger.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Workspaces directory sits at backend/workspaces/
const BASE_WORKSPACE_DIR = path.resolve(__dirname, "../../../workspaces");

/**
 * Create a new isolated workspace directory for a run.
 *
 * @param {string} [runId] - Optional run ID; a UUID is generated if omitted
 * @returns {Promise<string>} - Absolute path to the created workspace
 */
export async function createWorkspace(runId) {
  const id = runId || uuidv4();
  const workspacePath = path.join(BASE_WORKSPACE_DIR, id);
  await fs.mkdir(workspacePath, { recursive: true });
  logger.info(`Workspace created: ${workspacePath}`);
  return workspacePath;
}

/**
 * Delete a workspace directory after the run completes or fails.
 * Only paths inside BASE_WORKSPACE_DIR are permitted for deletion.
 *
 * @param {string} workspacePath - Absolute path to the workspace
 */
export async function cleanupWorkspace(workspacePath) {
  // Safety check: only delete inside the known workspaces root
  const resolved = path.resolve(workspacePath);
  if (!resolved.startsWith(BASE_WORKSPACE_DIR)) {
    throw new Error(
      `Refusing to delete path outside workspaces directory: ${workspacePath}`,
    );
  }
  await fs.rm(resolved, { recursive: true, force: true });
  logger.info(`Workspace removed: ${resolved}`);
}

/**
 * Return the base workspaces directory path.
 * @returns {string}
 */
export function getWorkspacesDir() {
  return BASE_WORKSPACE_DIR;
}
