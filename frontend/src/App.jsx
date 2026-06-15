import { useState } from "react";
import RepoForm from "./components/RepoForm.jsx";
import ProgressTimeline from "./components/ProgressTimeline.jsx";
import FinalSummary from "./components/FinalSummary.jsx";
import DiffViewer from "./components/DiffViewer.jsx";
import { runFixer } from "./api/fixerApi.js";

export default function App() {
  const [status, setStatus] = useState("idle"); // idle | running | done | error
  const [events, setEvents] = useState([]);
  const [finalResponse, setFinalResponse] = useState("");
  const [gitDiff, setGitDiff] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit({ repoUrl, branch, userRequest }) {
    setStatus("running");
    setEvents([]);
    setFinalResponse("");
    setGitDiff("");
    setPreviewUrl("");
    setError("");

    try {
      const result = await runFixer(
        { repoUrl, branch, userRequest },
        // live event callback — appends each step as it streams in
        (event) => setEvents((prev) => [...prev, event]),
      );

      setFinalResponse(result.finalResponse || "");
      setGitDiff(result.gitDiff || "");
      setPreviewUrl(result.previewUrl || "");
      setStatus(result.success ? "done" : "error");
    } catch (err) {
      setError(err.message || "An unexpected error occurred.");
      setStatus("error");
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>GitHub Repo Fixer Agent</h1>
        <p>
          Automatically detect and fix build errors in public GitHub
          repositories.
        </p>
      </header>

      <main className="app-main">
        <RepoForm onSubmit={handleSubmit} disabled={status === "running"} />

        {status !== "idle" && (
          <ProgressTimeline events={events} status={status} />
        )}

        {(status === "done" || status === "error") && (
          <>
            <FinalSummary
              response={finalResponse}
              success={status === "done"}
              error={error}
              previewUrl={previewUrl}
            />
            {gitDiff && <DiffViewer diff={gitDiff} />}
          </>
        )}
      </main>
    </div>
  );
}
