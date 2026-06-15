import { z } from "zod";

/**
 * Extract and parse JSON from an LLM response string.
 * Handles JSON wrapped in markdown code blocks (```json ... ```).
 *
 * @param {string} text - Raw LLM response content
 * @returns {unknown} - Parsed JSON value
 */
export function parseJson(text) {
  // Strip markdown code fences if present
  const match = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const jsonText = match ? match[1].trim() : text.trim();

  try {
    return JSON.parse(jsonText);
  } catch (err) {
    throw new Error(
      `Failed to parse JSON from LLM response: ${err.message}\nRaw (first 300 chars): ${jsonText.slice(0, 300)}`,
    );
  }
}

/**
 * Validate a parsed value against a Zod schema.
 * Throws a descriptive error if validation fails.
 *
 * @template T
 * @param {unknown} data - Value to validate
 * @param {z.ZodType<T>} schema - Zod schema to validate against
 * @returns {T} - Validated and typed data
 */
export function validateWithSchema(data, schema) {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new Error(
      `Schema validation failed: ${JSON.stringify(result.error.issues, null, 2)}`,
    );
  }
  return result.data;
}
