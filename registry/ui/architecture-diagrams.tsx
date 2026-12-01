"use client";

import React, { useId } from "react";
import { cn } from "../lib/utils";

export function CoworkLoomDiagram({ className = "w-full h-auto" }: { className?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 220" fill="none" role="img" aria-label="Multi-Stream Convergence Loom" className={className}>
      <style>{`
        .lm-p1-${uid} { stroke-dasharray: 26 220; stroke-linecap: round; animation: lmFlow-${uid} 2.2s linear infinite; }
        .lm-p2-${uid} { stroke-dasharray: 26 220; stroke-linecap: round; animation: lmFlow-${uid} 2.2s linear infinite 0.55s; }
        .lm-p3-${uid} { stroke-dasharray: 26 220; stroke-linecap: round; animation: lmFlow-${uid} 2.2s linear infinite 1.1s; }
        .lm-out-${uid} { stroke-dasharray: 34 96; stroke-linecap: round; animation: lmOut-${uid} 1.1s linear infinite; }
        .lm-tip-${uid} { animation: lmTip-${uid} 1.1s ease-in-out infinite; transform-origin: 486px 110px; }
        @keyframes lmFlow-${uid} { from { stroke-dashoffset: 246; } to { stroke-dashoffset: 0; } }
        @keyframes lmOut-${uid} { from { stroke-dashoffset: 130; } to { stroke-dashoffset: 0; } }
        @keyframes lmTip-${uid} { 0%,100% { transform: scale(1); } 50% { transform: scale(1.2); } }
      `}</style>
      <defs>
        <mask id={`lm-weave-${uid}`} maskUnits="userSpaceOnUse" x="0" y="0" width="520" height="220">
          <rect width="520" height="220" fill="white" />
          <circle cx="220" cy="110" r="6" fill="black" />
          <circle cx="290" cy="110" r="6" fill="black" />
        </mask>
      </defs>

      <g fontFamily="monospace" fontSize="10" fontWeight="600" letterSpacing="0.08em" fill="currentColor">
        <path d="M 32 45 L 34 50 L 39 52 L 34 54 L 32 59 L 30 54 L 25 52 L 30 50 Z" fill="#635BFF" />
        <text x="48" y="55.5" fill="currentColor">STRIPE</text>

        <path d="M 32 103 L 34 108 L 39 110 L 34 112 L 32 117 L 30 112 L 25 110 L 30 108 Z" fill="#E85D2A" />
        <text x="48" y="113.5" fill="currentColor">GITHUB</text>

        <path d="M 32 161 L 34 166 L 39 168 L 34 170 L 32 175 L 30 170 L 25 168 L 30 166 Z" fill="#ECB22E" />
        <text x="48" y="171.5" fill="currentColor">SLACK</text>
      </g>

      <path d="M 255 62 L 263 70 L 255 78 L 247 70 Z" stroke="currentColor" strokeWidth="1" opacity="0.2" />
      <path d="M 255 142 L 263 150 L 255 158 L 247 150 Z" stroke="currentColor" strokeWidth="1" opacity="0.2" />

      <g stroke="currentColor" strokeWidth="1.5" opacity="0.22" fill="none">
        <path d="M 106 52 L 152 52 C 194 52, 200 110, 220 110 C 242 110, 250 144, 272 144 C 292 144, 304 110, 344 110" />
        <path d="M 106 110 L 344 110" mask={`url(#lm-weave-${uid})`} />
        <path d="M 106 168 L 152 168 C 194 168, 200 110, 220 110 C 242 110, 250 76, 272 76 C 292 76, 304 110, 344 110" />
      </g>

      <path className={`lm-p1-${uid}`} d="M 106 52 L 152 52 C 194 52, 200 110, 220 110 C 242 110, 250 144, 272 144 C 292 144, 304 110, 344 110" stroke="#635BFF" strokeWidth="2.2" />
      <path className={`lm-p2-${uid}`} d="M 106 110 L 344 110" mask={`url(#lm-weave-${uid})`} stroke="#E85D2A" strokeWidth="2.2" />
      <path className={`lm-p3-${uid}`} d="M 106 168 L 152 168 C 194 168, 200 110, 220 110 C 242 110, 250 76, 272 76 C 292 76, 304 110, 344 110" stroke="#ECB22E" strokeWidth="2.2" />

      <path d="M 344 103 L 351 110 L 344 117 L 337 110 Z" stroke="currentColor" strokeWidth="1.4" fill="none" />
      <circle cx="344" cy="110" r="2.6" fill="#E85D2A" />

      <line x1="351" y1="110" x2="480" y2="110" stroke="currentColor" strokeWidth="1.6" opacity="0.25" />
      <line className={`lm-out-${uid}`} x1="351" y1="110" x2="480" y2="110" stroke="#E85D2A" strokeWidth="2.5" />
      <path className={`lm-tip-${uid}`} d="M 486 103.5 L 492.5 110 L 486 116.5 L 479.5 110 Z" fill="#E85D2A" />

      <text x="422" y="92" textAnchor="middle" fill="currentColor" fontFamily="monospace" fontSize="9.5" fontWeight="600" letterSpacing="0.08em">
        UNIFIED SANDBOX
      </text>
      <text x="422" y="132" textAnchor="middle" fill="currentColor" opacity="0.6" fontFamily="monospace" fontSize="9">
        stripe.* · github.* · slack.*
      </text>
    </svg>
  );
}

