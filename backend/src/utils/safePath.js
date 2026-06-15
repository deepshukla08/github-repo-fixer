import path from "path";

/**
 * Sensitive filename patterns that must never be accessed.
 * Checked against the basename of the requested path.
 */
const BLOCKED_BASENAMES = [
  ".env",
  ".pem",
  ".key",
  ".p12",
  ".pfx",
  "id_rsa",
  "id_ed25519",
  "id_ecdsa",
  "credentials",
  "secrets",
  "token",
  "password",
  "private",
];

/**
 * Directory names that are always off-limits.
 */
const BLOCKED_DIRS = [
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
 * Resolve and validate a relative path inside a workspace.
 * Throws if the path attempts traversal, is absolute,
 * targets a sensitive file, or passes through a restricted directory.
 *
 * @param {string} workspacePath - Absolute path to the workspace root
 * @param {string} relativePath  - Relative path requested by the agent
 * @returns {string} - Safe, resolved absolute path
 */
export function safePath(workspacePath, relativePath) {
  // Normalize separators and collapse . / ..
  const normalized = path.normalize(relativePath).replace(/\\/g, "/");

  // Block absolute paths and path traversal attempts
  if (path.isAbsolute(normalized) || normalized.startsWith("..")) {
    throw new Error(`Path traversal blocked: "${relativePath}"`);
  }

  // Block sensitive filenames
  const basename = path.basename(normalized).toLowerCase();
  for (const pattern of BLOCKED_BASENAMES) {
    if (basename === pattern || basename.startsWith(pattern + ".")) {
      throw new Error(`Access to sensitive file blocked: "${relativePath}"`);
    }
  }

  // Block restricted directories anywhere in the path
  const parts = normalized.split("/");
  for (const part of parts) {
    if (BLOCKED_DIRS.includes(part)) {
      throw new Error(
        `Access to restricted directory blocked: "${part}" in "${relativePath}"`,
      );
    }
  }

  return path.join(workspacePath, normalized);
}

/**
 * Check whether a file extension is in the allowed set.
 *
 * @param {string} filePath - Any path (relative or absolute)
 * @returns {boolean}
 */
export function isAllowedExtension(filePath) {
  const ALLOWED = new Set([
    ".js",
    ".jsx",
    ".ts",
    ".tsx",
    ".json",
    ".css",
    ".html",
    ".md",
  ]);
  return ALLOWED.has(path.extname(filePath).toLowerCase());
}
