"use client";

import { useEffect, useId, useState } from "react";
import { Input } from "./input";
import { Label } from "./label";
import { cn } from "@tinytask/utils";

interface ColorPickerProps {
  id?: string;
  label?: string;
  value: string;
  onChange: (color: string) => void;
  className?: string;
}
const validHex = (value: string) => /^#([\da-f]{3}|[\da-f]{6})$/i.test(value);
const fullHex = (value: string) =>
  value.length === 4
    ? `#${[...value.slice(1)].map((character) => character.repeat(2)).join("")}`
    : value;

export function ColorPicker({
  id: providedId,
  label = "Color",
  value,
  onChange,
  className,
}: ColorPickerProps) {
  const generatedId = useId();
  const id = providedId || generatedId;
  const [draft, setDraft] = useState(value);
  const [error, setError] = useState("");
  useEffect(() => {
    setDraft(value);
    setError("");
  }, [value]);
  function commit() {
    if (validHex(draft)) {
      onChange(fullHex(draft));
      setError("");
    } else setError("Enter a color such as #087B82.");
  }
  return (
    <div className={cn("min-w-0 space-y-2", className)}>
      <Label htmlFor={id}>{label}</Label>
      <div className="flex min-w-0 gap-2">
        <input
          id={id}
          aria-label={`Choose ${label.toLowerCase()}`}
          type="color"
          value={validHex(value) ? fullHex(value) : "#000000"}
          onChange={(event) => {
            onChange(event.target.value);
            setDraft(event.target.value);
            setError("");
          }}
          className="h-11 w-11 shrink-0 cursor-pointer rounded-lg border border-input bg-background p-1"
        />
        <Input
          aria-label={`${label} hex code`}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          value={draft}
          onChange={(event) => {
            setDraft(event.target.value);
            setError("");
            if (/^#[\da-f]{6}$/i.test(event.target.value))
              onChange(event.target.value);
          }}
          onBlur={commit}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              commit();
            }
          }}
          spellCheck={false}
          autoCapitalize="off"
          placeholder="#087B82"
          className="min-w-0 flex-1 font-mono uppercase"
        />
      </div>
      {error && (
        <p id={`${id}-error`} role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
