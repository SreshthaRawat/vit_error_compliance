"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AlertCircle, FileSearch2 } from "lucide-react";
import {
  ComplianceReportSummary,
  ComplianceResultsFooter,
  PassedChecksSection,
  ViolationsSection,
  type ComplianceResult,
} from "../components/ComplianceResults";

export default function Home() {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const previewObjectUrlRef = useRef<string | null>(null);

  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [buildingType, setBuildingType] = useState<string>("Residential");
  const [codeStandard, setCodeStandard] = useState<string>(
    "General (Best Practice)",
  );

  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<ComplianceResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hasRunAttempt, setHasRunAttempt] = useState(false);
  const resultsRef = useRef<HTMLDivElement | null>(null);

  const isFullLanding = !result && !hasRunAttempt;

  const revokePreviewObjectUrl = () => {
    if (previewObjectUrlRef.current) {
      URL.revokeObjectURL(previewObjectUrlRef.current);
      previewObjectUrlRef.current = null;
    }
  };

  const handleFileSelect = async (file: File | undefined | null) => {
    setUploadError(null);
    setResult(null);
    setError(null);
    setIsLoading(false);
    if (!file) return;

    const allowedTypes = new Set(["image/png", "image/jpeg", "image/webp"]);
    const maxBytes = 10 * 1024 * 1024;

    if (!allowedTypes.has(file.type)) {
      setUploadError("Please upload a PNG, JPG, or WebP image.");
      return;
    }
    if (file.size > maxBytes) {
      setUploadError("File is too large. Max size is 10 MB.");
      return;
    }

    revokePreviewObjectUrl();

    const objUrl = URL.createObjectURL(file);
    previewObjectUrlRef.current = objUrl;
    setUploadedFile(file);
    setPreviewUrl(objUrl);
  };

  const handleRemove = () => {
    setUploadError(null);
    setResult(null);
    setError(null);
    setIsLoading(false);
    setHasRunAttempt(false);
    revokePreviewObjectUrl();
    setUploadedFile(null);
    setPreviewUrl(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleRunCheck = async () => {
    if (!uploadedFile) return;

    setHasRunAttempt(true);
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("image", uploadedFile);
      formData.append("buildingType", buildingType);
      formData.append("codeStandard", codeStandard);

      const res = await fetch("/api/compliance", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        const baseError = data?.error || "Analysis failed";
        const details = data?.details ? String(data.details) : null;
        throw new Error(details ? `${baseError} ${details}` : baseError);
      }

      setResult(data.result as ComplianceResult);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Analysis failed. Please try again.";
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    return () => revokePreviewObjectUrl();
  }, []);

  useEffect(() => {
    if (result) {
      resultsRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [result]);

  const workflow = (
    <>
      <div>
        <span className="animate-fadeUp delay-100 inline-flex px-0 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--color-muted)]">
          AI-POWERED · BUILDING CODE ANALYSIS
        </span>
        <h1 className="animate-fadeUp delay-200 mt-5 text-3xl font-bold uppercase tracking-[0.1em] leading-tight text-[var(--color-text)] md:text-5xl">
          Compliance
          <br />
          <span className="text-[var(--color-text)]">Checker</span>
        </h1>
        <p className="animate-fadeUp delay-300 mt-4 max-w-md text-sm leading-relaxed text-[var(--color-muted)]">
          Upload a floor plan. Our AI detects code violations across egress,
          accessibility, fire safety, habitable space, and more.
        </p>
      </div>

      <div className="mt-10">
        <div className="animate-fadeUp delay-300 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="md:border-r md:border-[var(--color-border)] md:pr-6">
              <label className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--color-text)]">
                Building Type
              </label>
              <select
                value={buildingType}
                onChange={(e) => setBuildingType(e.target.value)}
                className="w-full cursor-pointer rounded-md border border-[var(--color-border)] bg-[var(--color-surface-2)] px-3 py-2 text-sm text-[var(--color-text)] outline-none transition-colors focus:border-[var(--color-border-hover)]"
              >
                {[
                  "Residential",
                  "Commercial",
                  "Industrial",
                  "Institutional",
                  "Hospitality",
                  "Mixed-Use",
                  "Workspace",
                  "Recreational",
                ].map((t) => (
                  <option key={t} value={t} className="bg-[var(--color-surface)]">
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--color-text)]">
                Code Standard
              </label>
              <select
                value={codeStandard}
                onChange={(e) => setCodeStandard(e.target.value)}
                className="w-full cursor-pointer rounded-md border border-[var(--color-border)] bg-[var(--color-surface-2)] px-3 py-2 text-sm text-[var(--color-text)] outline-none transition-colors focus:border-[var(--color-border-hover)]"
              >
                {[
                  "General (Best Practice)",
                  "IBC 2021",
                  "ADA Standards",
                  "NFPA 101",
                  "NBC India 2016",
                  "Local Authority",
                ].map((s) => (
                  <option key={s} value={s} className="bg-[var(--color-surface)]">
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5">
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={(e) => handleFileSelect(e.target.files?.[0])}
        />

        <div
          className={[
            "animate-fadeUp delay-400 relative cursor-pointer select-none overflow-hidden rounded-xl border border-dashed transition-colors duration-200",
            isFullLanding
              ? "min-h-[min(52vh,520px)] md:min-h-[min(58vh,600px)]"
              : "min-h-[200px] md:min-h-[260px]",
            isDragOver
              ? "border-[var(--color-upload-dashed-hover)] bg-[var(--color-surface-2)]"
              : "border-[var(--color-upload-dashed)] bg-[var(--color-surface)]",
          ].join(" ")}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragOver(true);
          }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragOver(false);
            handleFileSelect(e.dataTransfer.files?.[0]);
          }}
          onClick={() => inputRef.current?.click()}
          role="button"
          tabIndex={0}
        >
          {previewUrl && uploadedFile ? (
            <div className="flex h-full flex-col">
              <div className="relative w-full px-4 pb-3 pt-4">
                <div
                  className={[
                    "relative w-full overflow-hidden rounded-lg",
                    isFullLanding
                      ? "h-[min(70vh,720px)]"
                      : "h-72",
                  ].join(" ")}
                >
                  <Image
                    src={previewUrl}
                    alt="Floor plan preview"
                    fill
                    unoptimized
                    className="object-contain"
                  />
                </div>
                {isLoading ? (
                  <div className="absolute inset-0 flex items-center justify-center rounded-lg bg-[var(--color-overlay)]">
                    <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--color-border)] border-t-[var(--color-accent)]" />
                  </div>
                ) : null}
              </div>
              <div className="mt-auto flex items-center justify-between gap-3 rounded-b-xl bg-[var(--color-surface-2)] px-4 py-3">
                <p className="truncate text-xs text-[var(--color-muted)]">
                  {uploadedFile.name}
                </p>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemove();
                  }}
                  className="text-xs font-medium uppercase tracking-[0.1em] text-[var(--color-muted)] transition-colors hover:text-[var(--color-text)]"
                >
                  × REMOVE
                </button>
              </div>
            </div>
          ) : (
            <div
              className={[
                "flex flex-col items-center justify-center gap-4 px-6 py-10",
                isFullLanding
                  ? "min-h-[min(52vh,520px)] md:min-h-[min(58vh,600px)]"
                  : "min-h-[200px] md:min-h-[260px]",
              ].join(" ")}
            >
              <svg
                width="40"
                height="40"
                viewBox="0 0 40 40"
                fill="none"
                aria-hidden
              >
                <rect
                  x="4.5"
                  y="4.5"
                  width="31"
                  height="31"
                  rx="8"
                  stroke="var(--color-text)"
                  strokeWidth="1.5"
                />
                <path
                  d="M20 28V14M20 14L14.5 19.5M20 14L25.5 19.5"
                  stroke="var(--color-text)"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <p className="text-xl font-semibold uppercase tracking-[0.1em] text-[var(--color-text)]">
                Drop floor plan here
              </p>
              <p className="text-center text-xs tracking-wide text-[var(--color-muted)]">
                PNG · JPG · WebP up to 10 MB
              </p>
              <button
                type="button"
                className="rounded-sm border border-[var(--color-accent)] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--color-accent)] transition-colors duration-200 hover:bg-[var(--color-btn-primary-bg)] hover:text-[var(--color-btn-primary-text)]"
                onClick={(e) => {
                  e.stopPropagation();
                  inputRef.current?.click();
                }}
              >
                SELECT FILE
              </button>
            </div>
          )}
        </div>

        {uploadError && (
          <p className="mt-3 text-center text-sm text-[var(--color-danger)]">
            {uploadError}
          </p>
        )}
      </div>

      <div className="mt-5">
        <button
          type="button"
          disabled={!uploadedFile || isLoading}
          onClick={handleRunCheck}
          className={[
            "flex min-h-[52px] w-full items-center justify-center gap-3 rounded-xl border text-sm font-medium uppercase tracking-[0.12em] transition-all md:min-h-[56px]",
            isLoading
              ? "cursor-not-allowed border-[var(--color-btn-outline)] bg-[var(--color-surface-2)] text-[var(--color-muted)]"
              : uploadedFile
                ? "cursor-pointer border-[var(--color-accent)] bg-[var(--color-btn-primary-bg)] text-[var(--color-btn-primary-text)] hover:scale-[1.005] hover:opacity-90"
                : "cursor-not-allowed border-[var(--color-btn-outline)] bg-transparent text-[var(--color-muted)]",
          ].join(" ")}
        >
          {isLoading ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--color-border)] border-t-[var(--color-accent)]" />
              ANALYZING PLAN...
            </>
          ) : (
            <>
              <FileSearch2 className="h-4 w-4" />
              RUN COMPLIANCE CHECK
            </>
          )}
        </button>
        {uploadedFile && !isLoading ? (
          <p className="mt-3 text-center text-[10px] tracking-wide text-[var(--color-muted)]">
            Analysis typically takes 15–30 seconds
          </p>
        ) : null}
      </div>

      {error && (
        <div className="mt-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--color-danger-border)] bg-[var(--color-danger-bg)] px-4 py-2 text-sm text-[var(--color-danger)]">
            <AlertCircle className="w-4 h-4" />
            {error}
          </div>
        </div>
      )}
    </>
  );

  return (
    <div
      className={[
        "relative z-10 min-h-screen pb-14",
        isFullLanding ? "pt-6" : "pt-10",
      ].join(" ")}
    >
      {!result ? (
        isFullLanding ? (
          <div className="mx-auto flex min-h-[calc(100dvh-3.5rem)] w-full max-w-7xl flex-col justify-center px-5 pb-8 pt-2 transition-[max-width,padding] duration-300 ease-out md:min-h-[calc(100dvh-4rem)] md:px-10">
            {workflow}
          </div>
        ) : (
          <div className="mx-auto max-w-3xl px-5 pt-12 transition-[max-width,padding] duration-300 ease-out md:px-6">
            {workflow}
          </div>
        )
      ) : (
        <div
          ref={resultsRef}
          className="animate-fadeUp mx-auto mt-6 grid w-full max-w-7xl grid-cols-1 gap-6 pb-20 pl-3 pr-5 opacity-100 transition-all duration-500 translate-y-0 [grid-template-areas:'main'_'violations'_'passed'] md:pl-4 md:pr-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,min(48rem,100%))_minmax(0,0.85fr)] lg:[grid-template-areas:'violations_main_passed']"
        >
          <aside className="[grid-area:violations] lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:pr-3 lg:self-start">
            <ViolationsSection violations={result.violations} />
          </aside>

          <div className="[grid-area:main] mx-auto w-full max-w-3xl px-0 pt-12 md:px-0">
            {workflow}
            <div className="mt-8 space-y-6">
              <ComplianceReportSummary result={result} />
              <ComplianceResultsFooter onReanalyze={handleRemove} />
            </div>
          </div>

          <aside className="[grid-area:passed] lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:self-start">
            <PassedChecksSection passedChecks={result.passedChecks} />
          </aside>
        </div>
      )}
    </div>
  );
}
