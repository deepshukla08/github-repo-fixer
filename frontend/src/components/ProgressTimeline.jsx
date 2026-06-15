import { useState } from "react";

const STEP_META = {
  createWorkspace: { label: "Create Workspace", icon: "🗂️", kind: "tool" },
  cloneRepo: { label: "Clone Repository", icon: "📥", kind: "tool" },
  scanRepo: { label: "Scan Repository", icon: "🔍", kind: "tool" },
  repoUnderstanding: { label: "Understand Repo", icon: "🧠", kind: "agent" },
  setupPlanner: { label: "Plan Setup", icon: "🧠", kind: "agent" },
  installDependencies: {
    label: "Install Dependencies",
    icon: "📦",
    kind: "tool",
  },
  runVerification: { label: "Run Build / Test", icon: "⚙️", kind: "tool" },
  errorAnalyzer: { label: "Analyze Error", icon: "🧠", kind: "agent" },
  fileFinder: { label: "Find Relevant Files", icon: "🧠", kind: "agent" },
  readFiles: { label: "Read Files", icon: "📄", kind: "tool" },
  fixPlanner: { label: "Plan Fix", icon: "🧠", kind: "agent" },
  coder: { label: "Generate Code Fix", icon: "🧠", kind: "agent" },
  reviewer: { label: "Review Changes", icon: "🧠", kind: "agent" },
  debugger: { label: "Debug Remaining Error", icon: "🧠", kind: "agent" },
  getGitDiff: { label: "Get Git Diff", icon: "📋", kind: "tool" },
  updateMemory: { label: "Update Memory", icon: "💾", kind: "tool" },
  startPreview: { label: "Start Preview Server", icon: "🚀", kind: "tool" },
  finalResponse: { label: "Final Response", icon: "🧠", kind: "agent" },
  error: { label: "Error", icon: "💥", kind: "error" },
};

const STATUS_ICON = {
  running: <span className="tl-spin">⟳</span>,
  done: "✅",
  passed: "✅",
  approved: "✅",
  failed: "❌",
  rejected: "🔄",
  fatal: "💥",
};

/** Collapse events so we show one "card" per step (running→done merged) */
function groupEvents(events) {
  const map = new Map(); // step+attempt key → last event
  const order = [];
  events.forEach((ev) => {
    const key = ev.step + (ev.attempt ?? "");
    if (!map.has(key)) order.push(key);
    map.set(key, ev);
  });
  return order.map((k) => map.get(k));
}

function TokenBadge({ tokens }) {
  if (!tokens) return null;
  return (
    <span
      className="tl-token-badge"
      title={`prompt: ${tokens.prompt}  completion: ${tokens.completion}`}
    >
      🪙 {tokens.total} tokens
    </span>
  );
}

function ModelBadge({ model }) {
  if (!model) return null;
  const color =
    model.includes("gpt-4o") && !model.includes("mini") ? "smart" : "fast";
  return <span className={`tl-model-badge tl-model-${color}`}>{model}</span>;
}

function CodeBlock({ label, content, lang = "text" }) {
  const [open, setOpen] = useState(false);
  if (!content) return null;
  return (
    <div className="tl-collapsible">
      <button className="tl-collapse-btn" onClick={() => setOpen((o) => !o)}>
        {open ? "▾" : "▸"} {label}
      </button>
      {open && (
        <pre className={`tl-code tl-code-${lang}`}>
          {typeof content === "string"
            ? content
            : JSON.stringify(content, null, 2)}
        </pre>
      )}
    </div>
  );
}

function ToolCallList({ calls }) {
  if (!calls || calls.length === 0) return null;
  return (
    <div className="tl-tool-calls">
      {calls.map((c, i) => (
        <div key={i} className="tl-tool-call-item">
          <span className="tl-tool-call-name">🔧 {c.tool}</span>
          <CodeBlock label="Input" content={c.input} lang="json" />
          <CodeBlock label="Output" content={c.output} lang="json" />
        </div>
      ))}
    </div>
  );
}

