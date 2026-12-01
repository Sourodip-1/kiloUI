"use client";

import React, { useState } from "react";
import { Check, ArrowRight } from "lucide-react";
import { cn } from "../lib/utils";

export interface OnboardingResult {
  role: string;
  environments: string[];
  goals: string[];
  categories: string[];
}

export interface WizardOnboardingModalProps {
  isOpen?: boolean;
  initialStep?: 1 | 2 | 3 | 4;
  contained?: boolean;
  onComplete?: (result: OnboardingResult) => void;
  className?: string;
}

const ROLES = [
  "Full-Stack Engineer",
  "AI Systems Engineer",
  "DevOps / SRE",
  "Design Engineer",
  "Engineering Lead",
  "Indie Developer",
];

const ENVIRONMENTS = ["Cursor", "Claude Desktop", "Antigravity", "VS Code", "Terminal CLI"];

const GOALS = [
  "Ship modular UI primitives quickly",
  "Integrate WebGL shaders & custom cursors",
  "Connect automated MCP design tools",
  "Standardize design tokens across teams",
];

const CATEGORIES = ["Actions", "Navigation", "Overlays", "Shaders", "Data Display", "Mobile App"];

export function WizardOnboardingModal({
  isOpen = true,
  initialStep = 1,
  contained = false,
  onComplete,
  className,
}: WizardOnboardingModalProps) {
  const [step, setStep] = useState<number>(initialStep);
  const [selectedRole, setSelectedRole] = useState<string>(ROLES[0]);
  const [selectedEnvs, setSelectedEnvs] = useState<string[]>(["Cursor", "Antigravity"]);
  const [selectedGoals, setSelectedGoals] = useState<string[]>([GOALS[0], GOALS[1]]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(["Actions", "Shaders"]);
  const [completed, setCompleted] = useState(false);

  if (!isOpen) return null;

  const toggleItem = (value: string, setter: React.Dispatch<React.SetStateAction<string[]>>) => {
    setter((prev) => (prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]));
  };

  const handleFinish = () => {
    setCompleted(true);
    onComplete?.({
      role: selectedRole,
      environments: selectedEnvs,
      goals: selectedGoals,
      categories: selectedCategories,
    });
  };

  const cardContent = (
    <div
      className={cn(
        "relative w-full max-w-xl rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--text-primary)] p-6 shadow-2xl",
        className
      )}
    >
      <div className="flex items-center justify-between pb-5 border-b border-[var(--border)]">
        <div className="text-[#E85D2A] font-mono text-xs font-semibold">
          <span>{completed ? "Setup Complete" : `Step ${step} of 4`}</span>
        </div>
        <div className="flex items-center gap-1.5">
          {[1, 2, 3, 4].map((s) => (
            <div
              key={s}
              className={cn(
                "h-1.5 rounded-full transition-all",
                s === step || completed
                  ? "w-6 bg-[#E85D2A]"
                  : s < step
                  ? "w-3 bg-[var(--text-primary)]"
                  : "w-3 bg-[var(--border)]"
              )}
            />
          ))}
        </div>
      </div>

      {completed ? (
        <div className="py-8 text-center space-y-3">
          <div className="w-10 h-10 rounded-full bg-emerald-500/15 text-emerald-500 mx-auto flex items-center justify-center">
            <Check className="w-5 h-5" />
          </div>
          <h3 className="font-sans text-lg font-semibold">Workspace Personalized</h3>
          <p className="text-xs font-mono text-[var(--text-muted)]">
            {selectedRole} · {selectedEnvs.length} IDEs · {selectedCategories.length} Categories
          </p>
          <button
            type="button"
            onClick={() => {
              setCompleted(false);
              setStep(1);
            }}
            className="mt-2 px-4 py-1.5 rounded-lg border border-[var(--border)] text-xs font-mono hover:border-[#E85D2A] transition cursor-pointer"
          >
            Restart Wizard
          </button>
        </div>
      ) : (
        <>
          {step === 1 && (
            <div className="py-5 space-y-4">
              <div>
                <h2 className="font-sans text-xl font-semibold tracking-tight">What best describes your primary role?</h2>
                <p className="text-xs text-[var(--text-muted)] mt-1">
                  Personalize component templates and CLI defaults.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {ROLES.map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setSelectedRole(role)}
                    className={cn(
                      "p-3 rounded-xl border text-left text-xs font-mono transition cursor-pointer flex items-center justify-between",
                      selectedRole === role
                        ? "border-[#E85D2A] bg-[#E85D2A]/10 text-[#E85D2A] font-semibold"
                        : "border-[var(--border)] bg-[var(--bg-main)] text-[var(--text-primary)] hover:border-[var(--border-hover)]"
                    )}
                  >
                    <span>{role}</span>
                    {selectedRole === role && <Check className="w-4 h-4 text-[#E85D2A] shrink-0" />}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="py-5 space-y-4">
              <div>
                <h2 className="font-sans text-xl font-semibold tracking-tight">Which environments do you build in?</h2>
                <p className="text-xs text-[var(--text-muted)] mt-1">Select active IDEs for MCP config generation.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {ENVIRONMENTS.map((env) => {
                  const selected = selectedEnvs.includes(env);
                  return (
                    <button
                      key={env}
                      type="button"
                      onClick={() => toggleItem(env, setSelectedEnvs)}
                      className={cn(
                        "p-3 rounded-xl border text-left text-xs font-mono transition cursor-pointer flex items-center justify-between",
                        selected
                          ? "border-[#E85D2A] bg-[#E85D2A]/10 text-[#E85D2A] font-semibold"
                          : "border-[var(--border)] bg-[var(--bg-main)] text-[var(--text-primary)] hover:border-[var(--border-hover)]"
                      )}
                    >
                      <span>{env}</span>
                      {selected && <Check className="w-4 h-4 text-[#E85D2A] shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="py-5 space-y-4">
              <div>
                <h2 className="font-sans text-xl font-semibold tracking-tight">What are your main goals?</h2>
                <p className="text-xs text-[var(--text-muted)] mt-1">Select all workflows you want prioritized.</p>
              </div>
              <div className="space-y-2">
                {GOALS.map((goal) => {
                  const selected = selectedGoals.includes(goal);
                  return (
                    <button
                      key={goal}
                      type="button"
                      onClick={() => toggleItem(goal, setSelectedGoals)}
                      className={cn(
                        "w-full p-3 rounded-xl border text-left text-xs font-sans transition cursor-pointer flex items-center justify-between",
                        selected
                          ? "border-[#E85D2A] bg-[#E85D2A]/10 text-[#E85D2A] font-medium"
                          : "border-[var(--border)] bg-[var(--bg-main)] text-[var(--text-primary)] hover:border-[var(--border-hover)]"
                      )}
                    >
                      <span>{goal}</span>
                      {selected && <Check className="w-4 h-4 text-[#E85D2A] shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="py-5 space-y-4">
              <div>
                <h2 className="font-sans text-xl font-semibold tracking-tight">Select focus areas</h2>
                <p className="text-xs text-[var(--text-muted)] mt-1">Pick categories to pin in your sidebar.</p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {CATEGORIES.map((cat) => {
                  const selected = selectedCategories.includes(cat);
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => toggleItem(cat, setSelectedCategories)}
                      className={cn(
                        "p-3 rounded-xl border text-center text-xs font-mono transition cursor-pointer",
                        selected
                          ? "border-[#E85D2A] bg-[#E85D2A]/10 text-[#E85D2A] font-semibold"
                          : "border-[var(--border)] bg-[var(--bg-main)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      )}
                    >
                      <span>{cat}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="pt-5 border-t border-[var(--border)] flex items-center justify-between">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                className="px-4 py-2 rounded-xl border border-[var(--border)] text-xs font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] transition cursor-pointer"
              >
                Back
              </button>
            ) : (
              <div />
            )}

            {step < 4 ? (
              <button
                type="button"
                onClick={() => setStep(step + 1)}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl border border-[#E85D2A] bg-[#E85D2A] text-white text-xs font-mono font-medium hover:bg-[#D24F1F] transition cursor-pointer shadow-xs"
              >
                <span>Continue</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinish}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl border border-[#E85D2A] bg-[#E85D2A] text-white text-xs font-mono font-medium hover:bg-[#D24F1F] transition cursor-pointer shadow-xs"
              >
                <span>Finish Setup</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );

  if (contained) {
    return cardContent;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      {cardContent}
    </div>
  );
}

export default WizardOnboardingModal;

