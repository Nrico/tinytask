"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, Loader2 } from "lucide-react";
import { Button, type ButtonProps } from "./button";

interface CopyButtonProps extends Omit<ButtonProps, "onClick" | "children"> {
  text: string;
  label?: string;
  html?: string;
}

/** Clipboard feedback is announced and never claims success after a failed write. */
export function CopyButton({
  text,
  label = "Copy result",
  html,
  disabled,
  ...props
}: CopyButtonProps) {
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  const valueKey = `${html || ""}\0${text}`;
  const copied = copiedText === valueKey && text.length > 0;

  async function copy() {
    setPending(true);
    setError("");
    try {
      if (html) {
        await navigator.clipboard.write([
          new ClipboardItem({
            "text/html": new Blob([html], { type: "text/html" }),
            "text/plain": new Blob([text], { type: "text/plain" }),
          }),
        ]);
      } else {
        await navigator.clipboard.writeText(text);
      }
      setCopiedText(valueKey);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopiedText(null), 2500);
    } catch {
      setCopiedText(null);
      setError("Could not copy. Select the content and copy it manually.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex min-w-0 flex-col items-start gap-1">
      <Button
        type="button"
        size="sm"
        {...props}
        className={`gap-2 ${props.className || ""}`}
        onClick={copy}
        disabled={disabled || !text || pending}
        aria-busy={pending}
      >
        {pending ? (
          <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
        ) : copied ? (
          <Check aria-hidden="true" className="h-4 w-4" />
        ) : (
          <Copy aria-hidden="true" className="h-4 w-4" />
        )}
        {pending ? "Copying…" : copied ? "Copied" : label}
      </Button>
      <span className="sr-only" role="status">
        {copied ? "Result copied to clipboard." : ""}
      </span>
      {error && (
        <p
          role="alert"
          className="max-w-64 text-sm leading-relaxed text-destructive"
        >
          {error}
        </p>
      )}
    </div>
  );
}
