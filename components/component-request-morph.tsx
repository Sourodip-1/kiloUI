"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  ExternalLink,
  ImagePlus,
  Plus,
  RotateCcw,
  Send,
  X,
} from "lucide-react";

import { cn } from "@/lib/utils";

const FORMSUBMIT_ENDPOINT = "https://formsubmit.co/founder@postpipe.in";
const FORMSUBMIT_CC = "sourox1919@gmail.com";
const MAX_FILE_BYTES = 4 * 1024 * 1024;

const CATEGORIES = [
  "Actions",
  "Navigation",
  "Data Display",
  "Forms & Inputs",
  "Media & Layout",
  "Overlays",
  "Mobile App",
  "Other",
] as const;

const STORAGE_KEY = "kiloui_component_requests";
const OPEN_DURATION = 0.54;
const CLOSE_DURATION = 0.76;
const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;

export interface ComponentRequestMorphProps {
  /** Visual placement preset. */
  variant?: "hero" | "not-found" | "inline";
  /** Label shown on the collapsed trigger pill. */
  triggerLabel?: string;
  /** Optional component name pre-filled in the form (e.g. from 404 route or search query). */
  defaultComponentName?: string;
  /** Analytics/context source tag sent with the submission. */
  source?: string;
  /** Optional callback fired after a successful submission. */
  onSubmitted?: (payload: { name: string; requestId: string }) => void;
  className?: string;
}

interface SubmitSuccessState {
  requestId: string;
  name: string;
  category: string;
  mode: "github-issue" | "webhook" | "recorded";
  issueUrl?: string;
  githubIssueUrl: string;
}

interface TouchedState {
  name: boolean;
  description: boolean;
  referenceUrl: boolean;
}

function isValidOptionalUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function ComponentRequestMorph({
  variant = "hero",
  triggerLabel,
  defaultComponentName = "",
  source = "web",
  onSubmitted,
  className,
}: ComponentRequestMorphProps) {
  const [open, setOpen] = React.useState(false);
  const [nameInput, setNameInput] = React.useState<string | null>(null);
  const [category, setCategory] = React.useState<string>("Media & Layout");
  const [description, setDescription] = React.useState("");
  const [referenceUrl, setReferenceUrl] = React.useState("");
  const [contact, setContact] = React.useState("");
  const [photo, setPhoto] = React.useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = React.useState<string | null>(null);
  const [photoError, setPhotoError] = React.useState<string | null>(null);

  const [touched, setTouched] = React.useState<TouchedState>({
    name: false,
    description: false,
    referenceUrl: false,
  });
  const [submitAttempted, setSubmitAttempted] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [submitted, setSubmitted] = React.useState<SubmitSuccessState | null>(
    null
  );
  const [liveAnnouncement, setLiveAnnouncement] = React.useState("");

  const rootRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const nameInputRef = React.useRef<HTMLInputElement>(null);
  const descriptionRef = React.useRef<HTMLTextAreaElement>(null);
  const urlInputRef = React.useRef<HTMLInputElement>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const formRef = React.useRef<HTMLFormElement>(null);
  const pendingIframeSubmitRef = React.useRef<(() => void) | null>(null);
  const iframeTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const focusTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const announceTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null
  );

  const formId = React.useId();
  const iframeName = `${formId}-formsubmit-frame`;
  const nameId = `${formId}-name`;
  const nameErrorId = `${formId}-name-error`;
  const descId = `${formId}-desc`;
  const descHintId = `${formId}-desc-hint`;
  const descErrorId = `${formId}-desc-error`;
  const urlId = `${formId}-url`;
  const urlHintId = `${formId}-url-hint`;
  const urlErrorId = `${formId}-url-error`;
  const contactId = `${formId}-contact`;
  const fileId = `${formId}-file`;

  const reduceMotion = useReducedMotion();

  React.useEffect(() => {
    return () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview);
    };
  }, [photoPreview]);

  const applyPhoto = (file: File | null) => {
    setPhotoError(null);
    if (!file) {
      setPhoto(null);
      setPhotoPreview(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    if (!file.type.startsWith("image/")) {
      setPhotoError("Upload a PNG, JPG, WebP, or GIF image.");
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setPhotoError("Image must be 4 MB or smaller.");
      return;
    }
    if (fileInputRef.current && typeof DataTransfer !== "undefined") {
      try {
        const dt = new DataTransfer();
        dt.items.add(file);
        fileInputRef.current.files = dt.files;
      } catch {
        // Ignore if browser disallows programmatic FileList assignment
      }
    }
    setPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const resolvedTriggerLabel =
    triggerLabel ??
    (variant === "hero"
      ? "Request a Component"
      : "Missing a component? Request it");

  const name = nameInput ?? defaultComponentName;

  React.useEffect(() => {
    return () => {
      if (focusTimerRef.current) clearTimeout(focusTimerRef.current);
      if (announceTimerRef.current) clearTimeout(announceTimerRef.current);
      if (iframeTimerRef.current) clearTimeout(iframeTimerRef.current);
    };
  }, []);

  const announce = React.useCallback((message: string) => {
    if (announceTimerRef.current) clearTimeout(announceTimerRef.current);
    setLiveAnnouncement("");
    announceTimerRef.current = setTimeout(() => {
      setLiveAnnouncement(message);
    }, 350);
  }, []);

  const closeCard = React.useCallback(
    (restoreFocus = true) => {
      if (isSubmitting) return;
      if (focusTimerRef.current) clearTimeout(focusTimerRef.current);
      setOpen(false);
      if (restoreFocus) {
        requestAnimationFrame(() => triggerRef.current?.focus());
      }
    },
    [isSubmitting]
  );

  const openCard = React.useCallback(() => {
    setOpen(true);
    setServerError(null);
    if (focusTimerRef.current) clearTimeout(focusTimerRef.current);
    focusTimerRef.current = setTimeout(() => {
      if (!submitted) {
        nameInputRef.current?.focus({ preventScroll: true });
      }
    }, reduceMotion ? 0 : 180);
  }, [reduceMotion, submitted]);

  // Outside click dismissal
  React.useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        closeCard(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open, closeCard]);

  // Escape dismissal
  React.useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeCard(true);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, closeCard]);

  // Derived validation errors (shown only after blur or submit attempt)
  const nameError =
    name.trim().length < 2
      ? "Enter a component name (at least 2 characters)."
      : "";
  const descriptionError =
    description.trim().length < 6
      ? "Describe the behavior or visual idea (at least 6 characters)."
      : "";
  const urlError = !isValidOptionalUrl(referenceUrl)
    ? "Enter a full URL starting with http:// or https://."
    : "";

  const showNameError = (touched.name || submitAttempted) && Boolean(nameError);
  const showDescError =
    (touched.description || submitAttempted) && Boolean(descriptionError);
  const showUrlError =
    (touched.referenceUrl || submitAttempted) && Boolean(urlError);

  const handleFieldBlur = (field: keyof TouchedState) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    if (field === "name" && nameError) {
      announce(`Component Name: ${nameError}`);
    } else if (field === "description" && descriptionError) {
      announce(`Description: ${descriptionError}`);
    } else if (field === "referenceUrl" && urlError) {
      announce(`Reference URL: ${urlError}`);
    }
  };

  const resetForm = () => {
    setNameInput(null);
    setDescription("");
    setReferenceUrl("");
    setContact("");
    applyPhoto(null);
    setCategory("Media & Layout");
    setTouched({ name: false, description: false, referenceUrl: false });
    setSubmitAttempted(false);
    setServerError(null);
    setSubmitted(null);
    requestAnimationFrame(() => nameInputRef.current?.focus());
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitAttempted(true);
    setServerError(null);

    if (nameError) {
      nameInputRef.current?.focus();
      return;
    }
    if (descriptionError) {
      descriptionRef.current?.focus();
      return;
    }
    if (urlError) {
      urlInputRef.current?.focus();
      return;
    }

    setIsSubmitting(true);
    const trimmedName = name.trim();
    const trimmedDesc = description.trim();
    const trimmedUrl = referenceUrl.trim();
    const trimmedContact = contact.trim();

    let emailSent = false;
    let requestId = `REQ-${Date.now().toString(36).toUpperCase()}`;
    let githubIssueUrl = `https://github.com/Sourodip-1/kiloUI/issues/new?${new URLSearchParams({
      title: `[Component Request] ${trimmedName}`,
      body: trimmedDesc,
      labels: "component-request",
    }).toString()}`;
    let issueUrl: string | undefined;
    let mode: "github-issue" | "webhook" | "recorded" = "recorded";

    try {
      // Native multipart/form-data POST via hidden iframe so binary image attachments deliver in email
      const submitViaIframe = new Promise<boolean>((resolve) => {
        if (!formRef.current) {
          resolve(false);
          return;
        }
        let settled = false;
        const finish = () => {
          if (settled) return;
          settled = true;
          pendingIframeSubmitRef.current = null;
          if (iframeTimerRef.current) {
            clearTimeout(iframeTimerRef.current);
            iframeTimerRef.current = null;
          }
          resolve(true);
        };
        pendingIframeSubmitRef.current = finish;
        iframeTimerRef.current = setTimeout(finish, 6000);
        try {
          formRef.current.submit();
        } catch {
          pendingIframeSubmitRef.current = null;
          if (iframeTimerRef.current) {
            clearTimeout(iframeTimerRef.current);
            iframeTimerRef.current = null;
          }
          resolve(false);
        }
      });

      const [fsResult, apiResult] = await Promise.allSettled([
        submitViaIframe,
        fetch("/api/component-requests", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: trimmedName,
            category,
            description: trimmedDesc,
            referenceUrl: trimmedUrl || undefined,
            contact: trimmedContact || undefined,
            source,
          }),
        }),
      ]);

      if (fsResult.status === "fulfilled" && fsResult.value) {
        emailSent = true;
      }

      if (apiResult.status === "fulfilled" && apiResult.value.ok) {
        const apiJson = (await apiResult.value.json().catch(() => null)) as {
          requestId?: string;
          mode?: "github-issue" | "webhook" | "recorded";
          issueUrl?: string;
          githubIssueUrl?: string;
        } | null;
        if (apiJson?.requestId) requestId = apiJson.requestId;
        if (apiJson?.mode) mode = apiJson.mode;
        if (apiJson?.issueUrl) issueUrl = apiJson.issueUrl;
        if (apiJson?.githubIssueUrl) githubIssueUrl = apiJson.githubIssueUrl;
      }

      if (!emailSent && !issueUrl && apiResult.status !== "fulfilled") {
        const message =
          "Could not submit your request. Please try again.";
        setServerError(message);
        announce(`Error: ${message}`);
        return;
      }

      const payload: SubmitSuccessState = {
        requestId,
        name: trimmedName,
        category,
        mode,
        issueUrl,
        githubIssueUrl,
      };

      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        const existing = raw ? (JSON.parse(raw) as unknown[]) : [];
        const next = [
          {
            requestId: payload.requestId,
            name: payload.name,
            category: payload.category,
            description: trimmedDesc,
            referenceUrl: trimmedUrl || undefined,
            contact: trimmedContact || undefined,
            photoName: photo?.name,
            source,
            createdAt: new Date().toISOString(),
          },
          ...(Array.isArray(existing) ? existing.slice(0, 19) : []),
        ];
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota/privacy failures
      }

      setSubmitted(payload);
      announce(`Request received for ${payload.name}. Reference ${payload.requestId}.`);
      onSubmitted?.({ name: payload.name, requestId: payload.requestId });
    } catch {
      const message = "Network error while sending request. Please try again.";
      setServerError(message);
      announce(`Error: ${message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isHero = variant === "hero";
  const collapsedHeight = isHero ? 40 : 44;
  const collapsedWidth = isHero ? 388 : 296;
  const expandedWidth = 520;

  const morphTransition = reduceMotion
    ? { duration: 0 }
    : {
        duration: open ? OPEN_DURATION : CLOSE_DURATION,
        ease: EASE_OUT_EXPO,
      };

  const glowColor = submitted ? "#10b981" : "#8b5cf6";
  const triggerBorder = isHero
    ? "border-white/20 bg-black/45 hover:bg-black/60 hover:border-white/40"
    : "border-zinc-800/90 bg-zinc-900/70 hover:bg-zinc-900 hover:border-zinc-700";

  return (
    <div
      ref={rootRef}
      className={cn(
        "relative flex",
        isHero ? "w-full justify-start" : "w-full justify-center",
        className
      )}
    >
      {/* Single polite live region for screen-reader feedback */}
      <div
        aria-live="polite"
        className="sr-only"
      >
        {liveAnnouncement}
      </div>

      {/* Hidden iframe target for native multipart/form-data attachment delivery */}
      <iframe
        name={iframeName}
        title="Component request email delivery"
        tabIndex={-1}
        aria-hidden="true"
        className="hidden"
        onLoad={() => {
          if (pendingIframeSubmitRef.current) {
            const done = pendingIframeSubmitRef.current;
            pendingIframeSubmitRef.current = null;
            done();
          }
        }}
      />

      {/* Single persistent morphing shape — pill/trigger grows seamlessly into submission card */}
      <motion.div
        initial={false}
        animate={{
          width: open ? expandedWidth : collapsedWidth,
          borderRadius: open ? 28 : Math.round(collapsedHeight / 2),
        }}
        transition={morphTransition}
        className={cn(
          "relative max-w-full overflow-hidden border text-left transition-colors duration-300",
          open
            ? "border-white/15 bg-[#0a0b0e] text-white shadow-[0_30px_80px_-20px_rgba(0,0,0,0.88)]"
            : cn(triggerBorder, "text-white shadow-sm")
        )}
        style={{
          WebkitBackdropFilter: "blur(14px)",
          backdropFilter: "blur(14px)",
          boxShadow: open
            ? `0 30px 80px -20px rgba(0,0,0,0.9), 0 0 60px -28px ${glowColor}55`
            : undefined,
        }}
      >
        {/* Ambient radial mist along the bottom arc while expanded */}
        <motion.div
          aria-hidden="true"
          initial={false}
          animate={{ opacity: open ? 0.28 : 0 }}
          transition={morphTransition}
          className="pointer-events-none absolute -bottom-16 inset-x-[-10%] z-0 h-44"
          style={{
            background: `radial-gradient(70% 85% at 50% 100%, ${glowColor} 0%, ${glowColor}26 52%, transparent 78%)`,
            filter: "blur(30px)",
          }}
        />

        {/* Header / Collapsed Trigger Bar */}
        <div
          className="relative z-10 flex items-center justify-between"
          style={{ height: collapsedHeight }}
        >
          {!open ? (
            <button
              ref={triggerRef}
              type="button"
              onClick={openCard}
              aria-expanded={false}
              aria-controls={formId}
              className="group flex h-full w-full cursor-pointer items-center justify-between gap-3 px-5 font-mono text-xs text-white/90 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-white rounded-[inherit]"
            >
              <span className="inline-flex min-w-0 items-center gap-2.5">
                <Plus
                  className="h-3.5 w-3.5 shrink-0 text-[var(--accent-green)] transition-transform duration-300 group-hover:rotate-90"
                  aria-hidden="true"
                />
                <span className="truncate font-medium">
                  {resolvedTriggerLabel}
                </span>
              </span>
              <ArrowUpRight
                className="h-3.5 w-3.5 shrink-0 text-white/55 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white"
                aria-hidden="true"
              />
            </button>
          ) : (
            <div className="flex h-full w-full items-center justify-between pl-5 pr-2.5 pt-1">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-400">
                Request a Component
              </span>
              <button
                type="button"
                onClick={() => closeCard(true)}
                aria-label="Close component request form"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-white"
              >
                <X className="h-4 w-4" strokeWidth={1.9} aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        {/* Smoothly expanding body (form or confirmation state) */}
        <motion.div
          id={formId}
          initial={false}
          animate={{
            height: open ? "auto" : 0,
            opacity: open ? 1 : 0,
          }}
          transition={
            reduceMotion
              ? { duration: 0 }
              : {
                  height: {
                    duration: open ? OPEN_DURATION : CLOSE_DURATION,
                    ease: EASE_OUT_EXPO,
                  },
                  opacity: {
                    duration: open ? 0.34 : 0.24,
                    delay: open ? 0.12 : 0,
                    ease: EASE_OUT_EXPO,
                  },
                }
          }
          aria-hidden={!open}
          inert={!open}
          className="relative z-10 overflow-hidden"
        >
          <div className="px-5 pb-5 pt-2">
            <AnimatePresence mode="wait" initial={false}>
              {submitted ? (
                <motion.div
                  key="submitted"
                  initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
                  className="space-y-4 py-2 text-center"
                >
                  <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-emerald-500/35 bg-emerald-500/12 text-emerald-400">
                    <Check className="h-5 w-5" strokeWidth={2.2} aria-hidden="true" />
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="text-lg font-semibold tracking-[-0.02em] text-white">
                      Request Received
                    </h3>
                    <p className="mx-auto max-w-sm text-xs leading-relaxed text-zinc-400">
                      We logged your idea for{" "}
                      <span className="font-medium text-white">
                        {submitted.name}
                      </span>{" "}
                      ({submitted.category}).
                      {submitted.mode === "github-issue"
                        ? " A GitHub issue has been opened automatically."
                        : " You can also track or expand it on GitHub below."}
                    </p>
                  </div>

                  <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[11px] text-zinc-300">
                    <span className="text-zinc-500">ID</span>
                    <span className="tabular-nums text-white">
                      {submitted.requestId}
                    </span>
                  </div>

                  <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:justify-center">
                    <a
                      href={submitted.issueUrl || submitted.githubIssueUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-white px-4 font-mono text-xs font-semibold text-zinc-950 transition-colors hover:bg-zinc-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      <span>
                        {submitted.mode === "github-issue"
                          ? "View GitHub Issue"
                          : "Open Pre-filled GitHub Issue"}
                      </span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      onClick={resetForm}
                      className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-4 font-mono text-xs text-zinc-300 transition-colors hover:bg-white/[0.09] hover:text-white focus-visible:outline-2 focus-visible:outline-white"
                    >
                      <RotateCcw className="h-3 w-3" aria-hidden="true" />
                      <span>Another</span>
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  ref={formRef}
                  action={FORMSUBMIT_ENDPOINT}
                  method="POST"
                  encType="multipart/form-data"
                  target={iframeName}
                  onSubmit={handleSubmit}
                  noValidate
                  initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
                  className="space-y-3.5"
                >
                  {/* FormSubmit configuration & metadata fields */}
                  <input type="hidden" name="_cc" value={FORMSUBMIT_CC} />
                  <input
                    type="hidden"
                    name="_subject"
                    value={`[kilo/ui] Component Request: ${name.trim() || "New Idea"}`}
                  />
                  <input type="hidden" name="_template" value="table" />
                  <input type="hidden" name="_captcha" value="false" />
                  <input type="hidden" name="Category" value={category} />
                  <input type="hidden" name="Source" value={source} />
                  {/* Component Name */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor={nameId}
                      className="block font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400"
                    >
                      Component Name <span className="text-zinc-500">*</span>
                    </label>
                    <input
                      ref={nameInputRef}
                      id={nameId}
                      name="Component Name"
                      type="text"
                      required
                      minLength={2}
                      maxLength={100}
                      value={name}
                      onChange={(e) => {
                        setNameInput(e.target.value);
                        if (serverError) setServerError(null);
                      }}
                      onBlur={() => handleFieldBlur("name")}
                      aria-invalid={showNameError ? "true" : "false"}
                      aria-describedby={showNameError ? nameErrorId : undefined}
                      placeholder="e.g. Thermal Receipt Printer"
                      className={cn(
                        "h-10 w-full rounded-xl border bg-white/[0.04] px-3.5 text-sm text-white placeholder:text-zinc-500 transition-colors focus:outline-none focus-visible:ring-2",
                        showNameError
                          ? "border-rose-500/70 focus-visible:ring-rose-500/40"
                          : "border-white/12 focus:border-white/35 focus-visible:ring-white/20"
                      )}
                    />
                    {showNameError && (
                      <p
                        id={nameErrorId}
                        className="flex items-center gap-1.5 text-[11px] text-rose-400"
                      >
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{nameError}</span>
                      </p>
                    )}
                  </div>

                  {/* Category Pills */}
                  <div className="space-y-1.5">
                    <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400">
                      Category
                    </span>
                    <div
                      role="radiogroup"
                      aria-label="Component category"
                      className="flex flex-wrap gap-1.5"
                    >
                      {CATEGORIES.map((cat) => {
                        const selected = category === cat;
                        return (
                          <button
                            key={cat}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            onClick={() => setCategory(cat)}
                            className={cn(
                              "cursor-pointer rounded-full border px-2.5 py-1 font-mono text-[10px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white",
                              selected
                                ? "border-white bg-white font-semibold text-zinc-950"
                                : "border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/25 hover:text-zinc-100"
                            )}
                          >
                            {cat}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Description */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor={descId}
                      className="block font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400"
                    >
                      What should it do? <span className="text-zinc-500">*</span>
                    </label>
                    <p id={descHintId} className="text-[11px] text-zinc-500">
                      Share the interaction, motion feel, or visual inspiration.
                    </p>
                    <textarea
                      ref={descriptionRef}
                      id={descId}
                      name="Description"
                      required
                      minLength={6}
                      maxLength={1500}
                      rows={3}
                      value={description}
                      onChange={(e) => {
                        setDescription(e.target.value);
                        if (serverError) setServerError(null);
                      }}
                      onBlur={() => handleFieldBlur("description")}
                      aria-invalid={showDescError ? "true" : "false"}
                      aria-describedby={
                        showDescError
                          ? `${descHintId} ${descErrorId}`
                          : descHintId
                      }
                      placeholder="Describe the states, animation, and where you'd use it..."
                      className={cn(
                        "w-full resize-none rounded-xl border bg-white/[0.04] px-3.5 py-2.5 text-sm leading-relaxed text-white placeholder:text-zinc-500 transition-colors focus:outline-none focus-visible:ring-2",
                        showDescError
                          ? "border-rose-500/70 focus-visible:ring-rose-500/40"
                          : "border-white/12 focus:border-white/35 focus-visible:ring-white/20"
                      )}
                    />
                    {showDescError && (
                      <p
                        id={descErrorId}
                        className="flex items-center gap-1.5 text-[11px] text-rose-400"
                      >
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{descriptionError}</span>
                      </p>
                    )}
                  </div>

                  {/* Optional Reference URL + Contact */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label
                        htmlFor={urlId}
                        className="block font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400"
                      >
                        Reference URL <span className="text-zinc-600">(opt)</span>
                      </label>
                      <p id={urlHintId} className="sr-only">
                        Optional link starting with http:// or https://
                      </p>
                      <input
                        ref={urlInputRef}
                        id={urlId}
                        name="Reference URL"
                        type="url"
                        value={referenceUrl}
                        onChange={(e) => setReferenceUrl(e.target.value)}
                        onBlur={() => handleFieldBlur("referenceUrl")}
                        aria-invalid={showUrlError ? "true" : "false"}
                        aria-describedby={
                          showUrlError ? `${urlHintId} ${urlErrorId}` : urlHintId
                        }
                        placeholder="https://..."
                        className={cn(
                          "h-9 w-full rounded-xl border bg-white/[0.04] px-3 text-xs text-white placeholder:text-zinc-500 transition-colors focus:outline-none focus-visible:ring-2",
                          showUrlError
                            ? "border-rose-500/70 focus-visible:ring-rose-500/40"
                            : "border-white/12 focus:border-white/35 focus-visible:ring-white/20"
                        )}
                      />
                      {showUrlError && (
                        <p
                          id={urlErrorId}
                          className="flex items-center gap-1 text-[10.5px] text-rose-400"
                        >
                          <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span>{urlError}</span>
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor={contactId}
                        className="block font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400"
                      >
                        GitHub / Email <span className="text-zinc-600">(opt)</span>
                      </label>
                      <input
                        id={contactId}
                        name="Contact"
                        type="text"
                        maxLength={120}
                        value={contact}
                        onChange={(e) => setContact(e.target.value)}
                        placeholder="@handle or email"
                        className="h-9 w-full rounded-xl border border-white/12 bg-white/[0.04] px-3 text-xs text-white placeholder:text-zinc-500 transition-colors focus:border-white/35 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/20"
                      />
                    </div>
                  </div>

                  {/* Optional photo attachment */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor={fileId}
                      className="block font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400"
                    >
                      Attach photo <span className="text-zinc-600">(opt · max 4 MB)</span>
                    </label>
                    <input
                      ref={fileInputRef}
                      id={fileId}
                      name="attachment"
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      onChange={(e) => applyPhoto(e.target.files?.[0] ?? null)}
                      className="sr-only"
                    />
                    {photo && photoPreview ? (
                      <div className="flex items-center justify-between gap-2.5 rounded-xl border border-white/12 bg-white/[0.04] p-1.5">
                        <div className="flex min-w-0 items-center gap-2.5">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={photoPreview}
                            alt="Attached reference preview"
                            className="h-8 w-8 shrink-0 rounded-lg object-cover border border-white/10"
                          />
                          <span className="truncate font-mono text-[11px] text-zinc-200">
                            {photo.name}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => applyPhoto(null)}
                          aria-label="Remove attached photo"
                          className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-zinc-400 hover:bg-white/10 hover:text-white"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="flex h-9 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-white/15 bg-white/[0.02] px-3 font-mono text-[11px] text-zinc-400 transition-colors hover:border-white/30 hover:text-zinc-200"
                      >
                        <ImagePlus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>Upload screenshot or mockup</span>
                      </button>
                    )}
                    {photoError && (
                      <p className="flex items-center gap-1 text-[10.5px] text-rose-400">
                        <AlertCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                        <span>{photoError}</span>
                      </p>
                    )}
                  </div>

                  {serverError && (
                    <div
                      role="alert"
                      className="flex items-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-xs text-rose-300"
                    >
                      <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{serverError}</span>
                    </div>
                  )}

                  {/* Submit Row */}
                  <div className="flex items-center gap-2 pt-1">
                    <motion.button
                      type="submit"
                      disabled={isSubmitting}
                      whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                      className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-white px-5 font-mono text-xs font-semibold text-zinc-950 transition-colors hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      <Send className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{isSubmitting ? "Sending..." : "Send Request"}</span>
                    </motion.button>
                    <button
                      type="button"
                      onClick={() => closeCard(true)}
                      disabled={isSubmitting}
                      className="inline-flex h-10 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.04] px-4 font-mono text-xs text-zinc-300 transition-colors hover:bg-white/[0.09] hover:text-white disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-white"
                    >
                      Cancel
                    </button>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}

export default ComponentRequestMorph;
