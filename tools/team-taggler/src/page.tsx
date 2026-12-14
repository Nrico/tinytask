"use client";
import { NativeSelect } from "@tinytask/ui/forms/native-select";

import React, { useState } from "react";
import { ToolLayout } from "@tinytask/ui/layouts/tool-layout";
import { Button } from "@tinytask/ui/buttons/button";
import { Input } from "@tinytask/ui/forms/input";
import { Textarea } from "@tinytask/ui/forms/textarea";
import { Label } from "@tinytask/ui/forms/label";
import { Shuffle, Trophy } from "lucide-react";

type Result =
  | { mode: "pick"; name: string }
  | { mode: "groups"; groups: string[][] };
export default function TeamTagglerPage() {
  const [namesInput, setNamesInput] = useState(
    "Alice\nBob\nCharlie\nDavid\nEve\nFrank\nGrace\nHank",
  );
  const [mode, setMode] = useState<"pick" | "groups">("pick");
  const [numGroups, setNumGroups] = useState(2);
  const [result, setResult] = useState<Result | null>(null);
  const [copyStatus, setCopyStatus] = useState("");
  const names = namesInput
    .split("\n")
    .map((name) => name.trim())
    .filter(Boolean);
  const validGroups =
    Number.isInteger(numGroups) && numGroups >= 2 && numGroups <= names.length;
  function run() {
    setCopyStatus("");
    if (!names.length) return;
    if (mode === "pick") {
      setResult({
        mode,
        name: names[Math.floor(Math.random() * names.length)],
      });
      return;
    }
    if (!validGroups) return;
    const shuffled = [...names];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    const groups: string[][] = Array.from({ length: numGroups }, () => []);
    shuffled.forEach((name, index) => groups[index % numGroups].push(name));
    setResult({ mode, groups });
  }
  async function copy() {
    if (!result) return;
    const text =
      result.mode === "pick"
        ? result.name
        : result.groups
            .map((group, index) => `Team ${index + 1}\n${group.join("\n")}`)
            .join("\n\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopyStatus("Copied");
    } catch {
      setCopyStatus("Could not copy. Select and copy the result manually.");
    }
  }
  return (
    <ToolLayout
      title="Pick a name or make teams"
      description="Choose randomly or split a list into balanced teams."
      sidebarContent={
        <div className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="team-mode">What would you like to do?</Label>
            <NativeSelect
              id="team-mode"
              value={mode}
              onChange={(e) => {
                setMode(e.target.value as "pick" | "groups");
                setResult(null);
              }}
              className="min-h-11 w-full rounded-lg border bg-background px-3 text-base"
            >
              <option value="pick">Pick a name</option>
              <option value="groups">Make teams</option>
            </NativeSelect>
          </div>
          {mode === "groups" && (
            <div className="space-y-2">
              <Label htmlFor="team-count">Number of teams</Label>
              <Input
                id="team-count"
                type="number"
                min={2}
                max={Math.max(2, names.length)}
                value={numGroups || ""}
                onChange={(e) => {
                  setNumGroups(Number(e.target.value));
                  setResult(null);
                }}
              />
              <p className="text-sm text-muted-foreground">
                Choose 2 to {Math.max(2, names.length)} teams. Teams differ by
                at most one person.
              </p>
            </div>
          )}
          <Button
            className="w-full gap-2"
            onClick={run}
            disabled={!names.length || (mode === "groups" && !validGroups)}
          >
            {mode === "pick" ? (
              <Trophy className="h-4 w-4" />
            ) : (
              <Shuffle className="h-4 w-4" />
            )}
            {mode === "pick" ? "Pick a name" : "Make teams"}
          </Button>
        </div>
      }
      previewContent={
        <div className="grid gap-5 xl:grid-cols-2">
          <div className="rounded-xl border bg-background p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <label className="font-semibold" htmlFor="team-names">
                Names, one per line
              </label>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setNamesInput("");
                  setResult(null);
                }}
              >
                Clear
              </Button>
            </div>
            <Textarea
              id="team-names"
              className="min-h-80 text-base"
              value={namesInput}
              onChange={(e) => {
                setNamesInput(e.target.value);
                setResult(null);
                setCopyStatus("");
              }}
            />
            <p className="mt-3 text-sm text-muted-foreground">
              {names.length} entries. Repeated names count as separate entries.
            </p>
            <Button
              className="mt-4 w-full lg:hidden"
              onClick={run}
              disabled={!names.length || (mode === "groups" && !validGroups)}
            >
              {mode === "pick" ? "Pick a name" : "Make teams"}
            </Button>
          </div>
          <div className="rounded-xl border bg-background p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-semibold">Result</h2>
              <Button
                size="sm"
                variant="outline"
                disabled={!result}
                onClick={copy}
              >
                Copy result
              </Button>
            </div>
            <div aria-live="polite">
              {!result ? (
                <p className="py-12 text-center text-muted-foreground">
                  Add your names, choose an option, and run the selection.
                </p>
              ) : result.mode === "pick" ? (
                <p className="break-words py-12 text-center text-4xl font-bold text-primary">
                  {result.name}
                </p>
              ) : (
                <div className="space-y-4">
                  {result.groups.map((group, index) => (
                    <section key={index} className="rounded-lg border p-4">
                      <h3 className="mb-2 font-semibold">
                        Team {index + 1} · {group.length} people
                      </h3>
                      <ul className="list-inside list-disc space-y-1">
                        {group.map((name, index) => (
                          <li key={index} className="break-words">
                            {name}
                          </li>
                        ))}
                      </ul>
                    </section>
                  ))}
                </div>
              )}
            </div>
            <p role="status" className="mt-3 text-sm text-muted-foreground">
              {copyStatus}
            </p>
          </div>
        </div>
      }
    />
  );
}
