"use client";

import * as React from "react";
import { RotateCcw, GripVertical, ChevronDown } from "lucide-react";
import {
  AnimatedCodeBlock,
  DEFAULT_CONFIG,
  type AnimatedCodeBlockConfig,
  type CodeChrome,
  type CodeDots,
  type CodeFrame,
  type CodePreset,
  type CodeTheme,
} from "@/registry/ui/animated-code-block";

const BORDER_COLOR = "rgba(255, 255, 255, 0.08)";
const DEFAULT_STAGE_WIDTH = 720;
const MIN_STAGE_WIDTH = 340;

interface ControlTileProps {
  label: string;
  htmlFor?: string;
  rightSlot?: React.ReactNode;
  children: React.ReactNode;
}

function ControlTile({ label, htmlFor, rightSlot, children }: ControlTileProps) {
  return (
    <div
      className="flex flex-col justify-between gap-2.5 rounded-xl px-3.5 py-3"
      style={{
        backgroundColor: "#161618",
        border: `1px solid ${BORDER_COLOR}`,
      }}
    >
      <div className="flex items-center justify-between gap-2">
        {htmlFor ? (
          <label
            htmlFor={htmlFor}
            className="text-xs font-medium tracking-tight text-[#E7E7EA]/75"
          >
            {label}
          </label>
        ) : (
          <span className="text-xs font-medium tracking-tight text-[#E7E7EA]/75">
            {label}
          </span>
        )}
        {rightSlot}
      </div>
      {children}
    </div>
  );
}

interface SelectControlProps<T extends string> {
  id: string;
  label: string;
  value: T;
  options: readonly T[];
  onChange: (value: T) => void;
}

function SelectControl<T extends string>({
  id,
  label,
  value,
  options,
  onChange,
}: SelectControlProps<T>) {
  return (
    <ControlTile label={label} htmlFor={id}>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value as T)}
          className="h-8 w-full appearance-none rounded-lg bg-[#111113] px-2.5 pr-8 text-xs font-medium text-[#E7E7EA] outline-none transition-colors cursor-pointer focus-visible:ring-1 focus-visible:ring-[#A99BFF]"
          style={{ border: `1px solid ${BORDER_COLOR}` }}
        >
          {options.map((option) => (
            <option key={option} value={option} className="bg-[#111113] text-[#E7E7EA]">
              {option}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#E7E7EA]/45"
          aria-hidden="true"
        />
      </div>
    </ControlTile>
  );
}

interface ColorControlProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}

function ColorControl({ id, label, value, onChange }: ColorControlProps) {
  return (
    <ControlTile
      label={label}
      htmlFor={id}
      rightSlot={
        <span className="font-mono text-[11px] uppercase text-[#E7E7EA]/55 tabular-nums">
          {value}
        </span>
      }
    >
      <div className="flex items-center gap-2">
        <label
          htmlFor={`${id}-picker`}
          className="relative h-8 w-10 shrink-0 overflow-hidden rounded-lg cursor-pointer"
          style={{
            backgroundColor: value,
            border: `1px solid ${BORDER_COLOR}`,
          }}
        >
          <span className="sr-only">Pick {label} color</span>
          <input
            id={`${id}-picker`}
            type="color"
            value={/^#[0-9a-fA-F]{6}$/.test(value) ? value : "#A99BFF"}
            onChange={(e) => onChange(e.target.value.toUpperCase())}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
        </label>
        <input
          id={id}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          spellCheck={false}
          className="h-8 w-full rounded-lg bg-[#111113] px-2.5 font-mono text-xs text-[#E7E7EA] outline-none focus-visible:ring-1 focus-visible:ring-[#A99BFF]"
          style={{ border: `1px solid ${BORDER_COLOR}` }}
        />
      </div>
    </ControlTile>
  );
}

interface TickedSliderControlProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  ticks: number;
  formatValue: (val: number) => string;
  accentColor: string;
  onChange: (value: number) => void;
}

