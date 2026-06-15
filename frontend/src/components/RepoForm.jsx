import { useState } from "react";

export default function RepoForm({ onSubmit, disabled }) {
  const [repoUrl, setRepoUrl] = useState("");
  const [branch, setBranch] = useState("main");
  const [userRequest, setUserRequest] = useState("Fix the build error");

  function handleSubmit(e) {
    e.preventDefault();
    if (!repoUrl.trim()) return;
    onSubmit({
      repoUrl: repoUrl.trim(),
      branch: branch.trim() || "main",
      userRequest: userRequest.trim() || "Fix the build error",
    });
  }

  return (
    <form className="repo-form" onSubmit={handleSubmit}>
      <div className="form-group">
        <label htmlFor="repoUrl">GitHub Repository URL</label>
        <input
          id="repoUrl"
          type="url"
          placeholder="https://github.com/user/repo"
          value={repoUrl}
          onChange={(e) => setRepoUrl(e.target.value)}
          disabled={disabled}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="branch">Branch</label>
        <input
          id="branch"
          type="text"
          placeholder="main"
          value={branch}
          onChange={(e) => setBranch(e.target.value)}
          disabled={disabled}
        />
      </div>

      <div className="form-group">
        <label htmlFor="userRequest">Task</label>
        <textarea
          id="userRequest"
          rows={3}
          placeholder="Describe what you want fixed…"
          value={userRequest}
          onChange={(e) => setUserRequest(e.target.value)}
          disabled={disabled}
        />
      </div>

      <button
        className="btn-run"
        type="submit"
        disabled={disabled || !repoUrl.trim()}
      >
        {disabled ? "Running…" : "Run Fixer Agent"}
      </button>
    </form>
  );
}
