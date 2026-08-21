"use client";

import { useState } from "react";

export default function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return <button className="copyButton" type="button" onClick={async () => {
    await navigator.clipboard.writeText(value); setCopied(true); setTimeout(() => setCopied(false), 1500);
  }}>{copied ? "Copied" : `Copy ${label}`}</button>;
}
