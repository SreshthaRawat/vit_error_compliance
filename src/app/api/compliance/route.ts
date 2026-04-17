import { NextResponse } from "next/server";
import {
  createDemoComplianceResult,
  normalizeComplianceResult,
} from "../../../lib/compliance";

export const runtime = "nodejs";

const DEFAULT_GEMINI_COMPLIANCE_MODEL = "gemini-2.5-flash";

const systemPrompt = `You are an expert architectural compliance reviewer specializing in building codes.
Analyze the provided floor plan image and identify all potential code violations.
Return ONLY valid JSON. No markdown, no explanation outside JSON.

JSON schema:
{
  "summary": string,
  "overallRisk": "low" | "medium" | "high" | "critical",
  "violations": [
    {
      "id": string,
      "category": "egress" | "accessibility" | "fire_safety" | "habitable_space" | "structural" | "ventilation" | "other",
      "severity": "info" | "warning" | "error" | "critical",
      "title": string,
      "description": string,
      "recommendation": string,
      "location": string
    }
  ],
  "passedChecks": [
    {
      "category": string,
      "description": string
    }
  ]
}`;

function safeExtractJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
  }

  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  if (fenced?.[1]) {
    return JSON.parse(fenced[1]);
  }

  const objMatch = text.match(/(\{[\s\S]*\})/);
  if (objMatch?.[1]) {
    return JSON.parse(objMatch[1]);
  }

  throw new Error("Failed to parse JSON from Gemini response.");
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const image = formData.get("image");
    const buildingType = String(formData.get("buildingType") || "");
    const codeStandard = String(formData.get("codeStandard") || "");

    if (!image || !(image instanceof File)) {
      return NextResponse.json(
        { error: "Missing image file." },
        { status: 400 },
      );
    }
    if (!buildingType) {
      return NextResponse.json(
        { error: "Missing buildingType." },
        { status: 400 },
      );
    }
    if (!codeStandard) {
      return NextResponse.json(
        { error: "Missing codeStandard." },
        { status: 400 },
      );
    }

    const allowedMediaTypes = new Set(["image/png", "image/jpeg", "image/webp"]);
    if (!allowedMediaTypes.has(image.type)) {
      return NextResponse.json(
        { error: "Unsupported image type." },
        { status: 400 },
      );
    }

    const buffer = Buffer.from(await image.arrayBuffer());
    const base64 = buffer.toString("base64");
    const mediaType = image.type as "image/png" | "image/jpeg" | "image/webp";
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        {
          result: createDemoComplianceResult({
            buildingType,
            codeStandard,
            filename: image.name,
            reason:
              "GEMINI_API_KEY is missing, so the app is running in local demo mode.",
          }),
        },
      );
    }

    // Prefer text/vision models for structured compliance JSON. Vitruvi-AI uses
    // GEMINI_IMAGE_MODEL for image *generation*, which is the wrong default here.
    const modelCandidates = Array.from(
      new Set(
        [
          process.env.GEMINI_COMPLIANCE_MODEL?.trim(),
          process.env.GEMINI_MODEL?.trim(),
          DEFAULT_GEMINI_COMPLIANCE_MODEL,
          process.env.GEMINI_IMAGE_MODEL?.trim(),
        ].filter((m): m is string => Boolean(m)),
      ),
    );

    const maxOutputTokensRaw = Number.parseInt(
      process.env.GEMINI_MAX_OUTPUT_TOKENS || "8192",
      10,
    );
    const maxOutputTokens = Number.isFinite(maxOutputTokensRaw)
      ? Math.min(Math.max(maxOutputTokensRaw, 2048), 65536)
      : 8192;

    const userMessage = `Analyze this ${buildingType} floor plan for compliance with ${codeStandard} standards.
Look for violations related to: egress paths and door widths, room dimensions and habitable space,
accessibility (turning radius, clearances), fire safety (exit locations, travel distance),
ventilation, and any other code concerns you can infer from the drawing.`;

    let lastError: string | null = null;
    for (const model of modelCandidates) {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          body: JSON.stringify({
            generationConfig: {
              responseMimeType: "application/json",
              maxOutputTokens,
            },
            contents: [
              {
                parts: [
                  { text: `${systemPrompt}\n\n${userMessage}` },
                  {
                    inlineData: {
                      mimeType: mediaType,
                      data: base64,
                    },
                  },
                ],
              },
            ],
          }),
        },
      );

      if (!response.ok) {
        const bodyText = await response.text().catch(() => "");
        lastError = `Gemini request failed for model "${model}" (status ${response.status}): ${bodyText.slice(
          0,
          1000,
        )}`;
        continue;
      }

      const data = await response.json().catch(() => null);
      const candidate = data?.candidates?.[0];
      const finishReason = candidate?.finishReason as string | undefined;
      const contentText = candidate?.content?.parts
        ?.map((part: { text?: string }) => part.text ?? "")
        .join("")
        .trim();

      if (!contentText) {
        lastError = `Gemini returned an empty response for model "${model}".`;
        continue;
      }

      try {
        const parsed = safeExtractJson(contentText);
        return NextResponse.json({
          result: normalizeComplianceResult(parsed, {
            analysisMode: "live",
            analysisEngine: model,
          }),
        });
      } catch (e) {
        const tokenHint =
          finishReason === "MAX_TOKENS"
            ? ` Output was truncated (MAX_TOKENS). Increase GEMINI_MAX_OUTPUT_TOKENS (currently ${maxOutputTokens}).`
            : "";
        lastError =
          e instanceof Error
            ? `Gemini returned non-JSON content for model "${model}": ${e.message}.${tokenHint} Content: ${contentText.slice(
                0,
                800,
              )}`
            : `Gemini returned non-JSON content for model "${model}".${tokenHint}`;
      }
    }

    console.warn("Falling back to demo compliance result:", lastError);
    return NextResponse.json({
      result: createDemoComplianceResult({
        buildingType,
        codeStandard,
        filename: image.name,
        reason:
          "Live Gemini analysis was unavailable, so a local demo report is shown instead. Check the server logs and Gemini credentials to restore live mode.",
      }),
    });
  } catch (e) {
    console.error("Compliance API route failed:", e);
    return NextResponse.json(
      {
        error: "Analysis failed.",
        details: e instanceof Error ? e.message : "Unknown error.",
      },
      { status: 500 },
    );
  }
}

