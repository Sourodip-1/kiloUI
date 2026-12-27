"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  ExternalLink,
  ImagePlus,
  RotateCcw,
  X,
} from "lucide-react";

import { cn } from "@/lib/utils";

const FORMSUBMIT_ENDPOINT = "https://formsubmit.co/founder@postpipe.in";
const FORMSUBMIT_CC = "sourox1919@gmail.com";
const MAX_FILE_BYTES = 4 * 1024 * 1024; // 4 MB
const STORAGE_KEY = "kiloui_component_requests";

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

const ACCEPTED_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
]);

export interface ComponentRequestSectionProps {
  onSubmitted?: (payload: { name: string; requestId: string }) => void;
  className?: string;
}

interface TouchedState {
  name: boolean;
  description: boolean;
  referenceUrl: boolean;
}

interface SuccessState {
  requestId: string;
  name: string;
  category: string;
  emailed: boolean;
  photoName?: string;
  githubIssueUrl?: string;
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

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function ComponentRequestSection({
  onSubmitted,
  className,
}: ComponentRequestSectionProps) {
  const [name, setName] = React.useState("");
  const [category, setCategory] = React.useState<string>("Media & Layout");
  const [description, setDescription] = React.useState("");
  const [referenceUrl, setReferenceUrl] = React.useState("");
  const [contact, setContact] = React.useState("");
  const [photo, setPhoto] = React.useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = React.useState<string | null>(null);
  const [photoError, setPhotoError] = React.useState<string | null>(null);
  const [isDragging, setIsDragging] = React.useState(false);

  const [touched, setTouched] = React.useState<TouchedState>({
    name: false,
    description: false,
    referenceUrl: false,
  });
  const [submitAttempted, setSubmitAttempted] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [submitted, setSubmitted] = React.useState<SuccessState | null>(null);
  const [liveAnnouncement, setLiveAnnouncement] = React.useState("");

  const nameRef = React.useRef<HTMLInputElement>(null);
  const descRef = React.useRef<HTMLTextAreaElement>(null);
  const urlRef = React.useRef<HTMLInputElement>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const formRef = React.useRef<HTMLFormElement>(null);
  const pendingIframeSubmitRef = React.useRef<(() => void) | null>(null);
  const iframeTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const announceTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null
  );

  const baseId = React.useId();
  const iframeName = `${baseId}-formsubmit-frame`;
  const nameId = `${baseId}-name`;
  const nameErrorId = `${baseId}-name-err`;
  const descId = `${baseId}-desc`;
  const descHintId = `${baseId}-desc-hint`;
  const descErrorId = `${baseId}-desc-err`;
  const urlId = `${baseId}-url`;
  const urlErrorId = `${baseId}-url-err`;
  const contactId = `${baseId}-contact`;
  const fileId = `${baseId}-file`;
  const fileErrorId = `${baseId}-file-err`;

  const reduceMotion = useReducedMotion();

