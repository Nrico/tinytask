# Adding a New TinyTask Tool

TinyTask is designed to be highly modular. To add a new tool, follow this step-by-step guide to keep the codebase clean, organized, and easy to maintain.

---

## Step 1: Create the Tool Folder

Create a folder in `tools/` with your tool's URL-friendly slug name:

```bash
mkdir -p tools/your-tool-slug/src/components
mkdir -p tools/your-tool-slug/src/lib
```

## Step 2: Add Configuration Files

Every tool requires a `package.json`, a `config.json`, and a `README.md`.

### 1. `package.json`

Create `tools/your-tool-slug/package.json` and declare it as a private workspace package:

```json
{
  "name": "@tinytask/tool-your-tool-slug",
  "version": "0.1.0",
  "private": true,
  "main": "src/page.tsx",
  "dependencies": {
    "@tinytask/ui": "*",
    "@tinytask/brand": "*",
    "@tinytask/utils": "*"
  }
}
```

### 2. `config.json`

Create `tools/your-tool-slug/config.json` defining metadata fields:

```json
{
  "name": "Your Tool Name",
  "slug": "your-tool-slug",
  "description": "Short, catchy description of what your tool does.",
  "category": "utilities",
  "status": "active",
  "sharedTheme": "light"
}
```

- **`category`**: Can be `utilities`, `documents`, or `data`.
- **`status`**: Can be `active`, `beta`, or `coming-soon`.
- **`sharedTheme`**: Can be `light` or `dark`.

### 3. `README.md`

Create a brief `README.md` summarizing the tool's features:

```markdown
# Your Tool Name

Short description...

## Features
- Feature A
- Feature B
```

---

## Step 3: Implement your Tool Page

Create your entry point at `tools/your-tool-slug/src/page.tsx`:

```tsx
"use client"

import { useState } from "react"
import { ToolLayout } from "@tinytask/ui/layouts/tool-layout"
import { ToolPanel } from "@tinytask/ui/layouts/tool-panel"
import { Textarea } from "@tinytask/ui/forms/textarea"
import { CopyButton } from "@tinytask/ui/buttons/copy-button"

export default function YourToolPage() {
  const [text, setText] = useState("")
  const result = text.trim()
  return <ToolLayout
    title="Clean up your text"
    description="Paste text, review the changes, and copy the result."
    sidebarContent={<p>Put task-specific options here.</p>}
    previewContent={<div className="grid w-full gap-5 xl:grid-cols-2">
      <ToolPanel title="Your text">
        <Textarea aria-label="Your text" value={text} onChange={event => setText(event.target.value)} />
      </ToolPanel>
      <ToolPanel title="Result" actions={<CopyButton text={result} />}>
        <Textarea aria-label="Result" readOnly value={result} />
      </ToolPanel>
    </div>}
  />
}
```

> [!IMPORTANT]
> **Component Primitives**: Always import primitives (like `Button`, `Card`, `Input`) from the `@tinytask/ui` package rather than creating local styling variants, to preserve a unified brand aesthetic.

---

## Step 4: Register your Tool

To integrate your tool into the application:

1. Add the workspace package to `transpilePackages` in `apps/web/next.config.ts`.
2. Add its task title, description, and quick-start steps to `packages/ui/layouts/tool-catalog.ts`.
3. Add its slug, category, icon, and search keywords to the tool definitions in `apps/web/src/components/layout/header.tsx`.
4. Run `npm install` from the repository root to link the workspace.
5. Run `npm run dev`. The router-generation script discovers tool workspaces and writes the route mapping and static parameters; do not edit the generated route by hand.
6. Open `http://localhost:3000/tools/your-tool-slug` and verify its input-to-result flow, including phone edit and result views.


## Shared interaction rules

- Keep Tailwind and the existing brand tokens. Import `Input`, `Textarea`, `NativeSelect`, `Select`, `Button`, and other controls from `@tinytask/ui`; avoid per-tool replacements.
- Use `ToolLayout` for every tool. Register its title, short description, and three quick-start steps in `packages/ui/layouts/tool-catalog.ts`.
- Set `inputLocation: "options"` and `workspaceLabel: "Preview"` for a tool whose details are entered in the sidebar. Phones then open the edit view first. Text tools keep their input and result together.
- Use `ToolPanel` for text-editor panes so toolbars wrap and controls remain reachable on small screens.
- Use `CopyButton` for clipboard output. Set `html` plus readable `text` for a formatted signature; label raw code actions `Copy HTML`.
- Connect every visible field label to its input. Repeated rows need unique IDs derived from the row ID, never the same static ID for every row.
- Use shared file upload and color controls for inline validation. Report success only after the operation succeeds.
- Keep fields at least 16px and touch controls at least 44px in the app UI. Paper previews may keep their physical print sizing inside a horizontally scrollable region.
- Check phone edit and result views, keyboard navigation, and a representative input-to-output flow before publishing. Keep print styles confined to printable content.
