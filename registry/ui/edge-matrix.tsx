"use client";

import * as React from "react";

export interface EdgeNode {
  id: string;
  city: string;
  x: number;
  y: number;
  baseMs: number;
}

export type RoutingMode = "Anycast" | "Regional" | "Failover";

export interface EdgeRoutingMatrixProps {
  theme?: "dark" | "light";
  nodes?: EdgeNode[];
  defaultOrigin?: string;
  defaultTarget?: string;
  defaultMode?: RoutingMode;
  className?: string;
}

const DEFAULT_NODES: EdgeNode[] = [
  { id: "sfo1", city: "San Francisco", x: 14, y: 38, baseMs: 12 },
  { id: "iad1", city: "Washington, D.C.", x: 32, y: 36, baseMs: 18 },
  { id: "gru1", city: "São Paulo", x: 38, y: 76, baseMs: 42 },
  { id: "lhr1", city: "London", x: 52, y: 26, baseMs: 24 },
  { id: "fra1", city: "Frankfurt", x: 60, y: 34, baseMs: 21 },
  { id: "sin1", city: "Singapore", x: 76, y: 66, baseMs: 36 },
  { id: "hnd1", city: "Tokyo", x: 86, y: 36, baseMs: 29 },
  { id: "syd1", city: "Sydney", x: 88, y: 80, baseMs: 47 },
];

