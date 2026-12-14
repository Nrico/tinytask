"use client";

import React, { useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Share2, ShieldCheck } from "lucide-react";
import { cn } from "@tinytask/utils";
import { Button } from "../buttons/button";
import { TOOL_GUIDES } from "./tool-catalog";

export interface FAQItem {
  question: string;
  answer: string;
}
interface ToolLayoutProps {
  title: string;
  description: string;
  backUrl?: string;
  sidebarContent: React.ReactNode;
  previewContent: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
  faqs?: FAQItem[];
}

/** The same entry point, settings, result, and help pattern for every tool. */
export function ToolLayout({
  title,
  description,
  backUrl = "/",
  sidebarContent,
  previewContent,
  actions,
  className,
  faqs,
}: ToolLayoutProps) {
  const pathname = usePathname();
  const guide =
    TOOL_GUIDES[(pathname || "").split("/").filter(Boolean).pop() || ""];
  const id = useId();
  const inputInOptions = guide?.inputLocation === "options";
  const editLabel = inputInOptions ? "Edit details" : "Options";
  const resultLabel = guide?.workspaceLabel || "Input & result";
  const resultSwitch = useRef<HTMLButtonElement>(null);
  const [shareStatus, setShareStatus] = useState("");
  const [mobilePanel, setMobilePanel] = useState<"settings" | "result">(
    inputInOptions ? "settings" : "result",
  );

  async function handleShare() {
    try {
      await navigator.clipboard.writeText(
        window.location.origin + window.location.pathname,
      );
      setShareStatus("Link copied");
    } catch {
      setShareStatus(
        "Could not copy. Copy the page address from your browser.",
      );
    }
  }

  return (
    <section
      className="tool-workspace mx-auto max-w-[1800px] px-4 py-6 sm:px-6 lg:px-8 print:p-0"
      aria-labelledby={`${id}-title`}
    >
      <div className="mb-5 print:hidden">
        <Link
          href={backUrl}
          className="inline-flex min-h-10 items-center text-sm font-semibold text-primary underline-offset-4 hover:underline"
        >
          All tools
        </Link>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl">
            <h1
              id={`${id}-title`}
              className="text-2xl font-bold tracking-tight sm:text-3xl"
            >
              {guide?.title || title}
            </h1>
            <p className="mt-2 text-base leading-relaxed text-muted-foreground">
              {guide?.description || description}
            </p>
          </div>
          <div className="flex flex-col items-start gap-1">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border bg-card px-4 text-sm font-semibold hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
            >
              <Share2 className="h-4 w-4" aria-hidden="true" />{" "}
              <span className="sr-only sm:not-sr-only">Copy tool link</span>
            </button>
            <span
              role="status"
              className="max-w-64 text-sm text-muted-foreground"
            >
              {shareStatus}
            </span>
          </div>
        </div>
        {guide && (
          <details className="mt-4 rounded-xl border bg-card/60 px-4 py-3">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold">
              How to use this tool{" "}
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            </summary>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
              {guide.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </details>
        )}
      </div>

      <div
        className="sticky top-14 z-30 -mx-4 mb-4 flex gap-2 border-y bg-background/95 px-4 py-3 shadow-sm backdrop-blur sm:-mx-6 sm:px-6 lg:hidden print:hidden"
        role="group"
        aria-label="Workspace view"
      >
        <button
          type="button"
          aria-pressed={mobilePanel === "settings"}
          aria-controls={`${id}-settings`}
          onClick={() => setMobilePanel("settings")}
          className={cn(
            "min-h-11 flex-1 rounded-lg border px-4 text-sm font-semibold",
            mobilePanel === "settings"
              ? "bg-primary text-primary-foreground"
              : "bg-card",
          )}
        >
          {editLabel}
        </button>
        <button
          type="button"
          ref={resultSwitch}
          aria-pressed={mobilePanel === "result"}
          aria-controls={`${id}-result`}
          onClick={() => setMobilePanel("result")}
          className={cn(
            "min-h-11 flex-1 rounded-lg border px-4 text-sm font-semibold",
            mobilePanel === "result"
              ? "bg-primary text-primary-foreground"
              : "bg-card",
          )}
        >
          {resultLabel}
        </button>
      </div>

      <div
        className={cn(
          "grid items-start gap-5 lg:grid-cols-[21rem_minmax(0,1fr)] print:block",
          className,
        )}
      >
        <aside
          id={`${id}-settings`}
          aria-label="Tool options"
          className={cn(
            "tool-options min-w-0 rounded-xl border bg-card shadow-sm lg:max-h-[calc(100dvh-6rem)] lg:overflow-y-auto print:hidden",
            mobilePanel !== "settings" && "hidden lg:block",
          )}
        >
          <div className="border-b px-5 py-4">
            <h2 className="text-base font-semibold">{editLabel}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Adjust the settings for your task.
            </p>
          </div>
          <div className="space-y-6 p-5">{sidebarContent}</div>
          <div className="space-y-3 border-t p-5">
            {actions}
            <Button
              type="button"
              variant="outline"
              className="w-full lg:hidden"
              onClick={() => {
                setMobilePanel("result");
                resultSwitch.current?.focus();
              }}
            >
              View {resultLabel.toLowerCase()}
            </Button>
          </div>
          {faqs && faqs.length > 0 && (
            <div className="space-y-3 border-t p-5">
              <h3 className="font-semibold">Common questions</h3>
              {faqs.map((faq) => (
                <details key={faq.question} className="text-sm">
                  <summary className="cursor-pointer py-2 font-medium">
                    {faq.question}
                  </summary>
                  <p className="pb-2 leading-relaxed text-muted-foreground">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          )}
          <p className="flex items-start gap-2 border-t p-5 text-sm leading-relaxed text-muted-foreground">
            <ShieldCheck
              className="mt-0.5 h-4 w-4 shrink-0 text-primary"
              aria-hidden="true"
            />{" "}
            Files and text are processed in your browser.
          </p>
        </aside>
        <div
          id={`${id}-result`}
          role="region"
          aria-label="Workspace"
          className={cn(
            "tool-preview flex flex-col items-center min-w-0 rounded-xl border bg-muted/20 p-4 sm:p-5 print:block print:border-0 print:bg-white print:p-0",
            mobilePanel !== "result" && "hidden lg:flex",
          )}
        >
          {previewContent}
          {actions && (
            <div className="w-full space-y-3 mt-5 border-t pt-4 lg:hidden print:hidden">
              {actions}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
