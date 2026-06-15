import { Router } from "express";
import { z } from "zod";
import { runRepoFixGraph } from "../graph/repoFixGraph.js";
import { logger } from "../utils/logger.js";

const router = Router();

/**
 * Input validation schema.
 * - repoUrl must be a full HTTPS GitHub URL (public repos only).
 * - branch defaults to "main".
 * - userRequest defaults to "Fix the build error".
 */
const RunRequestSchema = z.object({
  repoUrl: z
    .string({ required_error: "repoUrl is required" })
    .url("repoUrl must be a valid URL")
    .refine(
      (url) => url.startsWith("https://github.com/"),
      "repoUrl must be a public GitHub HTTPS URL (https://github.com/...)",
    ),
  branch: z.string().min(1).max(255).default("main"),
  userRequest: z.string().min(1).max(1000).default("Fix the build error"),
});

/**
 * POST /api/fixer/run
 *
 * Start the GitHub Repo Fixer agent graph.
 *
 * Body:   { repoUrl, branch?, userRequest? }
 * Streams NDJSON: { type:"event", ...event } lines, then { type:"result", ...result }
 */
router.post("/run", async (req, res) => {
  const parsed = RunRequestSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      error: "Invalid request body",
      details: parsed.error.issues,
    });
  }

  const { repoUrl, branch, userRequest } = parsed.data;
  logger.info(`POST /api/fixer/run  repo=${repoUrl}  branch=${branch}`);

  // Stream NDJSON so the frontend gets live event updates
  res.setHeader("Content-Type", "application/x-ndjson");
  res.setHeader("Transfer-Encoding", "chunked");
  res.setHeader("Cache-Control", "no-cache");

  const writeEvent = (payload) => {
    try {
      res.write(JSON.stringify(payload) + "\n");
    } catch {
      // client disconnected — ignore
    }
  };

  try {
    const result = await runRepoFixGraph(
      { repoUrl, branch, userRequest },
      (event) => writeEvent({ type: "event", ...event }),
    );

    writeEvent({ type: "result", ...result });
    res.end();
  } catch (error) {
    logger.error("Unhandled error in /api/fixer/run:", error);
    writeEvent({
      type: "result",
      success: false,
      error: "Internal server error",
      details: error.message,
    });
    res.end();
  }
});

export default router;
