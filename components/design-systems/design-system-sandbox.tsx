"use client";

import * as React from "react";
import { AlertCircle, CheckCircle2, Moon, Search, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/registry/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/registry/ui/card";
import { Input } from "@/registry/ui/input";
import { Badge } from "@/registry/ui/badge";
import { Switch } from "@/registry/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/ui/tabs";
import type { DesignSystemPreset } from "@/lib/design-systems/types";

export interface DesignSystemSandboxProps {
  system: DesignSystemPreset;
  mode: "light" | "dark";
  onModeChange?: (mode: "light" | "dark") => void;
  compact?: boolean;
  className?: string;
}

const SAMPLE_ROWS = [
  { name: "edge-router-eu", region: "fra1", status: "Healthy", latency: "14ms", traffic: "1.42M" },
  { name: "payments-core", region: "bom1", status: "Healthy", latency: "22ms", traffic: "892K" },
  { name: "analytics-ingest", region: "iad1", status: "Degraded", latency: "91ms", traffic: "410K" },
];

export function DesignSystemSandbox({
  system,
  mode,
  onModeChange,
  compact = false,
  className,
}: DesignSystemSandboxProps) {
  const [activeTab, setActiveTab] = React.useState("overview");
  const [notificationsEnabled, setNotificationsEnabled] = React.useState(true);
  const [emailInput, setEmailInput] = React.useState("design@kiloui.dev");

  const t = system.tokens[mode];
  const densityPad =
    system.density === "compact"
      ? "p-4"
      : system.density === "spacious"
        ? "p-6 sm:p-7"
        : "p-5";

  const scopedStyle = {
    "--ds-background": t.background,
    "--ds-surface": t.surface,
    "--ds-surface-subtle": t.surfaceSubtle,
    "--ds-foreground": t.foreground,
    "--ds-muted-foreground": t.mutedForeground,
    "--ds-border": t.border,
    "--ds-primary": t.primary,
    "--ds-primary-foreground": t.primaryForeground,
    "--ds-accent": t.accent,
    "--ds-accent-foreground": t.accentForeground,
    "--ds-destructive": t.destructive,
    "--ds-ring": t.ring,
    "--ds-shadow-sm": t.shadowSm,
    "--ds-shadow-md": t.shadowMd,
    // Map directly onto Kilo UI's native CSS tokens inside this isolated wrapper only
    "--bg-main": t.background,
    "--bg-sidebar": t.surfaceSubtle,
    "--surface-elevated": t.surface,
    "--surface-secondary": t.surfaceSubtle,
    "--surface-tertiary": t.border,
    "--text-primary": t.foreground,
    "--text-secondary": t.mutedForeground,
    "--text-muted": t.mutedForeground,
    "--border": t.border,
    "--border-subtle": t.border,
    "--border-hover": t.foreground,
    "--accent-green": t.primary,
    "--accent-green-deep": t.accent,
    "--accent-green-subtle": t.accent,
    "--accent-red": t.destructive,
    "--accent-red-deep": mode === "dark" ? "rgba(239,68,68,0.18)" : "rgba(220,38,38,0.1)",
    "--accent-red-subtle": mode === "dark" ? "rgba(239,68,68,0.14)" : "rgba(220,38,38,0.08)",
    backgroundColor: t.background,
    color: t.foreground,
    fontFamily: system.typography.sans,
    borderColor: t.border,
  } as React.CSSProperties;

  const isTactile = system.shape.style === "tactile-3d";
  const cardStyle: React.CSSProperties = {
    borderRadius: system.shape.radiusLg,
    borderWidth: system.shape.borderWidth,
    borderColor: t.border,
    backgroundColor: t.surface,
    boxShadow: isTactile ? t.shadowMd : t.shadowSm,
  };

  const buttonPrimaryStyle: React.CSSProperties = {
    borderRadius: system.shape.radiusMd,
    backgroundColor: t.primary,
    color: t.primaryForeground,
    borderWidth: system.shape.borderWidth,
    borderColor: isTactile ? t.border : "transparent",
    boxShadow: isTactile ? t.shadowSm : "none",
  };

  const buttonSecondaryStyle: React.CSSProperties = {
    borderRadius: system.shape.radiusMd,
    backgroundColor: t.surfaceSubtle,
    color: t.foreground,
    borderWidth: system.shape.borderWidth,
    borderColor: t.border,
  };

  return (
    <div
      data-design-system={system.id}
      data-ds-mode={mode}
      style={scopedStyle}
      className={cn(
        "relative w-full overflow-hidden border transition-colors duration-200",
        compact ? "rounded-xl" : "rounded-xl",
        densityPad,
        className
      )}
    >
      {/* Top Preview Bar */}
      <div
        className="flex flex-wrap items-center justify-between gap-3 border-b pb-4 mb-5"
        style={{ borderColor: t.border }}
      >
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="text-[11px] font-medium uppercase tracking-wider"
              style={{ color: t.mutedForeground, fontFamily: system.typography.mono }}
            >
              {system.company}
            </span>
            <Badge
              size="sm"
              style={{
                borderRadius: system.shape.radiusSm,
                backgroundColor: t.accent,
                color: t.accentForeground,
                borderColor: t.border,
              }}
            >
              {system.density}
            </Badge>
            <Badge
              size="sm"
              variant="outline"
              style={{
                borderRadius: system.shape.radiusSm,
                borderColor: t.border,
                color: t.mutedForeground,
              }}
            >
              {system.shape.style}
            </Badge>
          </div>
          <h3
            className="text-lg sm:text-xl leading-tight"
            style={{
              color: t.foreground,
              fontFamily: system.typography.display || system.typography.sans,
              fontWeight: system.typography.headingWeight,
              letterSpacing: system.typography.tracking,
            }}
          >
            {system.name} — Live Component Sandbox
          </h3>
        </div>

        {onModeChange && (
          <div
            className="inline-flex items-center border p-0.5 shrink-0"
            style={{
              borderRadius: system.shape.radiusMd,
              borderColor: t.border,
              backgroundColor: t.surfaceSubtle,
            }}
          >
            <button
              type="button"
              onClick={() => onModeChange("light")}
              className={cn(
                "inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer"
              )}
              style={{
                borderRadius: system.shape.radiusSm,
                backgroundColor: mode === "light" ? t.surface : "transparent",
                color: mode === "light" ? t.foreground : t.mutedForeground,
              }}
              aria-pressed={mode === "light"}
            >
              <Sun className="h-3 w-3" aria-hidden="true" />
              <span>Light</span>
            </button>
            <button
              type="button"
              onClick={() => onModeChange("dark")}
              className={cn(
                "inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer"
              )}
              style={{
                borderRadius: system.shape.radiusSm,
                backgroundColor: mode === "dark" ? t.surface : "transparent",
                color: mode === "dark" ? t.foreground : t.mutedForeground,
              }}
              aria-pressed={mode === "dark"}
            >
              <Moon className="h-3 w-3" aria-hidden="true" />
              <span>Dark</span>
            </button>
          </div>
        )}
      </div>

      {/* Kilo UI Tabs inside isolated design system scope */}
      <Tabs value={activeTab} onValueChange={setActiveTab} variant="minimal">
        <TabsList
          className="mb-4 inline-flex gap-1 border-b w-full pb-2 bg-transparent p-0"
          style={{ borderColor: t.border }}
        >
          <TabsTrigger value="overview" className="text-xs px-3 py-1.5" style={{ borderRadius: system.shape.radiusSm }}>
            Overview
          </TabsTrigger>
          <TabsTrigger value="controls" className="text-xs px-3 py-1.5" style={{ borderRadius: system.shape.radiusSm }}>
            Form Controls
          </TabsTrigger>
          <TabsTrigger value="table" className="text-xs px-3 py-1.5" style={{ borderRadius: system.shape.radiusSm }}>
            Data Table
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          {/* KPI Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { label: "Heading Weight", value: String(system.typography.headingWeight), sub: system.typography.tracking },
              { label: "Radius Scale", value: system.shape.radiusMd, sub: `${system.shape.radiusSm} / ${system.shape.radiusLg}` },
              { label: "Border Stroke", value: system.shape.borderWidth, sub: system.shape.style },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="border p-3.5"
                style={{
                  borderRadius: system.shape.radiusMd,
                  borderWidth: system.shape.borderWidth,
                  borderColor: t.border,
                  backgroundColor: t.surface,
                  boxShadow: t.shadowSm,
                }}
              >
                <div className="text-[10px] uppercase tracking-wider" style={{ color: t.mutedForeground, fontFamily: system.typography.mono }}>
                  {kpi.label}
                </div>
                <div
                  className="text-xl font-bold mt-1 tabular-nums"
                  style={{ color: t.foreground, fontFamily: system.typography.mono }}
                >
                  {kpi.value}
                </div>
                <div className="text-[11px] mt-0.5" style={{ color: t.mutedForeground, fontFamily: system.typography.mono }}>
                  {kpi.sub}
                </div>
              </div>
            ))}
          </div>

          {/* Real Kilo UI Card with Buttons, Input & Alert */}
          <Card style={cardStyle}>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle
                    style={{
                      color: t.foreground,
                      fontWeight: system.typography.headingWeight,
                      letterSpacing: system.typography.tracking,
                    }}
                  >
                    Project Workspace
                  </CardTitle>
                  <CardDescription style={{ color: t.mutedForeground }}>
                    Real Kilo UI primitives styled live using {system.company} {system.name} tokens.
                  </CardDescription>
                </div>
                <Badge
                  size="sm"
                  style={{
                    borderRadius: system.shape.radiusSm,
                    backgroundColor: t.accent,
                    color: t.accentForeground,
                    borderColor: t.border,
                  }}
                >
                  {system.tokenStatus}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Alert Callout */}
              <div
                className="flex items-start gap-2.5 border px-3.5 py-2.5 text-xs"
                style={{
                  borderRadius: system.shape.radiusMd,
                  borderColor: t.border,
                  backgroundColor: t.surfaceSubtle,
                  color: t.foreground,
                }}
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" style={{ color: t.primary }} aria-hidden="true" />
                <div>
                  <span className="font-semibold">Tokens synchronized.</span>{" "}
                  <span style={{ color: t.mutedForeground }}>
                    Buttons, inputs, cards, badges, switches, and tabs inherit scoped CSS variables without mutating the host docs site.
                  </span>
                </div>
              </div>

              {/* Action Buttons Row */}
              <div className="flex flex-wrap items-center gap-2.5">
                <Button style={buttonPrimaryStyle}>Primary Action</Button>
                <Button variant="secondary" style={buttonSecondaryStyle}>
                  Secondary
                </Button>
                <Button
                  variant="outline"
                  style={{
                    borderRadius: system.shape.radiusMd,
                    borderColor: t.border,
                    borderWidth: system.shape.borderWidth,
                    color: t.foreground,
                  }}
                >
                  Outline
                </Button>
                <Button
                  variant="destructive"
                  style={{
                    borderRadius: system.shape.radiusMd,
                    backgroundColor: t.destructive,
                    color: "#ffffff",
                    borderColor: "transparent",
                  }}
                >
                  Delete
                </Button>
              </div>
            </CardContent>
            <CardFooter
              className="flex flex-wrap items-center justify-between gap-2 pt-3"
              style={{ borderColor: t.border }}
            >
              <span className="text-[11px]" style={{ color: t.mutedForeground, fontFamily: system.typography.mono }}>
                sans: {system.typography.sans.split(",")[0].replace(/['"]/g, "")}
              </span>
              <span className="text-[11px]" style={{ color: t.mutedForeground, fontFamily: system.typography.mono }}>
                mono: {system.typography.mono.split(",")[0].replace(/['"]/g, "")}
              </span>
            </CardFooter>
          </Card>
        </TabsContent>

        <TabsContent value="controls" className="space-y-4">
          <Card style={cardStyle}>
            <CardHeader>
              <CardTitle style={{ color: t.foreground, fontWeight: system.typography.headingWeight }}>
                Form & Validation States
              </CardTitle>
              <CardDescription style={{ color: t.mutedForeground }}>
                Live input, error state, search prefix, and switch toggle.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 max-w-lg">
              <Input
                label="Workspace email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                startIcon={<Search className="h-3.5 w-3.5" />}
                helperText="Used for deployment notices and audit logs."
                style={{
                  borderRadius: system.shape.radiusMd,
                  borderWidth: system.shape.borderWidth,
                  borderColor: t.border,
                  backgroundColor: t.background,
                  color: t.foreground,
                }}
              />
              <Input
                label="Custom domain"
                defaultValue="invalid..domain"
                error="Domain format is invalid. Use example.com."
                style={{
                  borderRadius: system.shape.radiusMd,
                  borderWidth: system.shape.borderWidth,
                  borderColor: t.destructive,
                  backgroundColor: t.background,
                  color: t.foreground,
                }}
              />
              <div
                className="flex items-center justify-between border px-3.5 py-2.5"
                style={{
                  borderRadius: system.shape.radiusMd,
                  borderColor: t.border,
                  backgroundColor: t.surfaceSubtle,
                }}
              >
                <Switch
                  checked={notificationsEnabled}
                  onCheckedChange={setNotificationsEnabled}
                  label="Realtime status alerts"
                  description="Notify team on latency threshold spikes."
                />
              </div>
              <div
                className="flex items-center gap-2 border px-3 py-2 text-xs"
                style={{
                  borderRadius: system.shape.radiusMd,
                  borderColor: t.destructive,
                  color: t.destructive,
                  backgroundColor: mode === "dark" ? "rgba(239,68,68,0.1)" : "rgba(220,38,38,0.06)",
                }}
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Destructive warning banner preview styled with preset tokens.</span>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="table">
          <div
            className="w-full overflow-x-auto border"
            style={{
              borderRadius: system.shape.radiusLg,
              borderWidth: system.shape.borderWidth,
              borderColor: t.border,
              backgroundColor: t.surface,
              boxShadow: t.shadowSm,
            }}
          >
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b" style={{ borderColor: t.border, backgroundColor: t.surfaceSubtle }}>
                  <th className="px-4 py-2.5 font-semibold" style={{ color: t.foreground }}>Service</th>
                  <th className="px-4 py-2.5 font-semibold" style={{ color: t.foreground }}>Region</th>
                  <th className="px-4 py-2.5 font-semibold" style={{ color: t.foreground }}>Status</th>
                  <th className="px-4 py-2.5 font-semibold text-right" style={{ color: t.foreground }}>Latency</th>
                  <th className="px-4 py-2.5 font-semibold text-right" style={{ color: t.foreground }}>Requests</th>
                </tr>
              </thead>
              <tbody>
                {SAMPLE_ROWS.map((row, idx) => (
                  <tr
                    key={row.name}
                    className={idx < SAMPLE_ROWS.length - 1 ? "border-b" : undefined}
                    style={{ borderColor: t.border }}
                  >
                    <td
                      className="px-4 py-2.5 font-medium"
                      style={{ color: t.foreground, fontFamily: system.typography.mono }}
                    >
                      {row.name}
                    </td>
                    <td
                      className="px-4 py-2.5"
                      style={{ color: t.mutedForeground, fontFamily: system.typography.mono }}
                    >
                      {row.region}
                    </td>
                    <td className="px-4 py-2.5">
                      <span
                        className="inline-flex items-center gap-1.5 px-2 py-0.5 text-[10px] font-medium border"
                        style={{
                          borderRadius: system.shape.radiusSm,
                          borderColor: row.status === "Healthy" ? t.border : t.destructive,
                          backgroundColor: row.status === "Healthy" ? t.accent : "transparent",
                          color: row.status === "Healthy" ? t.accentForeground : t.destructive,
                          fontFamily: system.typography.mono,
                        }}
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{
                            backgroundColor: row.status === "Healthy" ? t.primary : t.destructive,
                          }}
                        />
                        {row.status}
                      </span>
                    </td>
                    <td
                      className="px-4 py-2.5 text-right tabular-nums"
                      style={{ color: t.foreground, fontFamily: system.typography.mono }}
                    >
                      {row.latency}
                    </td>
                    <td
                      className="px-4 py-2.5 text-right tabular-nums"
                      style={{ color: t.mutedForeground, fontFamily: system.typography.mono }}
                    >
                      {row.traffic}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default DesignSystemSandbox;
