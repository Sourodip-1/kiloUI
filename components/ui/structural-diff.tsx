"use client";

import * as React from "react";

export interface DiffLine {
  id: number;
  oldNum: number | null;
  newNum: number | null;
  type: "ctx" | "del" | "add";
  region: "header" | "grid" | "footer";
  code: string;
}

export interface StructuralDiffInspectorProps {
  theme?: "dark" | "light";
  lines?: DiffLine[];
  fileName?: string;
  className?: string;
}

const DEFAULT_DIFF_LINES: DiffLine[] = [
  { id: 1, oldNum: 12, newNum: 12, type: "ctx", region: "header", code: "export function Shell({ children }) {" },
  { id: 2, oldNum: 13, newNum: null, type: "del", region: "header", code: '  return <header className="rounded-full shadow-lg">' },
  { id: 3, oldNum: null, newNum: 13, type: "add", region: "header", code: '  return <header className="border-b border-hairline">' },
  { id: 4, oldNum: 14, newNum: 14, type: "ctx", region: "grid", code: '    <main className="grid grid-cols-12">' },
  { id: 5, oldNum: 15, newNum: null, type: "del", region: "grid", code: '      <div className="gap-8 p-6">{children}</div>' },
  { id: 6, oldNum: null, newNum: 15, type: "add", region: "grid", code: '      <div className="divide-x border-x">{children}</div>' },
  { id: 7, oldNum: 16, newNum: null, type: "del", region: "footer", code: '    <footer className="opacity-50" />' },
  { id: 8, oldNum: null, newNum: 16, type: "add", region: "footer", code: '    <footer className="border-t font-mono text-xs" />' },
];

export function StructuralDiffInspector({
  theme = "dark",
  lines = DEFAULT_DIFF_LINES,
  fileName = "app/shell.tsx",
  className = "",
}: StructuralDiffInspectorProps) {
  const dark = theme === "dark";
  const [activeRegion, setActiveRegion] = React.useState<"header" | "grid" | "footer">("grid");
  const [showDeleted, setShowDeleted] = React.useState<boolean>(true);

  const visibleLines = React.useMemo(
    () => (showDeleted ? lines : lines.filter((l) => l.type !== "del")),
    [lines, showDeleted]
  );

  const adds = lines.filter((l) => l.type === "add").length;
  const dels = lines.filter((l) => l.type === "del").length;

  const rootSurface = dark
    ? "bg-black text-[#EDEDED] border-[#222222]"
    : "bg-white text-[#111111] border-[#E5E5E5]";
  const borderCol = dark ? "border-[#222222]" : "border-[#E5E5E5]";
  const mutedText = dark ? "text-[#888888]" : "text-[#666666]";

  return (
    <div className={`flex w-full flex-col gap-4 border p-5 ${rootSurface} ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
        <span className={mutedText}>
          {fileName} · +{adds} -{dels}
        </span>
        <button
          type="button"
          onClick={() => setShowDeleted((v) => !v)}
          className={`cursor-pointer rounded-[4px] border px-2.5 py-1 transition-colors ${borderCol} ${
            dark ? "hover:border-white" : "hover:border-black"
          }`}
        >
          {showDeleted ? "View: Unified Diff" : "View: Result Only"}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_190px]">
        <div className={`overflow-x-auto border ${borderCol} font-mono text-[11px] leading-6`}>
          {visibleLines.map((line) => {
            const isHighlighted = line.region === activeRegion;
            const prefix = line.type === "add" ? "+" : line.type === "del" ? "-" : " ";
            const rowBg =
              line.type === "add"
                ? dark
                  ? "bg-[#141414] text-white"
                  : "bg-[#F2F2F2] text-black"
                : line.type === "del"
                  ? dark
                    ? "bg-[#090909] text-[#666666] line-through"
                    : "bg-[#FAFAFA] text-[#999999] line-through"
                  : dark
                    ? "text-[#888888]"
                    : "text-[#666666]";

            return (
              <div
                key={line.id}
                onMouseEnter={() => setActiveRegion(line.region)}
                onClick={() => setActiveRegion(line.region)}
                className={`flex cursor-pointer items-center border-l-2 px-2.5 transition-colors ${rowBg} ${
                  isHighlighted
                    ? dark
                      ? "border-l-white"
                      : "border-l-black"
                    : "border-l-transparent"
                }`}
              >
                <span className="w-6 shrink-0 select-none text-[10px] opacity-50 tabular-nums">
                  {line.newNum ?? line.oldNum}
                </span>
                <span className="w-4 shrink-0 select-none font-semibold">{prefix}</span>
                <span className="whitespace-pre">{line.code}</span>
              </div>
            );
          })}
        </div>

        <div className={`flex flex-col justify-between border p-3 ${borderCol}`}>
          <div className={`font-mono text-[10px] tracking-wider uppercase ${mutedText}`}>
            AST Target: {activeRegion}
          </div>

          <div className="my-3 flex flex-1 flex-col gap-2">
            {(["header", "grid", "footer"] as const).map((region) => {
              const active = activeRegion === region;
              const heightClass =
                region === "header"
                  ? "h-7"
                  : region === "grid"
                    ? "min-h-[72px] flex-1"
                    : "h-6";
              return (
                <button
                  key={region}
                  type="button"
                  onMouseEnter={() => setActiveRegion(region)}
                  onClick={() => setActiveRegion(region)}
                  className={`flex cursor-pointer items-center justify-center border font-mono text-[10px] uppercase transition-colors ${heightClass} ${
                    active
                      ? dark
                        ? "border-white bg-white font-semibold text-black"
                        : "border-black bg-black font-semibold text-white"
                      : dark
                        ? "border-[#2A2A2A] bg-[#0B0B0B] text-[#666666]"
                        : "border-[#DDDDDD] bg-[#FAFAFA] text-[#888888]"
                  }`}
                >
                  {region}
                </button>
              );
            })}
          </div>

          <div className={`font-mono text-[10px] ${mutedText}`}>
            Hover diff lines to inspect
          </div>
        </div>
      </div>
    </div>
  );
}

export default StructuralDiffInspector;
