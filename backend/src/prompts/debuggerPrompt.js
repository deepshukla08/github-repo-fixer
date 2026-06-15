/**
 * Prompt for the Debugger Agent.
 * Called when verification still fails after a fix was applied.
 *
 * @param {Object} verificationResult - Latest failed verification result
 * @param {Object} filesRead          - Map of { relativePath: fileContent }
 * @param {string} gitDiff            - Current git diff showing applied changes
 * @returns {string} - Prompt string sent to the LLM
 */
export function debuggerPrompt(verificationResult, filesRead, gitDiff) {
  const filesContext = Object.entries(filesRead || {})
    .map(
      ([p, content]) => `### ${p}\n\`\`\`\n${content.slice(0, 2000)}\n\`\`\``,
    )
    .join("\n\n");

  return `You are an expert debugger. A previous fix attempt was applied but verification still fails.
Analyze the remaining error and produce a corrective patch.

Latest Verification Result:
  Command : ${verificationResult?.command || "unknown"}
  Success : ${verificationResult?.success ?? false}

STDOUT:
${verificationResult?.stdout?.slice(0, 1500) || "(empty)"}

STDERR:
${verificationResult?.stderr?.slice(0, 1500) || "(empty)"}

Changes Already Applied (Git Diff):
${gitDiff || "(no diff available)"}

Current File Contents:
${filesContext || "(no files provided)"}

Identify what is still wrong and produce a minimal corrective change.
Use the same JSON format as the Coder Agent.

Return ONLY a valid JSON object — no explanation, no markdown, no code fences:
{
  "changes": [
    {
      "action": "edit_file | update_file | create_file",
      "path": "relative/path/to/file.js",
      "oldText": "exact text to find (edit_file only)",
      "newText": "replacement text (edit_file only)",
      "content": "full file content (update_file and create_file only)"
    }
  ],
  "notes": ["explanation of what was still broken and what this patch corrects"]
}`;
}
