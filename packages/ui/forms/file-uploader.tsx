"use client";

import {
  useId,
  useState,
  type ReactNode,
  type DragEvent,
  type ChangeEvent,
} from "react";
import { Upload, CheckCircle2, Loader2 } from "lucide-react";
import { cn } from "@tinytask/utils";

interface FileUploaderProps {
  id?: string;
  onFileSelect: (file: File) => void | Promise<void>;
  selectedFileName?: string | null;
  accept?: string;
  allowedExtensions?: string[];
  description?: string;
  className?: string;
  icon?: ReactNode;
}

export function FileUploader({
  id: providedId,
  onFileSelect,
  selectedFileName,
  accept = "*",
  allowedExtensions = [],
  description = "Choose a file from your device",
  className,
  icon,
}: FileUploaderProps) {
  const generatedId = useId();
  const id = providedId || generatedId;
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const name = selectedFileName === undefined ? fileName : selectedFileName;
  async function selectFile(file: File) {
    if (busy) return;
    if (
      allowedExtensions.length &&
      !allowedExtensions.some((extension) =>
        file.name.toLowerCase().endsWith(extension.toLowerCase()),
      )
    ) {
      setError(`Choose a ${allowedExtensions.join(" or ")} file.`);
      return;
    }
    setError("");
    setBusy(true);
    try {
      await onFileSelect(file);
      setFileName(file.name);
    } catch {
      setError("Could not open this file. Check its format and try again.");
    } finally {
      setBusy(false);
    }
  }
  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    event.stopPropagation();
    const file = event.dataTransfer.files[0];
    if (file) void selectFile(file);
  }
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) void selectFile(file);
  }
  return (
    <div className={cn("min-w-0 space-y-2", className)}>
      <div
        onDrop={handleDrop}
        onDragOver={(event) => {
          event.preventDefault();
          event.stopPropagation();
        }}
        aria-busy={busy}
        className={cn(
          "relative rounded-xl border-2 border-dashed bg-background p-4 text-center transition-colors hover:bg-muted/30 focus-within:outline-2 focus-within:outline-ring focus-within:outline-offset-2 sm:p-6",
          error
            ? "border-destructive"
            : name
              ? "border-primary"
              : "border-input",
        )}
      >
        <input
          type="file"
          id={id}
          className="sr-only"
          accept={accept}
          onChange={handleChange}
          disabled={busy}
          aria-describedby={`${id}-description${error ? ` ${id}-error` : ""}`}
          aria-invalid={!!error}
        />
        <label
          htmlFor={id}
          className="flex min-h-24 cursor-pointer flex-col items-center justify-center gap-3"
        >
          {busy ? (
            <Loader2
              aria-hidden="true"
              className="h-7 w-7 animate-spin text-primary"
            />
          ) : name ? (
            <CheckCircle2 aria-hidden="true" className="h-7 w-7 text-primary" />
          ) : (
            icon || (
              <Upload
                aria-hidden="true"
                className="h-7 w-7 text-muted-foreground"
              />
            )
          )}
          <span className="max-w-full break-all text-base font-semibold">
            {busy ? "Opening file…" : name || "Choose a file"}
          </span>
          <span className="text-sm text-muted-foreground">
            {name
              ? "Choose another file or drop one here"
              : "Or drag and drop it here"}
          </span>
        </label>
      </div>
      <p
        id={`${id}-description`}
        className="text-sm leading-relaxed text-muted-foreground"
      >
        {description}
      </p>
      <span role="status" className="sr-only">
        {!busy && name ? `${name} selected` : ""}
      </span>
      {error && (
        <p id={`${id}-error`} role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
