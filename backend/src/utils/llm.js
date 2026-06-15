import { ChatOpenAI } from "@langchain/openai";
import { ChatAnthropic } from "@langchain/anthropic";
import dotenv from "dotenv";

dotenv.config();

/**
 * Model routing for all agents.
 *
 * Agent → level mapping:
 *   fast  : Repo Understanding, Setup Planner, File Finder, Reviewer (simple), Final Response
 *   smart : Error Analyzer, Fix Planner, Coder, Reviewer (complex), Debugger
 *
 * @param {{ provider?: string, level?: "fast"|"smart", temperature?: number }} options
 * @returns {ChatOpenAI | ChatAnthropic}
 */
export function getLLM({ provider, level = "fast", temperature = 0.3 } = {}) {
  const resolvedProvider = provider || process.env.DEFAULT_PROVIDER || "openai";

  if (resolvedProvider === "openai") {
    const model =
      level === "smart"
        ? process.env.OPENAI_SMART_MODEL || "gpt-4o"
        : process.env.OPENAI_FAST_MODEL || "gpt-4o-mini";

    if (!process.env.OPENAI_API_KEY) {
      throw new Error("OPENAI_API_KEY is not set in environment variables.");
    }

    return new ChatOpenAI({
      model,
      temperature,
      apiKey: process.env.OPENAI_API_KEY,
    });
  }

  if (resolvedProvider === "anthropic") {
    const model =
      level === "smart"
        ? process.env.ANTHROPIC_SMART_MODEL || "claude-3-5-sonnet-latest"
        : process.env.ANTHROPIC_FAST_MODEL || "claude-3-5-haiku-latest";

    if (!process.env.ANTHROPIC_API_KEY) {
      throw new Error("ANTHROPIC_API_KEY is not set in environment variables.");
    }

    return new ChatAnthropic({
      model,
      temperature,
      apiKey: process.env.ANTHROPIC_API_KEY,
    });
  }

  throw new Error(
    `Unknown LLM provider: "${resolvedProvider}". Valid options: "openai", "anthropic".`,
  );
}
