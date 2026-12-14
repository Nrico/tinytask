"use client";

import { ToolLayout } from "@tinytask/ui/layouts/tool-layout";
import React, { useState, useEffect } from "react";
import { Button } from "@tinytask/ui/buttons/button";
import { Input } from "@tinytask/ui/forms/input";
import { Label } from "@tinytask/ui/forms/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@tinytask/ui/cards/card";
import { Printer, Download, Sparkles, RefreshCw } from "lucide-react";
import "./print.css";

export default function JarLabelGeneratorPage() {
  const [options, setOptions] = useState({
    title: "Jar Label",
    subtitle: "Homemade with Love",
    themeColor: "#4f46e5",
    textColor: "#ffffff",
    fontSize: 24,
    width: 250,
    height: 150,
  });

  const [exampleLoaded, setExampleLoaded] = useState(false);

  const handlePrint = () => {
    window.print();
  };

  const loadExample = () => {
    setOptions({
      title: "Strawberry Jam",
      subtitle: "Batch #4 - May 2026",
      themeColor: "#e11d48",
      textColor: "#ffffff",
      fontSize: 26,
      width: 250,
      height: 150,
    });
    setExampleLoaded(true);
  };

  return (
    <>
      <ToolLayout
        title="Make jar and product labels"
        description="Create simple labels for jars, gifts, and products."
        sidebarContent={
          <div className="space-y-5">
            <Button variant="outline" onClick={loadExample}>
              Try an example
            </Button>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Label Title</Label>
                <Input
                  id="title"
                  value={options.title}
                  onChange={(e) =>
                    setOptions({ ...options, title: e.target.value })
                  }
                  placeholder="Enter title text"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="subtitle">Subtitle / Description</Label>
                <Input
                  id="subtitle"
                  value={options.subtitle}
                  onChange={(e) =>
                    setOptions({ ...options, subtitle: e.target.value })
                  }
                  placeholder="Enter subtitle text"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="themeColor">Theme Color</Label>
                  <div className="flex gap-2">
                    <Input
                      id="themeColor"
                      type="color"
                      value={options.themeColor}
                      onChange={(e) =>
                        setOptions({ ...options, themeColor: e.target.value })
                      }
                      className="h-10 w-12 p-1"
                    />
                    <Input
                      value={options.themeColor}
                      onChange={(e) =>
                        setOptions({ ...options, themeColor: e.target.value })
                      }
                      className="flex-1 text-xs"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="textColor">Text Color</Label>
                  <div className="flex gap-2">
                    <Input
                      id="textColor"
                      type="color"
                      value={options.textColor}
                      onChange={(e) =>
                        setOptions({ ...options, textColor: e.target.value })
                      }
                      className="h-10 w-12 p-1"
                    />
                    <Input
                      value={options.textColor}
                      onChange={(e) =>
                        setOptions({ ...options, textColor: e.target.value })
                      }
                      className="flex-1 text-xs"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="fontSize">Font Size (px)</Label>
                <Input
                  id="fontSize"
                  type="number"
                  value={options.fontSize}
                  onChange={(e) =>
                    setOptions({ ...options, fontSize: Number(e.target.value) })
                  }
                  min={12}
                  max={60}
                />
              </div>
            </div>
          </div>
        }
        previewContent={
          <div className="flex min-h-96 flex-col items-center justify-center overflow-auto p-4">
            {/* Interactive Canvas Sheet */}
            <div
              className="flex flex-col items-center justify-center rounded-lg border shadow-lg transition-all print:block"
              style={{
                width: `${options.width}px`,
                height: `${options.height}px`,
                backgroundColor: options.themeColor,
                color: options.textColor,
                padding: "16px",
                textAlign: "center",
              }}
            >
              <div
                className="font-bold tracking-tight truncate w-full"
                style={{ fontSize: `${options.fontSize}px` }}
              >
                {options.title || "Label Title"}
              </div>
              <div className="text-sm opacity-90 mt-2 truncate w-full">
                {options.subtitle || "Label Subtitle"}
              </div>
            </div>

            <p className="text-xs text-slate-400 mt-6">
              Dimensions: {options.width}px × {options.height}px. Click "Print
              Labels" to print.
            </p>
          </div>
        }
        actions={
          <Button onClick={handlePrint} className="w-full gap-2">
            <Printer className="h-4 w-4" /> Print or save PDF
          </Button>
        }
      />
      {/* Hidden Print Wrapper */}
      <div id="jar-label-print-area" className="hidden print:block">
        <div className="flex flex-wrap gap-4 p-8 justify-center">
          {Array.from({ length: 12 }).map((_, idx) => (
            <div
              key={idx}
              className="flex flex-col items-center justify-center rounded-lg border"
              style={{
                width: `${options.width}px`,
                height: `${options.height}px`,
                backgroundColor: options.themeColor,
                color: options.textColor,
                padding: "16px",
                textAlign: "center",
                pageBreakInside: "avoid",
              }}
            >
              <div
                className="font-bold tracking-tight truncate w-full"
                style={{ fontSize: `${options.fontSize}px` }}
              >
                {options.title || "Label Title"}
              </div>
              <div className="text-sm opacity-90 mt-2 truncate w-full">
                {options.subtitle || "Label Subtitle"}
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