export function EdgeRoutingMatrix({
  theme = "dark",
  nodes = DEFAULT_NODES,
  defaultOrigin = "iad1",
  defaultTarget = "fra1",
  defaultMode = "Anycast",
  className = "",
}: EdgeRoutingMatrixProps) {
  const dark = theme === "dark";
  const [originId, setOriginId] = React.useState<string>(defaultOrigin);
  const [targetId, setTargetId] = React.useState<string>(defaultTarget);
  const [mode, setMode] = React.useState<RoutingMode>(defaultMode);
  const [selectingOrigin, setSelectingOrigin] = React.useState<boolean>(false);

  const origin = nodes.find((n) => n.id === originId) ?? nodes[1] ?? nodes[0];
  const target = nodes.find((n) => n.id === targetId) ?? nodes[4] ?? nodes[0];

  const handleNodeClick = (id: string) => {
    if (selectingOrigin) {
      if (id !== targetId) setOriginId(id);
      setSelectingOrigin(false);
    } else if (id === originId) {
      setSelectingOrigin(true);
    } else {
      setTargetId(id);
    }
  };

  const midX = mode === "Failover" ? (origin.x + target.x) / 2 : target.x;
  const midY =
    mode === "Failover"
      ? Math.min(90, Math.max(origin.y, target.y) + 14)
      : origin.y;

  const pathD =
    mode === "Failover"
      ? `M ${origin.x} ${origin.y} L ${origin.x} ${midY} L ${midX} ${midY} L ${midX} ${target.y} L ${target.x} ${target.y}`
      : `M ${origin.x} ${origin.y} L ${midX} ${midY} L ${target.x} ${target.y}`;

  const manhattanDist =
    Math.abs(origin.x - target.x) + Math.abs(origin.y - target.y);
  const modeMultiplier =
    mode === "Anycast" ? 1 : mode === "Regional" ? 1.18 : 1.45;
  const computedLatency = Math.round(
    (origin.baseMs + manhattanDist * 1.15) * modeMultiplier
  );
  const hopCount = mode === "Anycast" ? 2 : mode === "Regional" ? 3 : 4;

  const rootSurface = dark
    ? "bg-black text-[#EDEDED] border-[#222222]"
    : "bg-white text-[#111111] border-[#E5E5E5]";
  const borderCol = dark ? "border-[#222222]" : "border-[#E5E5E5]";
  const surfaceCol = dark ? "bg-[#080808]" : "bg-[#FAFAFA]";
  const gridStroke = dark ? "#1A1A1A" : "#ECECEC";
  const activeStroke = dark ? "#FFFFFF" : "#000000";
  const mutedText = dark ? "text-[#888888]" : "text-[#666666]";

  return (
    <div className={`flex w-full flex-col gap-4 border p-5 ${rootSurface} ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className={`inline-flex rounded-[4px] border ${borderCol}`}>
          {(["Anycast", "Regional", "Failover"] as RoutingMode[]).map((m, idx) => {
            const active = mode === m;
            return (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`cursor-pointer px-3 py-1 font-mono text-[11px] transition-colors ${
                  idx > 0 ? `border-l ${borderCol}` : ""
                } ${
                  active
                    ? dark
                      ? "bg-white font-medium text-black"
                      : "bg-black font-medium text-white"
                    : dark
                      ? "bg-transparent text-[#888888] hover:text-white"
                      : "bg-transparent text-[#666666] hover:text-black"
                }`}
              >
                {m}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setSelectingOrigin((prev) => !prev)}
          className={`cursor-pointer rounded-[4px] border px-2.5 py-1 font-mono text-[11px] transition-colors ${borderCol} ${
            selectingOrigin
              ? dark
                ? "bg-white text-black"
                : "bg-black text-white"
              : mutedText
          }`}
        >
          {selectingOrigin
            ? "Select Origin Node..."
            : `Origin: ${origin.id.toUpperCase()}`}
        </button>
      </div>

      <div
        className={`relative h-[220px] w-full overflow-hidden border ${borderCol} ${surfaceCol}`}
      >
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="h-full w-full"
          role="img"
          aria-label="Orthogonal Edge Routing Grid"
        >
          {[20, 40, 60, 80].map((v) => (
            <React.Fragment key={v}>
              <line x1={v} y1={0} x2={v} y2={100} stroke={gridStroke} strokeWidth="0.3" />
              <line x1={0} y1={v} x2={100} y2={v} stroke={gridStroke} strokeWidth="0.3" />
            </React.Fragment>
          ))}

          <line
            x1={origin.x}
            y1={origin.y}
            x2={target.x}
            y2={target.y}
            stroke={dark ? "#2A2A2A" : "#D4D4D4"}
            strokeWidth="0.35"
            strokeDasharray="1.2 1.2"
          />

          <path
            d={pathD}
            fill="none"
            stroke={activeStroke}
            strokeWidth="0.7"
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {nodes.map((node) => {
          const isOrigin = node.id === originId;
          const isTarget = node.id === targetId;
          const isActive = isOrigin || isTarget;
          return (
            <button
              key={node.id}
              type="button"
              onClick={() => handleNodeClick(node.id)}
              style={{ left: `${node.x}%`, top: `${node.y}%` }}
              className="group absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer focus:outline-none"
              title={`${node.id.toUpperCase()} — ${node.city}`}
            >
              <span
                className={`block h-2.5 w-2.5 border transition-transform group-hover:scale-125 ${
                  isOrigin
                    ? dark
                      ? "border-white bg-white"
                      : "border-black bg-black"
                    : isTarget
                      ? dark
                        ? "border-white bg-black ring-2 ring-white/40"
                        : "border-black bg-white ring-2 ring-black/30"
                      : dark
                        ? "border-[#444444] bg-[#0A0A0A] group-hover:border-white"
                        : "border-[#BDBDBD] bg-white group-hover:border-black"
                }`}
              />
              <span
                className={`pointer-events-none absolute top-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-[10px] tracking-tight ${
                  isActive
                    ? dark
                      ? "font-semibold text-white"
                      : "font-semibold text-black"
                    : dark
                      ? "text-[#666666] group-hover:text-[#CCCCCC]"
                      : "text-[#888888] group-hover:text-black"
                }`}
              >
                {node.id}
              </span>
            </button>
          );
        })}
      </div>

      <div
        className={`grid grid-cols-3 divide-x border ${borderCol} ${
          dark ? "divide-[#222222]" : "divide-[#E5E5E5]"
        } font-mono text-[11px]`}
      >
        <div className="px-3 py-2">
          <div className={`text-[10px] uppercase ${mutedText}`}>Route</div>
          <div className="mt-0.5 font-medium tabular-nums">
            {origin.id.toUpperCase()} → {target.id.toUpperCase()}
          </div>
        </div>
        <div className="px-3 py-2">
          <div className={`text-[10px] uppercase ${mutedText}`}>Est. RTT</div>
          <div className="mt-0.5 font-medium tabular-nums">{computedLatency} ms</div>
        </div>
        <div className="px-3 py-2">
          <div className={`text-[10px] uppercase ${mutedText}`}>Hops / Mode</div>
          <div className="mt-0.5 font-medium tabular-nums">
            {hopCount} · {mode}
          </div>
        </div>
      </div>
    </div>
  );
}

export default EdgeRoutingMatrix;
