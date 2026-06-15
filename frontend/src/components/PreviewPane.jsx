import { useState } from "react";

export default function PreviewPane({ url }) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="preview-pane">
      <div className="preview-header">
        <span className="preview-title">
          <span className="preview-dot" /> Live Preview — Fixed App
        </span>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="preview-open-btn"
        >
          Open in new tab ↗
        </a>
      </div>

      <div className="preview-frame-wrap">
        {!loaded && (
          <div className="preview-loading">
            <div className="preview-spinner" />
            <span>Loading preview…</span>
          </div>
        )}
        <iframe
          src={url}
          title="Fixed App Preview"
          className="preview-iframe"
          style={{ opacity: loaded ? 1 : 0 }}
          onLoad={() => setLoaded(true)}
          sandbox="allow-scripts allow-same-origin"
        />
      </div>
    </div>
  );
}
