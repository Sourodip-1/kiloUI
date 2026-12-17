"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertTriangle,
  Check,
  ChevronDown,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  X,
} from "lucide-react";

export type ApprovalGateVariant = "card" | "compact" | "strict";
export type ApprovalRisk = "low" | "elevated" | "critical";

export interface ApprovalGateProps {
  toolName?: string;
  actionSummary?: string;
  payload?: Record<string, unknown>;
  risk?: ApprovalRisk;
  variant?: ApprovalGateVariant;
  onApprove?: () => void;
  onDeny?: () => void;
  className?: string;
}

const DEFAULT_PAYLOAD = {
  target: "production-cluster-us-east",
  command: "npx prisma migrate deploy",
  tablesAffected: ["sessions", "api_tokens"],
  dryRunPassed: true,
};

const RISK_META: Record<
  ApprovalRisk,
  { label: string; badgeClass: string; Icon: React.ComponentType<{ className?: string }> }
> = {
  low: {
    label: "Low Risk",
    badgeClass:
      "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
    Icon: ShieldCheck,
  },
  elevated: {
    label: "Elevated",
    badgeClass:
      "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/20",
    Icon: AlertTriangle,
  },
  critical: {
    label: "Critical",
    badgeClass:
      "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/20",
    Icon: ShieldAlert,
  },
};

export function ApprovalGate({
  toolName = "shell.execute",
  actionSummary = "Run database migration against production cluster",
  payload = DEFAULT_PAYLOAD,
  risk = "elevated",
  variant = "card",
  onApprove,
  onDeny,
  className = "",
}: ApprovalGateProps) {
  const [status, setStatus] = React.useState<"pending" | "approved" | "denied">(
    "pending"
  );
  const [showPayload, setShowPayload] = React.useState(variant === "strict");
  const [confirmed, setConfirmed] = React.useState(false);

  const riskInfo = RISK_META[risk];
  const RiskIcon = riskInfo.Icon;
  const needsConfirm = variant === "strict" && !confirmed;

  const handleApprove = () => {
    if (needsConfirm) return;
    setStatus("approved");
    onApprove?.();
  };

  const handleDeny = () => {
    setStatus("denied");
    onDeny?.();
  };

  const handleReset = () => {
    setStatus("pending");
    setConfirmed(false);
  };

  if (variant === "compact") {
    return (
      <div
        className={`flex w-full max-w-xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-200/85 bg-white/95 px-4 py-3 text-zinc-900 shadow-lg dark:border-white/10 dark:bg-zinc-950/95 dark:text-zinc-100 ${className}`}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[10px] font-semibold ${riskInfo.badgeClass}`}
          >
            <RiskIcon className="h-3 w-3" />
            {riskInfo.label}
          </span>
          <div className="min-w-0">
            <div className="truncate font-mono text-xs font-semibold">
              {toolName}
            </div>
            <div className="truncate text-[11px] text-zinc-500 dark:text-zinc-400">
              {actionSummary}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {status === "pending" ? (
            <>
              <button
                type="button"
                onClick={handleDeny}
                className="rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-zinc-600 transition hover:text-rose-600 dark:border-white/10 dark:text-zinc-300 cursor-pointer"
              >
                Deny
              </button>
              <button
                type="button"
                onClick={handleApprove}
                className="rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 cursor-pointer"
              >
                Approve
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium dark:border-white/10 cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              {status === "approved" ? "Approved" : "Denied"}
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <motion.div
      layout
      className={`w-full max-w-lg overflow-hidden rounded-2xl border border-zinc-200/85 bg-white text-zinc-900 shadow-2xl dark:border-white/10 dark:bg-zinc-950 dark:text-zinc-100 ${className}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-zinc-200/80 bg-zinc-50/70 px-4 py-3 dark:border-white/10 dark:bg-white/[0.02]">
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4 text-zinc-500 dark:text-zinc-400" />
          <span className="font-mono text-xs font-semibold">{toolName}</span>
        </div>

        <span
          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${riskInfo.badgeClass}`}
        >
          <RiskIcon className="h-3 w-3" />
          {riskInfo.label}
        </span>
      </div>

      {/* Body */}
      <div className="p-4">
        <p className="text-sm font-medium leading-snug">{actionSummary}</p>

        <button
          type="button"
          onClick={() => setShowPayload((v) => !v)}
          className="mt-3 inline-flex items-center gap-1 text-[11px] font-medium text-zinc-500 transition hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white cursor-pointer"
        >
          <span>{showPayload ? "Hide" : "Inspect"} tool arguments</span>
          <ChevronDown
            className={`h-3 w-3 transition-transform ${
              showPayload ? "rotate-180" : ""
            }`}
          />
        </button>

        <AnimatePresence initial={false}>
          {showPayload && (
            <motion.pre
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-2.5 overflow-x-auto rounded-xl border border-zinc-200/80 bg-zinc-950 p-3 font-mono text-[11px] leading-relaxed text-zinc-200 dark:border-white/10"
            >
              {JSON.stringify(payload, null, 2)}
            </motion.pre>
          )}
        </AnimatePresence>

        {variant === "strict" && status === "pending" && (
          <label className="mt-3.5 flex cursor-pointer items-center gap-2 rounded-xl border border-amber-500/25 bg-amber-500/[0.06] px-3 py-2 text-xs text-amber-800 dark:text-amber-300">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(e) => setConfirmed(e.target.checked)}
              className="h-3.5 w-3.5 accent-amber-500"
            />
            <span>I verified the target environment and arguments</span>
          </label>
        )}
      </div>

      {/* Footer Actions */}
      <div className="flex items-center justify-between border-t border-zinc-200/80 bg-zinc-50/50 px-4 py-3 dark:border-white/10 dark:bg-white/[0.02]">
        <div className="text-xs">
          {status === "pending" ? (
            <span className="text-zinc-500 dark:text-zinc-400">
              Awaiting human approval
            </span>
          ) : (
            <span
              className={`inline-flex items-center gap-1.5 font-medium ${
                status === "approved"
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-rose-600 dark:text-rose-400"
              }`}
            >
              {status === "approved" ? (
                <>
                  <Check className="h-3.5 w-3.5" /> Execution authorized
                </>
              ) : (
                <>
                  <X className="h-3.5 w-3.5" /> Execution blocked
                </>
              )}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {status !== "pending" ? (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-white/10 dark:bg-white/[0.05] dark:text-zinc-200 cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={handleDeny}
                className="inline-flex items-center gap-1 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition hover:border-rose-500/40 hover:text-rose-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300 dark:hover:text-rose-400 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
                Deny
              </button>
              <button
                type="button"
                disabled={needsConfirm}
                onClick={handleApprove}
                className="inline-flex items-center gap-1 rounded-xl bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 cursor-pointer"
              >
                <Check className="h-3.5 w-3.5" />
                Approve
              </button>
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export default ApprovalGate;