function TickedSliderControl({
  id,
  label,
  value,
  min,
  max,
  step,
  ticks,
  formatValue,
  accentColor,
  onChange,
}: TickedSliderControlProps) {
  const percent = ((value - min) / (max - min)) * 100;

  return (
    <ControlTile
      label={label}
      htmlFor={id}
      rightSlot={
        <span className="font-mono text-[11px] text-[#E7E7EA]/80 tabular-nums">
          {formatValue(value)}
        </span>
      }
    >
      <div className="flex flex-col gap-1.5 pt-1">
        <div className="relative flex h-5 items-center">
          <div
            className="h-1 w-full rounded-full"
            style={{ backgroundColor: "rgba(255, 255, 255, 0.08)" }}
          >
            <div
              className="h-full rounded-full"
              style={{
                width: `${Math.min(100, Math.max(0, percent))}%`,
                backgroundColor: accentColor,
              }}
            />
          </div>
          <input
            id={id}
            type="range"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(e) => onChange(parseFloat(e.target.value))}
            className="acb-range absolute inset-0 h-full w-full cursor-pointer appearance-none bg-transparent outline-none"
            style={{ accentColor }}
          />
        </div>
        <div className="flex items-center justify-between px-0.5" aria-hidden="true">
          {Array.from({ length: ticks }).map((_, idx) => {
            const tickRatio = idx / (ticks - 1);
            const active = tickRatio * 100 <= percent + 0.5;
            return (
              <span
                key={idx}
                className="h-1.5 w-[1px] rounded-full transition-colors"
                style={{
                  backgroundColor: active
                    ? accentColor
                    : "rgba(255, 255, 255, 0.16)",
                }}
              />
            );
          })}
        </div>
      </div>
    </ControlTile>
  );
}

interface ToggleControlProps {
  id: string;
  label: string;
  checked: boolean;
  accentColor: string;
  onChange: (checked: boolean) => void;
}

function ToggleControl({
  id,
  label,
  checked,
  accentColor,
  onChange,
}: ToggleControlProps) {
  return (
    <div
      className="flex items-center justify-between gap-3 rounded-xl px-3.5 py-3"
      style={{
        backgroundColor: "#161618",
        border: `1px solid ${BORDER_COLOR}`,
      }}
    >
      <label
        htmlFor={id}
        className="text-xs font-medium tracking-tight text-[#E7E7EA]/80 cursor-pointer select-none"
      >
        {label}
      </label>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className="relative inline-flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
        style={{
          backgroundColor: checked ? accentColor : "#111113",
          border: `1px solid ${checked ? "transparent" : BORDER_COLOR}`,
          outlineColor: accentColor,
        }}
      >
        <span
          className="inline-block h-3.5 w-3.5 rounded-full transition-transform"
          style={{
            backgroundColor: checked ? "#0A0A0C" : "#E7E7EA",
            transform: checked ? "translateX(16px)" : "translateX(0px)",
          }}
        />
      </button>
    </div>
  );
}

/**
 * Interactive dark-mode playground for AnimatedCodeBlock featuring a
 * resizable preview stage and a 3-column live customization panel.
 */
