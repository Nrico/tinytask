"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Search, X, ShieldCheck } from "lucide-react";
import { ToolCard } from "@/components/ui/tool-card";
import { ALL_TOOLS } from "@/components/layout/header";

const categories = [
  { id: "all", name: "All tools" },
  { id: "text", name: "Text & writing" },
  { id: "data", name: "Spreadsheets & data" },
  { id: "print", name: "Documents & print" },
  { id: "digital", name: "Images & everyday tools" },
];
const popular = [
  "whitespace-compressor",
  "invoice-swift",
  "qr-generator",
  "pixel-pruner",
];
const experiments = new Set([
  "brochure-builder",
  "jar-label-generator",
  "pixel-pruner",
  "label-creator",
  "table-tuner",
  "greeting-card",
  "team-taggler",
  "name-tent",
  "word-formatter",
  "zone-zapper",
]);

export default function Home() {
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const filteredTools = useMemo(() => {
    const words = query.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
    return ALL_TOOLS.filter(
      (tool) =>
        (category === "all" || tool.category === category) &&
        words.every((word) =>
          `${tool.name} ${tool.description} ${tool.keywords.join(" ")}`
            .toLocaleLowerCase()
            .includes(word),
        ),
    );
  }, [category, query]);

  return (
    <main id="main-content">
      <section className="border-b bg-card/50">
        <div className="container mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          <p className="mb-3 text-sm font-semibold text-primary">
            Simple tools for everyday tasks
          </p>
          <h1 className="max-w-3xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            What do you need to get done?
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            Clean up text, fix a spreadsheet, make an invoice, or resize a
            photo. Pick a tool and start right away.
          </p>
          <div className="relative mt-7 max-w-2xl">
            <Search
              className="pointer-events-none absolute left-4 top-4 h-5 w-5 text-muted-foreground"
              aria-hidden="true"
            />
            <label className="sr-only" htmlFor="tool-search">
              Find a tool by task
            </label>
            <input
              id="tool-search"
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setCategory("all");
              }}
              placeholder="Try ‘invoice’, ‘extra spaces’, or ‘resize image’"
              className="min-h-14 w-full rounded-xl border bg-background py-3 pl-12 pr-12 text-base shadow-sm focus-visible:outline-2 focus-visible:outline-ring"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-1 top-1 flex h-12 w-11 items-center justify-center rounded-lg hover:bg-muted"
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </div>
          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
            <span>No sign-in needed for standard tools</span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" /> Files are
              processed in your browser
            </span>
          </div>
          {!query && (
            <div className="mt-6 flex flex-wrap items-center gap-2 text-sm">
              <span className="mr-1 text-muted-foreground">Start with:</span>
              {popular.map((slug) => {
                const tool = ALL_TOOLS.find((tool) => tool.slug === slug)!;
                return (
                  <Link
                    key={slug}
                    href={`/tools/${slug}`}
                    className="rounded-full border bg-background px-3 py-2 font-medium hover:border-primary hover:text-primary"
                  >
                    {tool.name}
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>
      <section
        id="categories"
        aria-labelledby="tools-heading"
        className="container mx-auto max-w-6xl scroll-mt-20 px-4 py-8 sm:px-6 lg:px-8"
      >
        <h2 id="tools-heading" className="text-2xl font-bold">
          Find your tool
        </h2>
        <div
          role="group"
          aria-label="Tool categories"
          className="my-5 flex flex-wrap gap-2"
        >
          {categories.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={category === item.id}
              onClick={() => setCategory(item.id)}
              className={`min-h-11 rounded-lg border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-ring ${category === item.id ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:border-primary"}`}
            >
              {item.name}
            </button>
          ))}
        </div>
        <p role="status" className="mb-5 text-sm text-muted-foreground">
          {filteredTools.length} {filteredTools.length === 1 ? "tool" : "tools"}
          {query.trim()
            ? ` matching “${query.trim()}”`
            : " to help with your next task"}
        </p>
        {filteredTools.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTools.map((tool) => (
              <ToolCard
                key={tool.slug}
                title={tool.name}
                description={tool.description}
                icon={<tool.icon className="h-5 w-5" />}
                href={`/tools/${tool.slug}`}
                isPreview={experiments.has(tool.slug)}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed bg-card p-8 text-center">
            <h3 className="text-lg font-semibold">No matching tools yet</h3>
            <p className="mt-2 text-muted-foreground">
              Try a shorter search, such as “text”, “photo”, or “labels”.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setCategory("all");
              }}
              className="mt-4 min-h-11 rounded-lg border px-4 font-semibold text-primary"
            >
              Show all tools
            </button>
          </div>
        )}
      </section>
      <section
        id="pricing"
        className="container mx-auto max-w-6xl px-4 pb-10 sm:px-6 lg:px-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-card p-6">
          <div>
            <h2 className="text-lg font-semibold">Start with the free tools</h2>
            <p className="mt-1 text-base text-muted-foreground">
              Standard tools and exports are free. Pro adds advanced options.
            </p>
          </div>
          <Link
            href="/pricing"
            className="inline-flex min-h-11 items-center rounded-lg border px-4 text-sm font-semibold text-primary hover:bg-muted"
          >
            Compare plans
          </Link>
        </div>
      </section>
    </main>
  );
}
