import { describe, expect, it } from "vitest";
import {
  parseIntakeModelOutput,
  parseIntakeRequest,
  parseJsonFromModelText,
} from "./schema";
import { INTAKE_MAX_CHARS } from "./limits";

function validLine(overrides: Record<string, unknown> = {}) {
  return {
    providerId: "openai",
    modelId: "gpt-6.2-sol",
    requestsPerMonth: 120_000,
    avgInputTokens: 6_000,
    avgOutputTokens: 450,
    taskType: "rag_qa",
    qualityRequirement: "good_enough",
    repeatedPrefixPct: 50,
    batchEligiblePct: 20,
    inferredFields: ["avgInputTokens", "avgOutputTokens", "avgInputTokens"],
    ...overrides,
  };
}

describe("AI intake output validation", () => {
  it("accepts a valid LLM output and converts it to form strings", () => {
    const raw = JSON.stringify({ lines: [validLine()] });
    const parsed = parseIntakeModelOutput(parseJsonFromModelText(raw));

    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    expect(parsed.lines).toHaveLength(1);
    const line = parsed.lines[0];
    expect(line).toMatchObject({
      providerId: "openai",
      modelId: "gpt-6.2-sol",
      requestsPerMonth: "120000",
      avgInputTokens: "6000",
      avgOutputTokens: "450",
      taskType: "rag_qa",
      qualityRequirement: "good_enough",
      repeatedPrefixPct: "50",
      batchEligiblePct: "20",
    });
    // Duplicate inferred names are removed, order is kept.
    expect(line.inferredFields).toEqual(["avgInputTokens", "avgOutputTokens"]);
  });

  it("reads JSON inside a fenced code block or with extra prose around it", () => {
    const fenced = '```json\n{"lines": []}\n```';
    expect(parseJsonFromModelText(fenced)).toEqual({ lines: [] });

    const wrapped = 'Here you go: {"lines": []} Hope that helps.';
    expect(parseJsonFromModelText(wrapped)).toEqual({ lines: [] });

    expect(parseJsonFromModelText("not json at all")).toBeNull();
    expect(parseJsonFromModelText("")).toBeNull();
  });

  it("rejects partial, invalid or empty LLM output so the UI falls back", () => {
    // Missing output tokens: partial answer must not be patched with defaults.
    const partial = validLine();
    delete (partial as Record<string, unknown>).avgOutputTokens;
    expect(parseIntakeModelOutput({ lines: [partial] }).ok).toBe(false);

    // A guessed range as text instead of a number.
    expect(
      parseIntakeModelOutput({
        lines: [validLine({ requestsPerMonth: "about 100k" })],
      }).ok,
    ).toBe(false);

    // Out of range values.
    expect(
      parseIntakeModelOutput({ lines: [validLine({ requestsPerMonth: 0 })] }).ok,
    ).toBe(false);
    expect(
      parseIntakeModelOutput({ lines: [validLine({ avgInputTokens: 100_001 })] }).ok,
    ).toBe(false);
    expect(
      parseIntakeModelOutput({ lines: [validLine({ repeatedPrefixPct: 120 })] }).ok,
    ).toBe(false);
    expect(
      parseIntakeModelOutput({ lines: [validLine({ avgOutputTokens: 12.5 })] }).ok,
    ).toBe(false);

    // Unknown enum values and unknown inferred field names.
    expect(
      parseIntakeModelOutput({ lines: [validLine({ taskType: "vibes" })] }).ok,
    ).toBe(false);
    expect(
      parseIntakeModelOutput({ lines: [validLine({ qualityRequirement: "best" })] }).ok,
    ).toBe(false);
    expect(
      parseIntakeModelOutput({
        lines: [validLine({ inferredFields: ["secretField"] })],
      }).ok,
    ).toBe(false);

    // Empty answer, wrong shape and non-JSON text.
    expect(parseIntakeModelOutput({ lines: [] }).ok).toBe(false);
    expect(parseIntakeModelOutput(null).ok).toBe(false);
    expect(parseIntakeModelOutput({ lines: "none" }).ok).toBe(false);
    expect(parseIntakeModelOutput(parseJsonFromModelText("Sorry, I cannot help.")).ok).toBe(
      false,
    );

    // Too many lines.
    expect(
      parseIntakeModelOutput({ lines: Array.from({ length: 13 }, () => validLine()) }).ok,
    ).toBe(false);
  });

  it("rejects a model that does not exist or does not belong to the provider", () => {
    const unknown = parseIntakeModelOutput({
      lines: [validLine({ modelId: "gpt-9-imaginary" })],
    });
    expect(unknown.ok).toBe(false);
    if (!unknown.ok) expect(unknown.error).toMatch(/unknown model/i);

    const mismatch = parseIntakeModelOutput({
      lines: [validLine({ providerId: "anthropic", modelId: "gpt-6.2-sol" })],
    });
    expect(mismatch.ok).toBe(false);
    if (!mismatch.ok) expect(mismatch.error).toMatch(/pairs anthropic with gpt-6\.2-sol/i);
  });

  it("checks the intake description length and type before any model call", () => {
    expect(parseIntakeRequest({ description: "  120k RAG calls on GPT-6.2 Sol  " })).toEqual({
      ok: true,
      description: "120k RAG calls on GPT-6.2 Sol",
    });
    expect(parseIntakeRequest({ description: "hi" })).toMatchObject({
      ok: false,
      code: "invalid_input",
    });
    expect(parseIntakeRequest({ description: 42 })).toMatchObject({
      ok: false,
      code: "invalid_input",
    });
    expect(parseIntakeRequest({ description: "x".repeat(INTAKE_MAX_CHARS + 1) })).toMatchObject({
      ok: false,
      code: "input_too_long",
    });
    expect(parseIntakeRequest(null)).toMatchObject({ ok: false, code: "invalid_input" });
  });
});
