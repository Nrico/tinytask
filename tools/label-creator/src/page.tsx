"use client";

import { ToolLayout } from "@tinytask/ui/layouts/tool-layout";
import React, { useState } from "react";
import { LabelCanvas } from "./components/label-canvas";
import { LabelControls } from "./components/label-controls";
import {
  LabelElement,
  LabelConfig,
  LabelSheetMode,
  MergeField,
} from "./types/label";
import { Button } from "@tinytask/ui/buttons/button";
import { Eye, Edit, Printer } from "lucide-react";
import * as XLSX from "xlsx";
import { averyTemplates } from "./lib/avery-templates";
import "./print.css";

export default function LabelCreatorPage() {
  const [config, setConfig] = useState<LabelConfig>({
    width: 66.675,
    height: 25.4,
    unit: "mm",
    templateId: "5160",
  });

  const [elements, setElements] = useState<LabelElement[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"edit" | "preview">("edit");
  const [sheetMode, setSheetMode] = useState<LabelSheetMode>("replicate");
  const [mergeData, setMergeData] = useState<Record<string, string>[]>([]);
  const [mergeFields, setMergeFields] = useState<MergeField[]>([]);

  const handleAddElement = (type: LabelElement["type"]) => {
    const newElement: LabelElement = {
      id: crypto.randomUUID(),
      type,
      content: type === "text" ? "New Text" : "https://tinytask.app",
      x: 5,
      y: 5,
      fontSize: 12,
      fontFamily: "var(--font-inter)",
      width: 32,
      height: 32,
    };
    setElements([...elements, newElement]);
    setSelectedId(newElement.id);
  };

  const handleUpdateElement = (id: string, updates: Partial<LabelElement>) => {
    setElements(
      elements.map((el) => (el.id === id ? { ...el, ...updates } : el)),
    );
  };

  const handleDeleteElement = (id: string) => {
    setElements(elements.filter((el) => el.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  const handleFileUpload = async (file: File) => {
    try {
      const data = await file.arrayBuffer();
      const workbook = XLSX.read(data);
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData =
        XLSX.utils.sheet_to_json<Record<string, string>>(worksheet);

      if (jsonData.length > 0) {
        setMergeData(jsonData);
        const keys = Object.keys(jsonData[0]);
        setMergeFields(keys.map((key) => ({ key, value: jsonData[0][key] })));
      }
    } catch {
      window.alert(
        "Could not open this spreadsheet. Try an Excel or CSV file.",
      );
    }
  };

  const handleInsertMergeField = (key: string) => {
    if (selectedId) {
      const el = elements.find((e) => e.id === selectedId);
      if (el && el.type === "text") {
        handleUpdateElement(selectedId, { content: el.content + ` {${key}}` });
      }
    } else {
      // Create new text element with field
      const newElement: LabelElement = {
        id: crypto.randomUUID(),
        type: "text",
        content: `{${key}}`,
        x: 5,
        y: 5,
        fontSize: 12,
        fontFamily: "var(--font-inter)",
      };
      setElements([...elements, newElement]);
      setSelectedId(newElement.id);
    }
  };

  const handlePrint = () => {
    setViewMode("preview");
    setTimeout(() => {
      window.print();
    }, 500);
  };

  const selectedElement = elements.find((el) => el.id === selectedId);

  return (
    <ToolLayout
      title="Make sheet labels"
      description="Design labels using an Avery sheet template."
      sidebarContent={
        <LabelControls
          config={config}
          onConfigChange={setConfig}
          onAddElement={handleAddElement}
          selectedElement={selectedElement}
          onUpdateElement={handleUpdateElement}
          onDeleteElement={handleDeleteElement}
          onPrint={handlePrint}
          mode={sheetMode}
          onModeChange={setSheetMode}
          onFileUpload={handleFileUpload}
          mergeFields={mergeFields}
          onInsertMergeField={handleInsertMergeField}
        />
      }
      previewContent={
        <div className="space-y-4">
          <div
            className="flex flex-wrap gap-2 print:hidden"
            role="group"
            aria-label="Label view"
          >
            <Button
              variant={viewMode === "edit" ? "default" : "outline"}
              aria-pressed={viewMode === "edit"}
              onClick={() => setViewMode("edit")}
            >
              <Edit className="mr-2 h-4 w-4" /> Edit label
            </Button>
            <Button
              variant={viewMode === "preview" ? "default" : "outline"}
              aria-pressed={viewMode === "preview"}
              onClick={() => setViewMode("preview")}
            >
              <Eye className="mr-2 h-4 w-4" /> Preview sheet
            </Button>
          </div>
          <div className="overflow-auto rounded-lg bg-muted/20 p-4 print:p-0">
            <LabelCanvas
              elements={elements}
              config={config}
              selectedId={selectedId}
              onSelect={setSelectedId}
              onUpdate={handleUpdateElement}
              viewMode={viewMode}
              sheetMode={sheetMode}
              mergeData={mergeData}
            />
          </div>
        </div>
      }
      actions={
        <Button
          className="w-full gap-2"
          onClick={handlePrint}
          disabled={!elements.length}
        >
          <Printer className="h-4 w-4" /> Print or save PDF
        </Button>
      }
    />
  );
}