export function TokenTeardownDiagram({ className = "w-full h-auto" }: { className?: string }) {
  return (
    <svg viewBox="0 0 420 180" fill="none" className={className}>
      <rect x="1" y="1" width="418" height="178" rx="8" stroke="currentColor" strokeWidth="1" opacity="0.15" />
      <text x="24" y="28" fill="currentColor" opacity="0.5" fontSize="10" fontFamily="monospace">
        RAW SCHEMAS (~380K TOKENS)
      </text>
      <rect x="24" y="44" width="130" height="8" rx="2" fill="currentColor" opacity="0.2" />
      <rect x="24" y="60" width="150" height="8" rx="2" fill="currentColor" opacity="0.25" />
      <rect x="24" y="76" width="110" height="8" rx="2" fill="currentColor" opacity="0.2" />
      <rect x="24" y="92" width="140" height="8" rx="2" fill="currentColor" opacity="0.3" />
      <rect x="24" y="108" width="125" height="8" rx="2" fill="currentColor" opacity="0.2" />

      <line x1="210" y1="20" x2="210" y2="160" stroke="#E85D2A" strokeWidth="1.5" strokeDasharray="4 2" />
      <polygon points="210,80 216,90 210,100 204,90" fill="#E85D2A" />

      <text x="235" y="28" fill="#E85D2A" fontSize="10" fontFamily="monospace" fontWeight="bold">
        CODE MODE (1.2K TOKENS)
      </text>
      <g stroke="currentColor" strokeWidth="1.5">
        <line x1="210" y1="56" x2="390" y2="56" stroke="#E85D2A" />
        <line x1="210" y1="90" x2="390" y2="90" stroke="currentColor" />
        <line x1="210" y1="124" x2="390" y2="124" stroke="currentColor" />
      </g>
      <text x="250" y="52" fill="#E85D2A" fontSize="9" fontFamily="monospace">01 search()</text>
      <text x="250" y="86" fill="currentColor" fontSize="9" fontFamily="monospace">02 describe()</text>
      <text x="250" y="120" fill="currentColor" fontSize="9" fontFamily="monospace">03 execute()</text>
      <text x="24" y="152" fill="currentColor" opacity="0.7" fontSize="10" fontFamily="monospace">
        99.7% TOKENS STRIPPED · ZERO REDUNDANCY
      </text>
    </svg>
  );
}

