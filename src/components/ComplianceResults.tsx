import { useMemo, useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";

type RiskLevel = "low" | "medium" | "high" | "critical";
type Severity = "info" | "warning" | "error" | "critical";

export type ComplianceResult = {
  summary: string;
  changeTitle?: string;
  overallRisk: RiskLevel;
  violations: {
    id: string;
    category: string;
    severity: Severity;
    title: string;
    description: string;
    recommendation: string;
    location: string;
  }[];
  passedChecks: {
    category: string;
    description: string;
  }[];
};

function riskTextClasses(overallRisk: RiskLevel) {
  switch (overallRisk) {
    case "low":
      return "text-[var(--color-text)]";
    case "medium":
      return "text-[var(--color-text)]";
    case "high":
      return "text-[var(--color-text)]";
    case "critical":
      return "text-[var(--color-text)]";
  }
}

function severityPillClasses(severity: Severity) {
  switch (severity) {
    case "info":
      return "border border-[var(--color-btn-outline)] text-[var(--color-text)]";
    case "warning":
      return "border border-[var(--color-btn-outline)] text-[var(--color-text)]";
    case "error":
      return "border border-[var(--color-btn-outline)] text-[var(--color-text)]";
    case "critical":
      return "border border-[var(--color-btn-outline)] text-[var(--color-text)]";
  }
}

function severityAccentBarClasses(severity: Severity) {
  switch (severity) {
    case "info":
      return "bg-[var(--color-btn-outline)]";
    case "warning":
      return "bg-[var(--color-btn-outline)]";
    case "error":
      return "bg-[var(--color-btn-outline)]";
    case "critical":
      return "bg-[var(--color-btn-hover-border)]";
  }
}

export function ComplianceReportSummary({ result }: { result: ComplianceResult }) {
  const { violations, passedChecks } = useMemo(() => {
    return {
      violations: Array.isArray(result.violations) ? result.violations : [],
      passedChecks: Array.isArray(result.passedChecks) ? result.passedChecks : [],
    };
  }, [result.violations, result.passedChecks]);

  return (
    <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-5">
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-start">
        <div>
          <p className="text-[10px] uppercase tracking-widest text-[var(--color-muted)]">
            ANALYSIS COMPLETE
          </p>
          <h2 className="mt-1 text-2xl font-bold uppercase tracking-[0.1em] text-[var(--color-text)]">
            {result.changeTitle || "Compliance Report"}
          </h2>
          <p className="mt-3 max-w-sm text-xs leading-relaxed text-[var(--color-muted)]">
            {result.summary}
          </p>
        </div>

        <div className="text-left md:text-right">
          <p className="text-[10px] uppercase tracking-widest text-[var(--color-muted)]">
            RISK LEVEL
          </p>
          <p
            className={[
              "text-3xl font-semibold uppercase tracking-[0.1em]",
              riskTextClasses(result.overallRisk),
            ].join(" ")}
          >
            {result.overallRisk}
          </p>
          <p className="mt-1 text-xs text-[var(--color-muted)]">
            {violations.length} issues · {passedChecks.length} passed
          </p>
        </div>
      </div>
    </div>
  );
}

export function ViolationsSection({
  violations,
  className = "",
}: {
  violations: ComplianceResult["violations"];
  className?: string;
}) {
  const list = Array.isArray(violations) ? violations : [];

  return (
    <div className={`space-y-4 ${className}`.trim()} aria-live="polite">
      <div className="flex items-center gap-4">
        <div className="h-px flex-1 bg-[var(--color-border)]" />
        <span className="text-[10px] tracking-widest text-[var(--color-muted)]">
          VIOLATIONS
        </span>
        <div className="h-px flex-1 bg-[var(--color-border)]" />
      </div>

      <div className="space-y-3">
        {list.map((v) => (
          <article
            key={v.id}
            className="relative overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-2)] p-5 pl-4 transition-colors hover:border-[var(--color-border-hover)]"
          >
            <span
              className={[
                "absolute bottom-4 left-0 top-4 w-0.5 rounded-full",
                severityAccentBarClasses(v.severity),
              ].join(" ")}
              aria-hidden
            />
            <div className="pl-4">
              <div className="grid min-w-0 grid-cols-1 items-start gap-y-2 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-x-3 sm:gap-y-0">
                <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1.5">
                  <span className="shrink-0 text-[10px] tracking-widest text-[var(--color-muted)]">
                    {v.id}
                  </span>
                  <span className="max-w-full truncate rounded-sm border border-[var(--color-border)] px-2 py-0.5 text-[10px] uppercase tracking-wide text-[var(--color-muted)]">
                    {v.category}
                  </span>
                </div>
                <span
                  className={[
                    "w-fit justify-self-start rounded-sm px-2 py-0.5 text-[10px] uppercase tracking-widest sm:justify-self-end",
                    severityPillClasses(v.severity),
                  ].join(" ")}
                >
                  {v.severity}
                </span>
              </div>

              <h3 className="mt-3 text-base font-semibold uppercase tracking-[0.08em] text-[var(--color-text)]">
                {v.title}
              </h3>
              {v.location ? (
                <p className="mt-1 text-[11px] tracking-wide text-[var(--color-muted)]">
                  {v.location}
                </p>
              ) : null}
              <p className="mt-2 text-xs leading-relaxed text-[var(--color-muted)]">
                {v.description}
              </p>

              <div className="mt-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-3">
                <p className="mb-1.5 text-[9px] font-semibold uppercase tracking-[0.1em] text-[var(--color-text)]">
                  RECOMMENDATION
                </p>
                <p className="text-xs leading-relaxed text-[var(--color-text)]">
                  {v.recommendation}
                </p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export function PassedChecksSection({
  passedChecks,
  className = "",
}: {
  passedChecks: ComplianceResult["passedChecks"];
  className?: string;
}) {
  const [passedOpen, setPassedOpen] = useState(false);
  const list = Array.isArray(passedChecks) ? passedChecks : [];

  return (
    <div className={`space-y-4 ${className}`.trim()}>
      <div className="flex items-center gap-4">
        <div className="h-px flex-1 bg-[var(--color-border)]" />
        <span className="text-[10px] tracking-widest text-[var(--color-muted)]">
          PASSED CHECKS
        </span>
        <div className="h-px flex-1 bg-[var(--color-border)]" />
      </div>

      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
        <button
          type="button"
          onClick={() => setPassedOpen((v) => !v)}
          className="flex w-full items-center justify-between gap-2 text-left text-[10px] tracking-widest text-[var(--color-muted)] transition-colors hover:text-[var(--color-text)]"
        >
          <span>{passedOpen ? "HIDE PASSED CHECKS" : "SHOW PASSED CHECKS"}</span>
          {passedOpen ? (
            <ChevronDown className="h-4 w-4 shrink-0" />
          ) : (
            <ChevronRight className="h-4 w-4 shrink-0" />
          )}
        </button>

        {passedOpen ? (
          <div className="mt-4">
            {list.length ? (
              list.map((c, idx) => (
                <div
                  key={`${c.category}-${idx}`}
                  className="flex items-start gap-3 border-b border-[var(--color-border)] py-2.5 last:border-b-0"
                >
                  <span className="text-xs text-[var(--color-text)]">✓</span>
                  <p className="text-xs text-[var(--color-muted)]">{c.description}</p>
                </div>
              ))
            ) : (
              <p className="text-xs text-[var(--color-muted)]">No passed checks.</p>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function ComplianceResultsFooter({
  onReanalyze,
  className = "",
}: {
  onReanalyze: () => void;
  className?: string;
}) {
  return (
    <div className={`flex flex-wrap gap-3 ${className}`.trim()}>
      <button
        type="button"
        onClick={onReanalyze}
        className="rounded-lg border border-[var(--color-border-hover)] px-5 py-3 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--color-muted)] transition-colors hover:border-[var(--color-btn-hover-border)] hover:text-[var(--color-text)]"
      >
        Analyze Another
      </button>
      <button
        type="button"
        disabled
        className="rounded-lg border border-[var(--color-btn-outline)] px-5 py-3 text-xs font-semibold uppercase tracking-[0.1em] text-[var(--color-muted)] opacity-60"
      >
        Export Report
      </button>
    </div>
  );
}
