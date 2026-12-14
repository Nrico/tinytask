// Only options are synced. Text, document contents, QR content, and images stay on this device.
const fields: Record<string, string[]> = {
  "qr-generator": ["size", "color", "bgColor", "codeType"],
  "case-engine": ["caseStyle", "ignoreMinorWords", "standardSentenceSpacing"],
  "sign-generator": [
    "templateId",
    "orientation",
    "icon",
    "headerColor",
    "headerTextColor",
    "borderColor",
  ],
  "greeting-card": ["layout", "zoom"],
};
export type ToolPreferences = Record<
  string,
  Record<string, string | number | boolean>
>;
export function cleanPreferences(input: unknown): ToolPreferences {
  const result: ToolPreferences = {};
  if (!input || typeof input !== "object") return result;
  for (const [tool, keys] of Object.entries(fields)) {
    const values = (input as Record<string, unknown>)[tool];
    if (!values || typeof values !== "object") continue;
    const clean: ToolPreferences[string] = {};
    for (const key of keys) {
      const value = (values as Record<string, unknown>)[key];
      if (
        (typeof value === "string" && value.length <= 100) ||
        typeof value === "boolean" ||
        (typeof value === "number" && Number.isFinite(value))
      )
        clean[key] = value;
    }
    if (Object.keys(clean).length) result[tool] = clean;
  }
  return result;
}
export function collectPreferences(): ToolPreferences {
  const result: Record<string, unknown> = {};
  for (const tool of Object.keys(fields)) {
    try {
      result[tool] = JSON.parse(
        localStorage.getItem(`tinytask:${tool}`) || "{}",
      );
    } catch {
      /* Ignore a damaged local cache. */
    }
  }
  return cleanPreferences(result);
}
export function restorePreferences(input: unknown) {
  for (const [tool, options] of Object.entries(cleanPreferences(input))) {
    let existing = {};
    try {
      existing = JSON.parse(localStorage.getItem(`tinytask:${tool}`) || "{}");
    } catch {
      /* Start a clean cache. */
    }
    localStorage.setItem(
      `tinytask:${tool}`,
      JSON.stringify({ ...existing, ...options }),
    );
  }
}