export function ProtocolMandalaDiagram({ className = "w-full h-auto" }: { className?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg viewBox="0 0 360 220" fill="none" className={className}>
      <style>{`
        @keyframes orbit-dot-${uid} {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
      <circle cx="180" cy="110" r="64" stroke="currentColor" strokeWidth="1" opacity="0.3" />
      <circle cx="180" cy="110" r="82" stroke="currentColor" strokeWidth="0.75" strokeDasharray="3 3" opacity="0.2" />
      <polygon points="180,102 188,110 180,118 172,110" fill="#E85D2A" />
      <line x1="180" y1="110" x2="180" y2="46" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2" opacity="0.4" />
      <circle cx="180" cy="46" r="4" fill="currentColor" />
      <text x="180" y="32" fill="currentColor" fontSize="10" fontFamily="monospace" textAnchor="middle" fontWeight="bold">
        01 SEARCH
      </text>
      <line x1="180" y1="110" x2="235" y2="142" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2" opacity="0.4" />
      <circle cx="235" cy="142" r="4" fill="currentColor" />
      <text x="248" y="156" fill="currentColor" fontSize="10" fontFamily="monospace" textAnchor="start" fontWeight="bold">
        02 DESCRIBE
      </text>
      <line x1="180" y1="110" x2="125" y2="142" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2" opacity="0.4" />
      <circle cx="125" cy="142" r="4" fill="#E85D2A" />
      <text x="112" y="156" fill="#E85D2A" fontSize="10" fontFamily="monospace" textAnchor="end" fontWeight="bold">
        03 EXECUTE
      </text>
      <g style={{ transformOrigin: "180px 110px", animation: `orbit-dot-${uid} 6s linear infinite` }}>
        <circle cx="180" cy="46" r="3" fill="#E85D2A" />
      </g>
    </svg>
  );
}

export function SandboxFortressDiagram({ className = "w-full h-auto" }: { className?: string }) {
  return (
    <svg viewBox="0 0 420 180" fill="none" className={className}>
      <rect x="20" y="30" width="190" height="120" rx="6" stroke="currentColor" strokeWidth="1.5" />
      <text x="32" y="52" fill="currentColor" fontSize="10" fontFamily="monospace" fontWeight="bold">
        AIR-GAPPED SANDBOX
      </text>
      <text x="32" y="68" fill="currentColor" opacity="0.55" fontSize="8" fontFamily="monospace">
        Isolate · 150ms CPU cap
      </text>
      <path d="M 40 100 L 140 100 L 110 125" stroke="#E85D2A" strokeWidth="1.2" strokeDasharray="2 2" />
      <circle cx="140" cy="100" r="3" fill="#E85D2A" />
      <text x="40" y="92" fill="#E85D2A" fontSize="9" fontFamily="monospace">
        process.env probe ⤾ REFUSED
      </text>
      <line x1="210" y1="100" x2="265" y2="100" stroke="currentColor" strokeWidth="1.2" />
      <polygon points="265,100 258,96 258,104" fill="currentColor" />
      <rect x="270" y="50" width="130" height="80" rx="6" stroke="#E85D2A" strokeWidth="1.2" strokeDasharray="4 2" />
      <text x="282" y="74" fill="#E85D2A" fontSize="10" fontFamily="monospace" fontWeight="bold">
        EDGE PROXY
      </text>
      <text x="282" y="90" fill="currentColor" opacity="0.7" fontSize="8" fontFamily="monospace">
        Credential Inject
      </text>
      <text x="282" y="112" fill="#E85D2A" fontSize="9" fontFamily="monospace">
        + API_KEY &rarr; TARGET
      </text>
    </svg>
  );
}

export type ArchitectureDiagramVariant = "cowork-loom" | "token-teardown" | "protocol-mandala" | "sandbox-fortress";

export function ArchitectureDiagram({
  variant = "cowork-loom",
  className,
}: {
  variant?: ArchitectureDiagramVariant;
  className?: string;
}) {
  return (
    <div className={cn("w-full max-w-xl rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] p-5 text-[var(--text-primary)]", className)}>
      {variant === "cowork-loom" && <CoworkLoomDiagram />}
      {variant === "token-teardown" && <TokenTeardownDiagram />}
      {variant === "protocol-mandala" && <ProtocolMandalaDiagram />}
      {variant === "sandbox-fortress" && <SandboxFortressDiagram />}
    </div>
  );
}

export default ArchitectureDiagram;