function EventCard({ ev, isLast }) {
  const [open, setOpen] = useState(false);
  const meta = STEP_META[ev.step] ?? {
    label: ev.step,
    icon: "🔵",
    kind: "tool",
  };
  const isRunning = ev.status === "running";
  const statusIcon = STATUS_ICON[ev.status] ?? "🔵";

  const hasDetail =
    ev.llmPrompt ||
    ev.llmOutput ||
    ev.toolInput ||
    ev.toolOutput ||
    ev.toolCalls ||
    ev.filesContent ||
    ev.tokensUsed;

  return (
    <div
      className={`tl-card tl-card-${ev.status} ${isLast && isRunning ? "tl-card-active" : ""}`}
    >
      {/* ── Header row ── */}
      <div
        className="tl-card-header"
        onClick={() => hasDetail && setOpen((o) => !o)}
      >
        <span className="tl-step-icon">{meta.icon}</span>

        <div className="tl-card-title">
          <span className="tl-step-label">{meta.label}</span>
          {ev.attempt && (
            <span className="tl-attempt">attempt {ev.attempt}</span>
          )}
          <span className={`tl-kind-badge tl-kind-${meta.kind}`}>
            {meta.kind}
          </span>
          {ev.agent && <span className="tl-agent-name">{ev.agent}</span>}
          {ev.tool && (
            <span className="tl-agent-name tl-tool-name">{ev.tool}</span>
          )}
        </div>

        <div className="tl-card-right">
          <ModelBadge model={ev.model} />
          <TokenBadge tokens={ev.tokensUsed} />
          <span className={`tl-status-badge tl-status-${ev.status}`}>
            {statusIcon} {ev.status}
          </span>
          {hasDetail && (
            <span className="tl-expand-btn">{open ? "▾" : "▸"}</span>
          )}
        </div>
      </div>

      {/* ── Expandable detail ── */}
      {open && (
        <div className="tl-card-detail">
          {/* Tool I/O */}
          {ev.toolInput && (
            <CodeBlock label="Tool input" content={ev.toolInput} lang="json" />
          )}
          {ev.toolOutput && (
            <CodeBlock
              label="Tool output"
              content={ev.toolOutput}
              lang="json"
            />
          )}

          {/* LLM prompt */}
          {ev.llmPrompt && (
            <CodeBlock label="LLM prompt" content={ev.llmPrompt} lang="text" />
          )}

          {/* LLM output */}
          {ev.llmOutput && (
            <CodeBlock
              label="LLM output"
              content={
                typeof ev.llmOutput === "string" ? ev.llmOutput : ev.llmOutput
              }
              lang="json"
            />
          )}

          {/* Extra tool calls inside an agent step */}
          {ev.toolCalls && <ToolCallList calls={ev.toolCalls} />}

          {/* File contents read */}
          {ev.filesContent &&
            Object.entries(ev.filesContent).map(([path, content]) => (
              <CodeBlock
                key={path}
                label={`📄 ${path}`}
                content={content}
                lang="jsx"
              />
            ))}
        </div>
      )}
    </div>
  );
}

export default function ProgressTimeline({ events, status }) {
  const grouped = groupEvents(events);
  const totalTokens = events.reduce(
    (sum, ev) => sum + (ev.tokensUsed?.total ?? 0),
    0,
  );

  return (
    <div className="progress-timeline">
      <div className="tl-header-row">
        <h2 className="tl-heading">
          {status === "running" ? (
            <>
              <span className="tl-spin">⟳</span> Agent Running…
            </>
          ) : (
            "Agent Log"
          )}
        </h2>
        <div className="tl-summary-pills">
          <span className="tl-pill">{grouped.length} steps</span>
          {totalTokens > 0 && (
            <span className="tl-pill">🪙 {totalTokens} tokens</span>
          )}
        </div>
      </div>

      {grouped.length === 0 && <p className="muted">Starting agent…</p>}

      <div className="tl-list">
        {grouped.map((ev, i) => (
          <EventCard key={i} ev={ev} isLast={i === grouped.length - 1} />
        ))}
      </div>
    </div>
  );
}
