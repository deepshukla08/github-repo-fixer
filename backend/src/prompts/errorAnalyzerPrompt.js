/**
 * Prompt for the Error Analyzer Agent.
 *
 * @param {Object} verificationResult - { command, success, stdout, stderr }
 * @returns {string} - Prompt string sent to the LLM
 */
export function errorAnalyzerPrompt(verificationResult) {
  return `You are an expert at diagnosing JavaScript and Node.js build and test failures.

Analyze the following build/test output and extract structured error information.

Command run: ${verificationResult?.command || "unknown"}
Succeeded:   ${verificationResult?.success ?? false}

STDOUT:
${verificationResult?.stdout || "(empty)"}

STDERR:
${verificationResult?.stderr || "(empty)"}

Classify the error and identify which source files are most likely responsible.

Return ONLY a valid JSON object — no explanation, no markdown, no code fences:
{
  "errorType": "syntax_error | missing_module | type_error | import_error | runtime_error | test_failure | config_error | unknown",
  "summary": "1–2 sentence human-readable summary of the error",
  "likelyFiles": ["relative file paths most likely containing the error (max 5)"],
  "searchTerms": ["relevant identifier names / strings to search in the codebase (max 8)"],
  "confidence": 0.0
}

confidence: 0 = no idea, 1 = very certain.`;
}
