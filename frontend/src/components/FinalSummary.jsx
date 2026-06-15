import PreviewPane from "./PreviewPane.jsx";

export default function FinalSummary({ response, success, error, previewUrl }) {
  return (
    <div className={`final-summary ${success ? "success" : "failure"}`}>
      <h2>{success ? "✅ Fix Complete" : "❌ Fix Failed"}</h2>

      {error && <div className="error-banner">{error}</div>}

      {response && <pre className="summary-text">{response}</pre>}

      {previewUrl && success && <PreviewPane url={previewUrl} />}
    </div>
  );
}
