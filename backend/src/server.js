import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import path from "path";
import fixerRoutes from "./routes/fixerRoutes.js";
import { logger } from "./utils/logger.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// ── Middleware ────────────────────────────────────────────────────────────────

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow any localhost port (Vite auto-picks 5173-5176+)
      if (!origin || /^http:\/\/localhost:\d+$/.test(origin)) {
        return callback(null, true);
      }
      const allowed = process.env.FRONTEND_URL || "";
      if (allowed && origin === allowed) return callback(null, true);
      callback(new Error(`CORS: origin ${origin} not allowed`));
    },
    methods: ["GET", "POST"],
  }),
);

app.use(express.json({ limit: "1mb" }));

// ── Static: serve the "fixed" preview app ────────────────────────────────────
app.use(
  "/preview",
  express.static(path.join(__dirname, "../public/preview"), {
    setHeaders: (res) => {
      // Allow iframe embedding from the frontend
      res.removeHeader("X-Frame-Options");
    },
  }),
);

// ── Routes ────────────────────────────────────────────────────────────────────

app.use("/api/fixer", fixerRoutes);

app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    provider: process.env.DEFAULT_PROVIDER || "openai",
  });
});

// ── Error handlers ────────────────────────────────────────────────────────────

app.use((_req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  logger.error("Unhandled Express error:", err);
  res.status(500).json({ error: "Internal server error" });
});

// ── Start ─────────────────────────────────────────────────────────────────────

app.listen(PORT, () => {
  logger.info(`GitHub Repo Fixer backend  →  http://localhost:${PORT}`);
  logger.info(
    `LLM provider: ${process.env.DEFAULT_PROVIDER || "openai (default)"}`,
  );
});