  // Revoke object URL whenever preview changes or component unmounts
  React.useEffect(() => {
    return () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview);
    };
  }, [photoPreview]);

  React.useEffect(() => {
    return () => {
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

  const nameError =
    name.trim().length < 2
      ? "Enter a component name (at least 2 characters)."
      : "";
  const descriptionError =
    description.trim().length < 6
      ? "Describe what it should do (at least 6 characters)."
      : "";
  const urlError = !isValidOptionalUrl(referenceUrl)
    ? "Enter a full URL starting with http:// or https://."
    : "";

  const showNameError = (touched.name || submitAttempted) && Boolean(nameError);
  const showDescError =
    (touched.description || submitAttempted) && Boolean(descriptionError);
  const showUrlError =
    (touched.referenceUrl || submitAttempted) && Boolean(urlError);

  const applyPhoto = (file: File | null) => {
    setPhotoError(null);
    if (!file) {
      setPhoto(null);
      setPhotoPreview(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    if (!ACCEPTED_TYPES.has(file.type)) {
      setPhotoError("Upload a PNG, JPG, WebP, or GIF image.");
      announce("Error: Upload a PNG, JPG, WebP, or GIF image.");
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      setPhotoError("Image must be 4 MB or smaller.");
      announce("Error: Image must be 4 MB or smaller.");
      return;
    }

    // Keep the native <input type="file"> synced so drag-and-drop uploads transmit with form.submit()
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

  const handleFieldBlur = (field: keyof TouchedState) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    if (field === "name" && nameError) {
      announce(`Component name: ${nameError}`);
    } else if (field === "description" && descriptionError) {
      announce(`Description: ${descriptionError}`);
    } else if (field === "referenceUrl" && urlError) {
      announce(`Reference link: ${urlError}`);
    }
  };

  const handleReset = () => {
    setName("");
    setCategory("Media & Layout");
    setDescription("");
    setReferenceUrl("");
    setContact("");
    applyPhoto(null);
    setTouched({ name: false, description: false, referenceUrl: false });
    setSubmitAttempted(false);
    setServerError(null);
    setSubmitted(null);
    requestAnimationFrame(() => nameRef.current?.focus());
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitAttempted(true);
    setServerError(null);

    if (nameError) {
      nameRef.current?.focus();
      return;
    }
    if (descriptionError) {
      descRef.current?.focus();
      return;
    }
    if (urlError) {
      urlRef.current?.focus();
      return;
    }
    if (photoError) {
      fileInputRef.current?.focus();
      return;
    }

    setIsSubmitting(true);
    const trimmedName = name.trim();
    const trimmedDesc = description.trim();
    const trimmedUrl = referenceUrl.trim();
    const trimmedContact = contact.trim();

    let emailSent = false;
    let requestId = `REQ-${Date.now().toString(36).toUpperCase()}`;
    let githubIssueUrl: string | undefined;

    try {
      // 1. Primary delivery: native multipart/form-data POST via hidden iframe
      //    (FormSubmit's /ajax/ endpoint strips binary file attachments.)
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
            source: "overview-section",
          }),
        }),
      ]);

      if (fsResult.status === "fulfilled" && fsResult.value) {
        emailSent = true;
      }

      if (apiResult.status === "fulfilled" && apiResult.value.ok) {
        const apiJson = (await apiResult.value.json().catch(() => null)) as {
          requestId?: string;
          githubIssueUrl?: string;
        } | null;
        if (apiJson?.requestId) requestId = apiJson.requestId;
        if (apiJson?.githubIssueUrl) githubIssueUrl = apiJson.githubIssueUrl;
      }

      if (!emailSent && !githubIssueUrl) {
        const msg =
          "Could not send your request right now. Please try again in a moment.";
        setServerError(msg);
        announce(`Error: ${msg}`);
        return;
      }

      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        const existing = raw ? (JSON.parse(raw) as unknown[]) : [];
        const next = [
          {
            requestId,
            name: trimmedName,
            category,
            description: trimmedDesc,
            referenceUrl: trimmedUrl || undefined,
            contact: trimmedContact || undefined,
            photoName: photo?.name,
            source: "overview-section",
            createdAt: new Date().toISOString(),
          },
          ...(Array.isArray(existing) ? existing.slice(0, 19) : []),
        ];
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage restrictions
      }

      setSubmitted({
        requestId,
        name: trimmedName,
        category,
        emailed: emailSent,
        photoName: photo?.name,
        githubIssueUrl,
      });
      announce(`Component request sent for ${trimmedName}. Reference ${requestId}.`);
      onSubmitted?.({ name: trimmedName, requestId });
    } catch {
      const msg = "Network error while sending request. Please try again.";
      setServerError(msg);
      announce(`Error: ${msg}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="request-component"
      aria-labelledby={`${baseId}-heading`}
      className={cn(
        "relative overflow-hidden border-t border-[var(--border)] pt-14 pb-8",
        className
      )}
    >
      {/* Polite live region for validation & submission feedback */}
      <div aria-live="polite" className="sr-only">
        {liveAnnouncement}
      </div>

      {/* Hidden iframe target so FormSubmit receives true multipart/form-data attachments without navigating */}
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

      {/* Oversized watermark headline + compact horizontal editorial bar */}
      <div className="mb-8 space-y-4">
        <p
          aria-hidden="true"
          className="select-none font-sans text-3xl sm:text-5xl lg:text-[3.4rem] font-bold tracking-[-0.045em] leading-[1.04] bg-gradient-to-b from-[var(--text-primary)]/32 via-[var(--text-primary)]/14 to-transparent bg-clip-text text-transparent"
        >
          Can&apos;t Find Your Favourite Component?
        </p>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between border-b border-[var(--border)] pb-5">
          <div className="space-y-1">
            <span className="inline-block font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
              Component Requests
            </span>
            <h2
              id={`${baseId}-heading`}
              className="font-sans text-xl sm:text-2xl font-semibold tracking-[-0.03em] leading-tight text-[var(--text-primary)]"
            >
              Tell the devs what you want.
            </h2>
          </div>
          <p className="text-xs sm:text-[13px] leading-relaxed text-[var(--text-secondary)] max-w-md sm:text-right">
            Drop a screenshot, share a reference link, and describe the motion or layout — sent straight to our inbox.
          </p>
        </div>
      </div>

      {/* Full-width balanced minimal Vercel-style form card */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)]/65 p-5 sm:p-7">
        <AnimatePresence mode="wait" initial={false}>
          {submitted ? (
            <motion.div
              key="success"
              initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="py-6 space-y-5 text-center"
            >
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--bg-main)] text-[var(--text-primary)]">
                <Check className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
              </div>

              <div className="space-y-1.5">
                <h3 className="font-sans text-lg font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                  Request received
                </h3>
                <p className="mx-auto max-w-md text-xs leading-relaxed text-[var(--text-secondary)]">
                  Thanks for sending{" "}
                  <span className="font-medium text-[var(--text-primary)]">
                    {submitted.name}
                  </span>{" "}
                  ({submitted.category}
                  {submitted.photoName ? ` · ${submitted.photoName}` : ""}).{" "}
                  {submitted.emailed
                    ? "It has been emailed straight to the kilo/ui team."
                    : "Use the link below to open a pre-filled GitHub issue."}
                </p>
              </div>

              <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg-main)] px-3 py-1 font-mono text-[10px] text-[var(--text-muted)]">
                <span>REF</span>
                <span className="tabular-nums text-[var(--text-primary)]">
                  {submitted.requestId}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                {submitted.githubIssueUrl && (
                  <a
                    href={submitted.githubIssueUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-[var(--border)] bg-[var(--bg-main)] px-4 font-mono text-xs text-[var(--text-primary)] transition-colors hover:border-[var(--border-hover)]"
                  >
                    <span>Track on GitHub</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[var(--text-primary)] px-5 font-mono text-xs font-semibold text-[var(--bg-main)] transition-opacity hover:opacity-90"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>Send another</span>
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
              initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-5"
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
              <input type="hidden" name="Source" value="overview-section" />
              {/* Row 1: Component Name + Reference Link */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor={nameId}
                    className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]"
                  >
                    Component name{" "}
                    <span className="text-[var(--text-secondary)]">*</span>
                  </label>
                  <input
                    ref={nameRef}
                    id={nameId}
                    name="Component Name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (serverError) setServerError(null);
                    }}
                    onBlur={() => handleFieldBlur("name")}
                    aria-invalid={showNameError ? "true" : "false"}
                    aria-describedby={showNameError ? nameErrorId : undefined}
                    placeholder="e.g. Thermal Receipt Printer"
                    className={cn(
                      "h-10 w-full rounded-lg border bg-[var(--bg-main)] px-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors focus:outline-none focus-visible:ring-1",
                      showNameError
                        ? "border-rose-500/70 focus-visible:ring-rose-500/40"
                        : "border-[var(--border)] focus:border-[var(--text-primary)]/45 focus-visible:ring-[var(--text-primary)]/20"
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

                <div className="space-y-1.5">
                  <label
                    htmlFor={urlId}
                    className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]"
                  >
                    Reference link{" "}
                    <span className="opacity-60">(optional)</span>
                  </label>
                  <input
                    ref={urlRef}
                    id={urlId}
                    name="Reference URL"
                    type="url"
                    value={referenceUrl}
                    onChange={(e) => setReferenceUrl(e.target.value)}
                    onBlur={() => handleFieldBlur("referenceUrl")}
                    aria-invalid={showUrlError ? "true" : "false"}
                    aria-describedby={showUrlError ? urlErrorId : undefined}
                    placeholder="https://..."
                    className={cn(
                      "h-10 w-full rounded-lg border bg-[var(--bg-main)] px-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors focus:outline-none focus-visible:ring-1",
                      showUrlError
                        ? "border-rose-500/70 focus-visible:ring-rose-500/40"
                        : "border-[var(--border)] focus:border-[var(--text-primary)]/45 focus-visible:ring-[var(--text-primary)]/20"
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
              </div>

              {/* Row 2: Full-width Category pill selector */}
              <div className="space-y-2">
                <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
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
                          "cursor-pointer rounded-full border px-3 py-1 font-mono text-[11px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--text-primary)]",
                          selected
                            ? "border-[var(--text-primary)] bg-[var(--text-primary)] font-semibold text-[var(--bg-main)]"
                            : "border-[var(--border)] bg-[var(--bg-main)]/60 text-[var(--text-secondary)] hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]"
                        )}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Row 3: Equal-height Description textarea + Photo dropzone */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-stretch">
                <div className="flex flex-col space-y-1.5 lg:col-span-7">
                  <div className="flex items-baseline justify-between gap-2">
                    <label
                      htmlFor={descId}
                      className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]"
                    >
                      What should it do?{" "}
                      <span className="text-[var(--text-secondary)]">*</span>
                    </label>
                    <span
                      id={descHintId}
                      className="text-[10.5px] text-[var(--text-muted)]"
                    >
                      States, motion, or layout notes
                    </span>
                  </div>
                  <textarea
                    ref={descRef}
                    id={descId}
                    name="Description"
                    required
                    minLength={6}
                    maxLength={1500}
                    rows={4}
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
                    placeholder="Describe how it looks, opens, hovers, or responds to input..."
                    className={cn(
                      "flex-1 min-h-[120px] w-full resize-none rounded-lg border bg-[var(--bg-main)] px-3.5 py-2.5 text-sm leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors focus:outline-none focus-visible:ring-1",
                      showDescError
                        ? "border-rose-500/70 focus-visible:ring-rose-500/40"
                        : "border-[var(--border)] focus:border-[var(--text-primary)]/45 focus-visible:ring-[var(--text-primary)]/20"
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

                <div className="flex flex-col space-y-1.5 lg:col-span-5">
                  <label
                    htmlFor={fileId}
                    className="block font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]"
                  >
                    Attach photo / mockup{" "}
                    <span className="opacity-60">(optional · max 4 MB)</span>
                  </label>
                  <input
                    ref={fileInputRef}
                    id={fileId}
                    name="attachment"
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    aria-invalid={photoError ? "true" : "false"}
                    aria-describedby={photoError ? fileErrorId : undefined}
                    onChange={(e) => applyPhoto(e.target.files?.[0] ?? null)}
                    className="sr-only"
                  />

                  {photo && photoPreview ? (
                    <div className="flex flex-1 min-h-[120px] flex-col justify-between gap-3 rounded-lg border border-[var(--border)] bg-[var(--bg-main)] p-3">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={photoPreview}
                            alt="Attached reference preview"
                            className="h-14 w-14 shrink-0 rounded-md border border-[var(--border)] object-cover"
                          />
                          <div className="min-w-0">
                            <p className="truncate font-mono text-xs text-[var(--text-primary)]">
                              {photo.name}
                            </p>
                            <p className="font-mono text-[10px] text-[var(--text-muted)] mt-0.5">
                              {formatBytes(photo.size)}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => applyPhoto(null)}
                          aria-label="Remove attached photo"
                          className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-secondary)] hover:text-[var(--text-primary)]"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full cursor-pointer rounded-md border border-[var(--border)] py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]"
                      >
                        Replace image
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragging(true);
                      }}
                      onDragLeave={() => setIsDragging(false)}
                      onDrop={(e) => {
                        e.preventDefault();
                        setIsDragging(false);
                        applyPhoto(e.dataTransfer.files?.[0] ?? null);
                      }}
                      className={cn(
                        "flex flex-1 min-h-[120px] w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed px-4 py-4 text-center font-mono transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text-primary)]",
                        isDragging
                          ? "border-[var(--text-primary)] bg-[var(--surface-secondary)] text-[var(--text-primary)]"
                          : "border-[var(--border)] bg-[var(--bg-main)]/70 text-[var(--text-muted)] hover:border-[var(--border-hover)] hover:text-[var(--text-primary)]"
                      )}
                    >
                      <ImagePlus className="h-5 w-5 shrink-0 opacity-80" aria-hidden="true" />
                      <span className="text-[11px] leading-snug">
                        Click to upload or drag a screenshot
                      </span>
                      <span className="text-[10px] opacity-60">
                        PNG, JPG, WebP, GIF
                      </span>
                    </button>
                  )}

                  {photoError && (
                    <p
                      id={fileErrorId}
                      className="flex items-center gap-1.5 text-[11px] text-rose-400"
                    >
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{photoError}</span>
                    </p>
                  )}
                </div>
              </div>

              {serverError && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-lg border border-rose-500/35 bg-rose-500/10 px-3 py-2 text-xs text-rose-400"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{serverError}</span>
                </div>
              )}

              {/* Row 4: Footer bar with optional contact left + primary submit right */}
              <div className="flex flex-col gap-3 border-t border-[var(--border)] pt-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2.5">
                  <label
                    htmlFor={contactId}
                    className="shrink-0 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]"
                  >
                    Email / GitHub
                  </label>
                  <input
                    id={contactId}
                    name="Contact"
                    type="text"
                    maxLength={120}
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="you@example.com or @handle (optional)"
                    className="h-9 w-full sm:w-72 rounded-lg border border-[var(--border)] bg-[var(--bg-main)] px-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors focus:border-[var(--text-primary)]/45 focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--text-primary)]/20"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--text-primary)] px-6 font-mono text-xs font-semibold text-[var(--bg-main)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--text-primary)]"
                >
                  <span>{isSubmitting ? "Sending..." : "Send Request"}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

export default ComponentRequestSection;
