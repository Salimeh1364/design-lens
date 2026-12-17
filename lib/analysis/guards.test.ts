import { describe, expect, it } from "vitest";
import type { AnalysisResult } from "@/types/analysis";
import { isAnalysisErrorBody, isAnalysisResult, isImageMimeType } from "./guards";

function validResult(): AnalysisResult {
  return {
    overallScore: 72,
    summary: "The screen is readable, with a quiet heading.",
    scores: [
      {
        id: "visualHierarchy",
        score: 60,
        summary: "The heading does not lead the scan.",
      },
      {
        id: "contrast",
        score: 80,
        summary: "Body text is readable against the page.",
      },
      {
        id: "spacing",
        score: 70,
        summary: "Sections keep a steady rhythm.",
      },
      {
        id: "typography",
        score: 75,
        summary: "The type scale is clear.",
      },
    ],
    critiques: [
      {
        title: "Quiet heading",
        severity: "high",
        feedback: "The heading does not lead the scan.",
        recommendation: "Increase the heading size.",
        evidence: [
          {
            observation: "The heading is smaller than the button.",
            location: "hero",
          },
        ],
      },
    ],
  };
}

describe("isAnalysisResult", () => {
  it("accepts a complete critique, including scores in any order", () => {
    const result = validResult();
    expect(isAnalysisResult(result)).toBe(true);

    result.scores.reverse();
    result.overallScore = 0;
    result.scores[0].score = 100;
    expect(isAnalysisResult(result)).toBe(true);
  });

  it("rejects a body that would leave a hole in the score grid", () => {
    const missingAxis = validResult();
    missingAxis.scores = missingAxis.scores.filter((score) => score.id !== "contrast");
    expect(isAnalysisResult(missingAxis)).toBe(false);

    const unknownAxis = {
      ...validResult(),
      scores: validResult().scores.map((score, index) =>
        index === 0 ? { ...score, id: "color" } : score,
      ),
    };
    expect(isAnalysisResult(unknownAxis)).toBe(false);
  });

  it("rejects scores and text the notes panel cannot render", () => {
    const nanScore = validResult();
    nanScore.overallScore = Number.NaN;
    expect(isAnalysisResult(nanScore)).toBe(false);

    const outOfRange = validResult();
    outOfRange.scores[1].score = 101;
    expect(isAnalysisResult(outOfRange)).toBe(false);

    const blankSummary = validResult();
    blankSummary.summary = "   ";
    expect(isAnalysisResult(blankSummary)).toBe(false);

    const longSummary = validResult();
    longSummary.summary = "x".repeat(1001);
    expect(isAnalysisResult(longSummary)).toBe(false);

    const noNotes = validResult();
    noNotes.critiques = [];
    expect(isAnalysisResult(noNotes)).toBe(false);

    const tooManyNotes = validResult();
    tooManyNotes.critiques = Array.from({ length: 7 }, () => validResult().critiques[0]);
    expect(isAnalysisResult(tooManyNotes)).toBe(false);

    const noEvidence = validResult();
    noEvidence.critiques[0].evidence = [];
    expect(isAnalysisResult(noEvidence)).toBe(false);

    expect(isAnalysisResult(null)).toBe(false);
    expect(isAnalysisResult([])).toBe(false);
  });
});

describe("isAnalysisErrorBody", () => {
  it("accepts a known code with a string fallback", () => {
    expect(isAnalysisErrorBody({ code: "parse", message: "Unexpected shape." })).toBe(true);
    expect(isAnalysisErrorBody({ code: "timeout", message: "" })).toBe(true);
  });

  it("rejects an unknown code or a missing message", () => {
    expect(isAnalysisErrorBody({ code: "nope", message: "Unexpected shape." })).toBe(false);
    expect(isAnalysisErrorBody({ code: "timeout" })).toBe(false);
    expect(isAnalysisErrorBody({ message: "Unexpected shape." })).toBe(false);
    expect(isAnalysisErrorBody(null)).toBe(false);
  });
});

describe("isImageMimeType", () => {
  it("accepts only the screenshot types the dropzone and the model share", () => {
    expect(isImageMimeType("image/png")).toBe(true);
    expect(isImageMimeType("image/jpeg")).toBe(true);
    expect(isImageMimeType("image/webp")).toBe(true);
    expect(isImageMimeType("image/gif")).toBe(false);
    expect(isImageMimeType("image/jpg")).toBe(false);
  });
});
