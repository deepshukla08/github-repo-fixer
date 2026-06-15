const API_BASE = "/api/fixer";

/**
 * Stream the Repo Fixer agent run.
 *
 * Calls onEvent(event) for each step as it happens (live updates).
 * Resolves with the final result object when the run completes.
 *
 * @param {{ repoUrl: string, branch?: string, userRequest?: string }} input
 * @param {(event: object) => void} onEvent  - called for each streamed event
 * @returns {Promise<{ success, finalResponse, events, gitDiff, previewUrl, state }>}
 */
export async function runFixer(
  { repoUrl, branch = "main", userRequest = "Fix the build error" },
  onEvent = () => {},
) {
  const response = await fetch(`${API_BASE}/run`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ repoUrl, branch, userRequest }),
  });

  if (!response.ok) {
    let errorBody;
    try {
      errorBody = await response.json();
    } catch {
      errorBody = { error: `HTTP ${response.status} ${response.statusText}` };
    }
    throw new Error(
      errorBody?.error || `Request failed with status ${response.status}`,
    );
  }

  // Read the NDJSON stream line by line
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop(); // keep incomplete last line

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      try {
        const data = JSON.parse(trimmed);
        if (data.type === "event") {
          onEvent(data);
        } else if (data.type === "result") {
          return data; // final result — stream is done
        }
      } catch {
        // malformed chunk — ignore
      }
    }
  }

  throw new Error("Stream ended without a result");
}
