export default function DiffViewer({ diff }) {
  if (!diff) return null;

  const lines = diff.split("\n");

  return (
    <div className="diff-viewer">
      <h2>Git Diff</h2>
      <pre className="diff-content">
        {lines.map((line, i) => {
          let cls = "";
          if (line.startsWith("+") && !line.startsWith("+++"))
            cls = "diff-added";
          else if (line.startsWith("-") && !line.startsWith("---"))
            cls = "diff-removed";
          else if (line.startsWith("@@")) cls = "diff-hunk";

          return (
            <span key={i} className={cls}>
              {line}
              {"\n"}
            </span>
          );
        })}
      </pre>
    </div>
  );
}