export function AnimatedCodeBlockPlayground() {
  const [config, setConfig] = React.useState<AnimatedCodeBlockConfig>(DEFAULT_CONFIG);
  const [stageWidth, setStageWidth] = React.useState<number>(DEFAULT_STAGE_WIDTH);
  const [isDragging, setIsDragging] = React.useState(false);

  const stageOuterRef = React.useRef<HTMLDivElement>(null);

  const updateConfig = <K extends keyof AnimatedCodeBlockConfig>(
    key: K,
    value: AnimatedCodeBlockConfig[K]
  ) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  const handleReset = () => {
    setConfig(DEFAULT_CONFIG);
    setStageWidth(DEFAULT_STAGE_WIDTH);
  };

  const handleResizePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    const outer = stageOuterRef.current;
    if (!outer) return;

    const startX = e.clientX;
    const startWidth = stageWidth;
    const maxWidth = Math.max(MIN_STAGE_WIDTH, outer.clientWidth - 40);
    setIsDragging(true);

    const onPointerMove = (moveEvent: PointerEvent) => {
      // Since the resizable container is centered, dragging the right edge by dx
      // changes total width by 2 * dx to keep the center anchor intuitive.
      const dx = moveEvent.clientX - startX;
      const next = Math.round(
        Math.min(maxWidth, Math.max(MIN_STAGE_WIDTH, startWidth + dx * 2))
      );
      setStageWidth(next);
    };

    const onPointerUp = () => {
      setIsDragging(false);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
  };

  const handleResizeKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const maxWidth = Math.max(
      MIN_STAGE_WIDTH,
      (stageOuterRef.current?.clientWidth ?? 1024) - 40
    );
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setStageWidth((w) => Math.min(maxWidth, w + 24));
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setStageWidth((w) => Math.max(MIN_STAGE_WIDTH, w - 24));
    }
  };

  return (
    <div
      className="min-h-screen w-full px-4 py-8 sm:px-6 lg:px-8 text-[#E7E7EA]"
      style={{ backgroundColor: "#0A0A0C" }}
    >
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        {/* 1. Preview Stage (top) */}
        <section aria-label="Code block preview stage">
          <div
            ref={stageOuterRef}
            className="relative flex min-h-[420px] w-full items-center justify-center rounded-2xl p-6 sm:p-10 overflow-hidden"
            style={{
              backgroundColor: "#0A0A0C",
              border: `1px solid ${BORDER_COLOR}`,
            }}
          >
            <div
              className="relative flex max-w-full items-center justify-center"
              style={{
                width: `${stageWidth}px`,
                transition: isDragging ? "none" : "width 150ms ease",
              }}
            >
              <div className="flex w-full justify-center">
                <AnimatedCodeBlock config={config} />
              </div>

              {/* Right-edge drag handle */}
              <div
                role="separator"
                aria-orientation="vertical"
                aria-label="Resize preview width"
                aria-valuemin={MIN_STAGE_WIDTH}
                aria-valuemax={1024}
                aria-valuenow={stageWidth}
                tabIndex={0}
                onPointerDown={handleResizePointerDown}
                onKeyDown={handleResizeKeyDown}
                className="group absolute -right-4 top-1/2 flex h-14 w-5 -translate-y-1/2 cursor-ew-resize items-center justify-center rounded-md outline-none focus-visible:ring-1 focus-visible:ring-[#A99BFF]"
                style={{ touchAction: "pan-y" }}
              >
                <div
                  className="flex h-10 w-1.5 items-center justify-center rounded-full transition-colors"
                  style={{
                    backgroundColor: isDragging
                      ? config.accentColor
                      : "rgba(255, 255, 255, 0.16)",
                  }}
                >
                  <GripVertical
                    className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100 text-[#E7E7EA]"
                    aria-hidden="true"
                  />
                </div>
                <span
                  className={`pointer-events-none absolute -top-7 rounded-md px-1.5 py-0.5 font-mono text-[10px] tabular-nums transition-opacity ${
                    isDragging ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                  }`}
                  style={{
                    backgroundColor: "#161618",
                    border: `1px solid ${BORDER_COLOR}`,
                    color: "#E7E7EA",
                  }}
                >
                  {stageWidth}px
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Customize Panel (bottom) */}
        <section
          aria-labelledby="customize-heading"
          className="rounded-2xl p-5"
          style={{
            backgroundColor: "#111113",
            border: `1px solid ${BORDER_COLOR}`,
          }}
        >
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2
              id="customize-heading"
              className="text-sm font-medium tracking-tight text-[#E7E7EA]"
            >
              Customize
            </h2>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-medium text-[#E7E7EA]/80 transition-colors hover:text-[#E7E7EA] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{
                backgroundColor: "#161618",
                border: `1px solid ${BORDER_COLOR}`,
                outlineColor: config.accentColor,
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {/* Selects */}
            <SelectControl<CodePreset>
              id="acb-preset"
              label="Preset"
              value={config.preset}
              options={["Component", "Hook", "API"]}
              onChange={(v) => updateConfig("preset", v)}
            />
            <SelectControl<CodeChrome>
              id="acb-chrome"
              label="Chrome"
              value={config.chrome}
              options={["Tabs", "Window", "Minimal"]}
              onChange={(v) => updateConfig("chrome", v)}
            />
            <SelectControl<CodeFrame>
              id="acb-frame"
              label="Frame"
              value={config.frame}
              options={["Inset", "Flat", "None"]}
              onChange={(v) => updateConfig("frame", v)}
            />
            <SelectControl<CodeDots>
              id="acb-dots"
              label="Dots"
              value={config.dots}
              options={["Mono", "Color", "None"]}
              onChange={(v) => updateConfig("dots", v)}
            />
            <SelectControl<CodeTheme>
              id="acb-theme"
              label="Theme"
              value={config.theme}
              options={["Auto", "Dark", "Light"]}
              onChange={(v) => updateConfig("theme", v)}
            />

            {/* Colors */}
            <ColorControl
              id="acb-accent"
              label="Accent"
              value={config.accentColor}
              onChange={(v) => updateConfig("accentColor", v)}
            />
            <ColorControl
              id="acb-window"
              label="Window"
              value={config.windowColor}
              onChange={(v) => updateConfig("windowColor", v)}
            />
            <ColorControl
              id="acb-text"
              label="Text"
              value={config.textColor}
              onChange={(v) => updateConfig("textColor", v)}
            />

            {/* Ticked Sliders */}
            <TickedSliderControl
              id="acb-font-size"
              label="Font Size"
              value={config.fontSize}
              min={10}
              max={18}
              step={0.5}
              ticks={9}
              formatValue={(v) => `${v.toFixed(1)}px`}
              accentColor={config.accentColor}
              onChange={(v) => updateConfig("fontSize", v)}
            />
            <TickedSliderControl
              id="acb-line-height"
              label="Line Height"
              value={config.lineHeight}
              min={1.3}
              max={2.1}
              step={0.05}
              ticks={9}
              formatValue={(v) => v.toFixed(2)}
              accentColor={config.accentColor}
              onChange={(v) => updateConfig("lineHeight", v)}
            />
            <TickedSliderControl
              id="acb-radius"
              label="Radius"
              value={config.radius}
              min={0}
              max={24}
              step={2}
              ticks={7}
              formatValue={(v) => `${v}px`}
              accentColor={config.accentColor}
              onChange={(v) => updateConfig("radius", v)}
            />
            <TickedSliderControl
              id="acb-duration"
              label="Duration"
              value={config.duration}
              min={200}
              max={1400}
              step={100}
              ticks={7}
              formatValue={(v) => `${v}ms`}
              accentColor={config.accentColor}
              onChange={(v) => updateConfig("duration", v)}
            />
            <TickedSliderControl
              id="acb-interval"
              label="Interval"
              value={config.interval}
              min={1800}
              max={8000}
              step={400}
              ticks={7}
              formatValue={(v) => `${v}ms`}
              accentColor={config.accentColor}
              onChange={(v) => updateConfig("interval", v)}
            />

            {/* Toggles */}
            <ToggleControl
              id="acb-line-numbers"
              label="Line Numbers"
              checked={config.lineNumbers}
              accentColor={config.accentColor}
              onChange={(v) => updateConfig("lineNumbers", v)}
            />
            <ToggleControl
              id="acb-focus"
              label="Focus"
              checked={config.focus}
              accentColor={config.accentColor}
              onChange={(v) => updateConfig("focus", v)}
            />
            <ToggleControl
              id="acb-fit"
              label="Fit"
              checked={config.fit}
              accentColor={config.accentColor}
              onChange={(v) => updateConfig("fit", v)}
            />
            <ToggleControl
              id="acb-autoplay"
              label="Autoplay"
              checked={config.autoplay}
              accentColor={config.accentColor}
              onChange={(v) => updateConfig("autoplay", v)}
            />
            <ToggleControl
              id="acb-loop"
              label="Loop"
              checked={config.loop}
              accentColor={config.accentColor}
              onChange={(v) => updateConfig("loop", v)}
            />
            <ToggleControl
              id="acb-pause-hover"
              label="Pause On Hover"
              checked={config.pauseOnHover}
              accentColor={config.accentColor}
              onChange={(v) => updateConfig("pauseOnHover", v)}
            />
            <ToggleControl
              id="acb-copyable"
              label="Copyable"
              checked={config.copyable}
              accentColor={config.accentColor}
              onChange={(v) => updateConfig("copyable", v)}
            />
          </div>
        </section>
      </div>

      <style jsx>{`
        .acb-range::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 12px;
          height: 12px;
          border-radius: 9999px;
          background: #e7e7ea;
          border: 1px solid rgba(10, 10, 12, 0.8);
          cursor: pointer;
        }
        .acb-range::-moz-range-thumb {
          width: 12px;
          height: 12px;
          border-radius: 9999px;
          background: #e7e7ea;
          border: 1px solid rgba(10, 10, 12, 0.8);
          cursor: pointer;
        }
      `}</style>
    </div>
  );
}
