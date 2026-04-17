export type AnalysisMode = "demo" | "live";
export type RiskLevel = "low" | "medium" | "high" | "critical";
export type Severity = "info" | "warning" | "error" | "critical";

export type ComplianceViolation = {
  id: string;
  category: string;
  severity: Severity;
  title: string;
  description: string;
  recommendation: string;
  location: string;
};

export type PassedCheck = {
  category: string;
  description: string;
};

export type ComplianceResult = {
  summary: string;
  changeTitle?: string;
  overallRisk: RiskLevel;
  violations: ComplianceViolation[];
  passedChecks: PassedCheck[];
  analysisMode?: AnalysisMode;
  analysisEngine?: string;
  analysisNote?: string;
};

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : null;
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function normalizeRiskLevel(value: unknown): RiskLevel {
  switch (value) {
    case "low":
    case "medium":
    case "high":
    case "critical":
      return value;
    default:
      return "medium";
  }
}

function normalizeSeverity(value: unknown): Severity {
  switch (value) {
    case "info":
    case "warning":
    case "error":
    case "critical":
      return value;
    default:
      return "warning";
  }
}

export function normalizeComplianceResult(
  value: unknown,
  metadata?: {
    analysisMode?: AnalysisMode;
    analysisEngine?: string;
    analysisNote?: string;
  },
): ComplianceResult {
  const source = asRecord(value) ?? {};
  const rawViolations = Array.isArray(source.violations) ? source.violations : [];
  const rawPassedChecks = Array.isArray(source.passedChecks) ? source.passedChecks : [];

  const violations: ComplianceViolation[] = rawViolations.map((entry, index) => {
    const violation = asRecord(entry) ?? {};

    return {
      id: asString(violation.id, `V-${String(index + 1).padStart(3, "0")}`),
      category: asString(violation.category, "other"),
      severity: normalizeSeverity(violation.severity),
      title: asString(violation.title, `Finding ${index + 1}`),
      description: asString(
        violation.description,
        "No description was returned for this finding.",
      ),
      recommendation: asString(
        violation.recommendation,
        "Review this item against the relevant building code requirements.",
      ),
      location: asString(violation.location),
    };
  });

  const passedChecks: PassedCheck[] = rawPassedChecks.map((entry) => {
    const passedCheck = asRecord(entry) ?? {};

    return {
      category: asString(passedCheck.category, "general"),
      description: asString(
        passedCheck.description,
        "A successful check was returned without extra detail.",
      ),
    };
  });

  return {
    summary: asString(
      source.summary,
      "The analysis completed, but the response did not include a summary.",
    ),
    changeTitle: asString(source.changeTitle) || undefined,
    overallRisk: normalizeRiskLevel(source.overallRisk),
    violations,
    passedChecks,
    analysisMode: metadata?.analysisMode,
    analysisEngine: metadata?.analysisEngine,
    analysisNote: metadata?.analysisNote,
  };
}

export function createDemoComplianceResult(input: {
  buildingType: string;
  codeStandard: string;
  filename?: string;
  reason?: string;
}): ComplianceResult {
  const buildingType = input.buildingType || "General";
  const codeStandard = input.codeStandard || "Best Practice";
  const filenameSuffix = input.filename ? ` for ${input.filename}` : "";

  return normalizeComplianceResult(
    {
      changeTitle: `${buildingType} Demo Report`,
      summary: `This is a local demo response${filenameSuffix}. Add a Gemini API key to switch from demo output to image-aware live analysis for ${codeStandard}.`,
      overallRisk: "medium",
      violations: [
        {
          id: "DEMO-001",
          category: "other",
          severity: "info",
          title: "Demo mode is active",
          description:
            "The project is running without external AI credentials, so this response is a safe placeholder that keeps the full upload flow working locally.",
          recommendation:
            "Create a .env.local file with GEMINI_API_KEY to enable real Gemini analysis against uploaded floor plans.",
          location: "Local setup",
        },
        {
          id: "DEMO-002",
          category: "egress",
          severity: "warning",
          title: "Manual egress review recommended",
          description: `Use the uploaded ${buildingType.toLowerCase()} plan to verify clear exit paths, corridor widths, and door swing/clearance requirements under ${codeStandard}.`,
          recommendation:
            "Confirm door clear widths, travel distances, and obstructions directly on the drawing before sign-off.",
          location: "Circulation and exits",
        },
      ],
      passedChecks: [
        {
          category: "input",
          description: `The upload pipeline accepted the floor plan and prepared a compliance response for ${buildingType}.`,
        },
        {
          category: "app",
          description:
            "The app is healthy end-to-end in local demo mode, including upload, API handling, and results rendering.",
        },
      ],
    },
    {
      analysisMode: "demo",
      analysisEngine: "local-demo",
      analysisNote:
        input.reason ||
        "Live Gemini analysis is not configured yet, so the app is showing a demo report.",
    },
  );
}
