"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyCode({ code, label = "Code sample" }: { code: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="code-wrap">
      <button type="button" onClick={() => void copy()} aria-label={copied ? "Copied" : `Copy ${label.toLowerCase()}`}>
        {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
        {copied ? "Copied" : "Copy"}
      </button>
      <span className="sr-only" role="status">{copied ? "Copied to clipboard" : ""}</span>
      {/* Long samples scroll inside the block; tabIndex lets keyboard users scroll it too. */}
      <pre tabIndex={0} aria-label={label}><code>{code}</code></pre>
    </div>
  );
}
