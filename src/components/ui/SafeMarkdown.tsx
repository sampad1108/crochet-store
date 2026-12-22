import React from "react";

function renderInline(text: string): React.ReactNode[] {
  // Safe inline parser for **bold** and *italic* without dangerouslySetInnerHTML
  const parts: React.ReactNode[] = [];
  const regex = /(\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith("**") && token.endsWith("**")) {
      parts.push(
        <strong key={key++} className="font-semibold text-[var(--text-mocha)]">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith("*") && token.endsWith("*")) {
      parts.push(
        <em key={key++} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }
  return parts;
}

export function SafeMarkdown({
  content,
  className = "",
}: {
  content: string;
  className?: string;
}) {
  if (!content || !content.trim()) return null;

  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: React.ReactNode[] = [];
  let listItems: string[] = [];
  let key = 0;

  const flushList = () => {
    if (listItems.length === 0) return;
    blocks.push(
      <ul key={key++} className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-[var(--text-cocoa)]">
        {listItems.map((item, idx) => (
          <li key={idx}>{renderInline(item)}</li>
        ))}
      </ul>
    );
    listItems = [];
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushList();
      continue;
    }

    if (line.startsWith("### ")) {
      flushList();
      blocks.push(
        <h4
          key={key++}
          className="pt-2 font-editorial text-lg font-medium text-[var(--text-mocha)]"
        >
          {renderInline(line.slice(4))}
        </h4>
      );
    } else if (line.startsWith("## ")) {
      flushList();
      blocks.push(
        <h3
          key={key++}
          className="pt-2 font-editorial text-xl font-medium text-[var(--text-mocha)]"
        >
          {renderInline(line.slice(3))}
        </h3>
      );
    } else if (line.startsWith("# ")) {
      flushList();
      blocks.push(
        <h2
          key={key++}
          className="pt-2 font-editorial text-2xl font-medium text-[var(--text-mocha)]"
        >
          {renderInline(line.slice(2))}
        </h2>
      );
    } else if (/^[-*•]\s+/.test(line)) {
      listItems.push(line.replace(/^[-*•]\s+/, ""));
    } else {
      flushList();
      blocks.push(
        <p key={key++} className="text-sm leading-[1.75] text-[var(--text-cocoa)]">
          {renderInline(line)}
        </p>
      );
    }
  }

  flushList();

  return <div className={`space-y-2.5 ${className}`}>{blocks}</div>;
}
