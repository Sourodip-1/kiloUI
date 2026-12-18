"use client";

import * as React from "react";

export interface KeyDef {
  code: string;
  label: string;
  action: string;
}

export interface KineticKeycapSurfaceProps {
  theme?: "dark" | "light";
  keys?: KeyDef[];
  onKeyTrigger?: (key: KeyDef) => void;
  className?: string;
}

const DEFAULT_KEYS: KeyDef[] = [
  { code: "KeyK", label: "K", action: "Command" },
  { code: "KeyD", label: "D", action: "Deploy" },
  { code: "KeyL", label: "L", action: "Logs" },
  { code: "KeyB", label: "B", action: "Branch" },
  { code: "KeyG", label: "G", action: "Graph" },
  { code: "KeyT", label: "T", action: "Theme" },
];

export function KineticKeycapSurface({
  theme = "dark",
  keys = DEFAULT_KEYS,
  onKeyTrigger,
  className = "",
}: KineticKeycapSurfaceProps) {
  const dark = theme === "dark";
  const [pressedCodes, setPressedCodes] = React.useState<Record<string, boolean>>({});
  const [history, setHistory] = React.useState<string[]>([
    "K → Command",
    "D → Deploy",
  ]);
  const isHoveredRef = React.useRef<boolean>(false);
  const rootRef = React.useRef<HTMLDivElement>(null);

  const triggerKey = React.useCallback(
    (def: KeyDef) => {
      setPressedCodes((prev) => ({ ...prev, [def.code]: true }));
      setHistory((prev) => [`${def.label} → ${def.action}`, ...prev].slice(0, 4));
      onKeyTrigger?.(def);
      window.setTimeout(() => {
        setPressedCodes((prev) => ({ ...prev, [def.code]: false }));
      }, 160);
    },
    [onKeyTrigger]
  );

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const root = rootRef.current;
      const isFocusedWithin = Boolean(root && root.contains(document.activeElement));
      if (!isHoveredRef.current && !isFocusedWithin) return;
      if (
        document.activeElement?.tagName === "INPUT" ||
        document.activeElement?.tagName === "TEXTAREA"
      ) {
        return;
      }
      const match = keys.find((k) => k.code === e.code);
      if (match && !e.repeat) {
        triggerKey(match);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [keys, triggerKey]);

  const rootSurface = dark
    ? "bg-black text-[#EDEDED] border-[#222222]"
    : "bg-white text-[#111111] border-[#E5E5E5]";
  const borderCol = dark ? "border-[#222222]" : "border-[#E5E5E5]";
  const mutedText = dark ? "text-[#888888]" : "text-[#666666]";

  return (
    <div
      ref={rootRef}
      tabIndex={0}
      onMouseEnter={() => {
        isHoveredRef.current = true;
      }}
      onMouseLeave={() => {
        isHoveredRef.current = false;
      }}
      className={`flex w-full flex-col gap-5 border p-5 outline-none ${rootSurface} ${className}`}
    >
      <div className="grid grid-cols-3 gap-3">
        {keys.map((k) => {
          const isDown = Boolean(pressedCodes[k.code]);
          return (
            <button
              key={k.code}
              type="button"
              onPointerDown={() => triggerKey(k)}
              className={`relative flex cursor-pointer flex-col justify-between rounded-[4px] border p-3 text-left transition-transform duration-75 ${
                dark
                  ? "border-[#333333] bg-[#0B0B0B] text-white"
                  : "border-[#CCCCCC] bg-white text-black"
              } ${
                isDown
                  ? "translate-y-[2px]"
                  : dark
                    ? "shadow-[0_3px_0_0_#262626]"
                    : "shadow-[0_3px_0_0_#D4D4D4]"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[14px] font-semibold">{k.label}</span>
                <span className={`font-mono text-[10px] ${mutedText}`}>KEY</span>
              </div>
              <span className={`mt-3 font-mono text-[11px] ${mutedText}`}>
                {k.action}
              </span>
            </button>
          );
        })}
      </div>

      <div
        className={`flex items-center justify-between border px-3 py-2 font-mono text-[11px] ${borderCol}`}
      >
        <span className={mutedText}>TAPE</span>
        <div className="flex items-center gap-3 overflow-hidden">
          {history.map((entry, idx) => (
            <span
              key={`${entry}-${idx}`}
              className={idx === 0 ? "" : `${mutedText} hidden sm:inline`}
            >
              {entry}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export default KineticKeycapSurface;
