import { exec } from "child_process";
import { promisify } from "util";
import { logger } from "../utils/logger.js";

const execAsync = promisify(exec);

/** Maximum time (ms) allowed for any single command. */
const DEFAULT_TIMEOUT_MS = 120_000; // 2 minutes

/** Maximum characters kept from stdout / stderr. */
const MAX_OUTPUT_LENGTH = 10_000;

/**
 * Install commands keyed by package manager.
 * NEVER execute user-supplied or LLM-generated commands — only these.
 */
const ALLOWED_INSTALL_COMMANDS = {
  npm: "npm install",
  yarn: "yarn install",
  pnpm: "pnpm install",
};

/**
 * Hardcoded allowlist of verification commands.
 * The LLM selects FROM this list; it cannot add to it.
 */
export const ALLOWED_VERIFICATION_COMMANDS = [
  "npm run build",
  "npm test",
  "npm run test",
  "npm run lint",
  "yarn build",
  "yarn test",
  "pnpm build",
  "pnpm test",
];

// ── Helpers ──────────────────────────────────────────────────────────────────

function truncate(text, max = MAX_OUTPUT_LENGTH) {
  if (!text) return "";
  if (text.length <= max) return text;
  return (
    text.slice(0, max) + `\n…[truncated — ${text.length - max} chars omitted]`
  );
}

// ── Exported functions ────────────────────────────────────────────────────────

/**
 * Install project dependencies using the detected package manager.
 *
 * @param {string} repoPath        - Absolute path to the cloned repository
 * @param {string} packageManager  - "npm" | "yarn" | "pnpm"
 * @returns {Promise<{ success: boolean, command: string, stdout: string, stderr: string }>}
 */
export async function installDependencies(repoPath, packageManager = "npm") {
  const command = ALLOWED_INSTALL_COMMANDS[packageManager];
  if (!command) {
    throw new Error(
      `Unsupported package manager: "${packageManager}". Allowed: ${Object.keys(ALLOWED_INSTALL_COMMANDS).join(", ")}`,
    );
  }

  logger.info(`Running install: ${command}  cwd=${repoPath}`);

  try {
    const { stdout, stderr } = await execAsync(command, {
      cwd: repoPath,
      timeout: DEFAULT_TIMEOUT_MS,
    });
    return {
      success: true,
      command,
      stdout: truncate(stdout),
      stderr: truncate(stderr),
    };
  } catch (error) {
    return {
      success: false,
      command,
      stdout: truncate(error.stdout || ""),
      stderr: truncate(error.stderr || error.message),
    };
  }
}

/**
 * Run a build or test verification command.
 * Only commands present in ALLOWED_VERIFICATION_COMMANDS are executed.
 *
 * @param {string} repoPath - Absolute path to the cloned repository
 * @param {string} command  - Verification command (must be in allowlist)
 * @returns {Promise<{ success: boolean, command: string, stdout: string, stderr: string }>}
 */
export async function runVerification(repoPath, command) {
  if (!ALLOWED_VERIFICATION_COMMANDS.includes(command)) {
    throw new Error(
      `Command not in allowlist: "${command}".\nAllowed: ${ALLOWED_VERIFICATION_COMMANDS.join(", ")}`,
    );
  }

  logger.info(`Running verification: ${command}  cwd=${repoPath}`);

  try {
    const { stdout, stderr } = await execAsync(command, {
      cwd: repoPath,
      timeout: DEFAULT_TIMEOUT_MS,
    });
    return {
      success: true,
      command,
      stdout: truncate(stdout),
      stderr: truncate(stderr),
    };
  } catch (error) {
    return {
      success: false,
      command,
      stdout: truncate(error.stdout || ""),
      stderr: truncate(error.stderr || error.message),
    };
  }
}
