"use client";
import { Textarea } from "@tinytask/ui/forms/textarea";

import { ToolLayout } from "@tinytask/ui/layouts/tool-layout";
import React, { useState } from "react";
import { FileUploader } from "./components/file-uploader";
import { StyleSelector } from "./components/style-selector";
import {
  DocStyle,
  extractTextFromDocx,
  generateFormattedDoc,
} from "./lib/word-utils";
import { Button } from "@tinytask/ui/buttons/button";
import { Input } from "@tinytask/ui/forms/input";
import { Label } from "@tinytask/ui/forms/label";
import { Download, FileText, ArrowRight, Loader2 } from "lucide-react";
import { saveAs } from "file-saver";

export default function WordFormatterPage() {
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState<string>("");
  const [style, setStyle] = useState<DocStyle>("modern");
  const [title, setTitle] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFileSelect = async (selectedFile: File) => {
    setFile(selectedFile);
    setIsProcessing(true);
    try {
      const extractedText = await extractTextFromDocx(selectedFile);
      setText(extractedText);
    } catch (error) {
      console.error("Error extracting text:", error);
      alert("Failed to extract text from file.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownload = async () => {
    if (!text) return;
    setIsProcessing(true);
    try {
      const blob = await generateFormattedDoc(text, { style, title });
      saveAs(blob, `formatted_${title || "document"}.docx`);
    } catch (error) {
      console.error("Error generating document:", error);
      alert("Failed to generate document.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleExportMarkdown = () => {
    if (!text) return;
    // Simple conversion: just use the text as is if it's already plain,
    // but since this tool is for cleaning word docs, the output is usually plain text.
    // We can wrap it in a markdown file download.
    const blob = new Blob([text], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title || "document"}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <ToolLayout
      title="Format a document"
      description="Format text or a Word file into a downloadable document."
      sidebarContent={
        <div className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="document-title">Document title (optional)</Label>
            <Input
              id="document-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="For example, Project update"
            />
          </div>
          <div className="space-y-3">
            <h3 className="font-semibold">Document style</h3>
            <StyleSelector selectedStyle={style} onSelect={setStyle} />
          </div>
        </div>
      }
      previewContent={
        <div className="space-y-5">
          <div className="rounded-xl border bg-background p-5">
            <h2 className="mb-3 font-semibold">Open a Word file</h2>
            <FileUploader onFileSelect={handleFileSelect} selectedFile={file} />
          </div>
          <div className="rounded-xl border bg-background p-5">
            <label className="mb-3 block font-semibold" htmlFor="document-text">
              Or paste and edit your text
            </label>
            <Textarea
              id="document-text"
              className="min-h-80 w-full rounded-lg border bg-background p-4 text-base focus-visible:outline-2 focus-visible:outline-ring"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste your text here..."
            />
          </div>
          <p role="status" className="text-sm text-muted-foreground">
            {isProcessing
              ? "Preparing your document…"
              : `${text.length.toLocaleString()} characters`}
          </p>
        </div>
      }
      actions={
        <div className="space-y-3">
          <Button
            className="w-full gap-2"
            disabled={!text.trim() || isProcessing}
            onClick={handleDownload}
          >
            <Download className="h-4 w-4" /> Download Word document
          </Button>
          <Button
            variant="outline"
            className="w-full"
            disabled={!text.trim() || isProcessing}
            onClick={handleExportMarkdown}
          >
            Download text as Markdown
          </Button>
        </div>
      }
    />
  );
}
