import { NextResponse } from "next/server";
import {
  getOllamaConfig,
  getOpenAiApiKey,
  getOpenAiModel,
  isAiIntakeEnabled,
} from "@/lib/env";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import {
  parseIntakeModelOutput,
  parseIntakeRequest,
  parseJsonFromModelText,
} from "@/lib/intake/schema";
import {
  INTAKE_JSON_SCHEMA,
  buildIntakeSystemPrompt,
  buildIntakeUserMessage,
} from "@/lib/intake/prompt";
import {
  callCostUsd,
  checkDailyBudget,
  recordLlmSpendUsd,
  worstCaseCallCostUsd,
} from "@/lib/server/llmBudget";

export type IntakeErrorCode =
  | "ai_disabled"
  | "not_configured"
  | "rate_limited"
  | "input_too_long"
  | "invalid_input"
  | "daily_cap_reached"
  | "timeout"
  | "upstream_error"
  | "invalid_output";

const INTAKE_RULE = { limit: 5, windowMs: 10 * 60 * 1000 };
const INTAKE_TIMEOUT_MS = 25_000;
// Local Ollama runs on the visitor's own machine and can be slow on first load.
const OLLAMA_TIMEOUT_MS = 120_000;
const MAX_BODY_BYTES = 20_000;
// Conservative token ceilings for the budget check. The request text is
// capped at 1,200 characters and the answer at 2,500 tokens.
const MAX_CALL_INPUT_TOKENS = 4_000;
const MAX_CALL_OUTPUT_TOKENS = 2_500;

type IntakeBackend =
  | {
      kind: "openai";
      apiKey: string;
      model: string;
      endpoint: string;
      timeoutMs: number;
    }
  | {
      kind: "ollama";
      model: string;
      endpoint: string;
      timeoutMs: number;
    };

/**
 * Picks the model backend. Ollama wins when OLLAMA_MODEL or OLLAMA_BASE_URL is
 * set, so local development needs no OpenAI key and no spend. Otherwise the
 * route uses OpenAI when OPENAI_API_KEY is present.
 */
function getIntakeBackend(): IntakeBackend | null {
  const ollama = getOllamaConfig();
  if (ollama) {
    const base = ollama.baseUrl.endsWith("/v1")
      ? ollama.baseUrl
      : `${ollama.baseUrl}/v1`;
    return {
      kind: "ollama",
      model: ollama.model,
      endpoint: `${base}/chat/completions`,
      timeoutMs: OLLAMA_TIMEOUT_MS,
    };
  }
  const apiKey = getOpenAiApiKey();
  if (!apiKey) return null;
  return {
    kind: "openai",
    apiKey,
    model: getOpenAiModel(),
    endpoint: "https://api.openai.com/v1/chat/completions",
    timeoutMs: INTAKE_TIMEOUT_MS,
  };
}

function fail(
  status: number,
  code: IntakeErrorCode,
  message: string,
  headers?: HeadersInit,
): NextResponse {
  return NextResponse.json(
    { ok: false, code, message, fallbackToManual: true },
    { status, headers: { "Cache-Control": "no-store", ...headers } },
  );
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`intake:${ip}`, INTAKE_RULE);
  if (!rate.allowed) {
    return fail(
      429,
      "rate_limited",
      `Too many AI intake requests from this connection. Try again in ${rate.retryAfterSeconds} seconds, or use the manual form below.`,
      { "Retry-After": String(rate.retryAfterSeconds) },
    );
  }

  if (!isAiIntakeEnabled()) {
    return fail(
      503,
      "ai_disabled",
      "Plain-English intake is turned off right now. Use the manual form below. It gives the same report.",
    );
  }

  const backend = getIntakeBackend();
  if (!backend) {
    return fail(
      503,
      "not_configured",
      "Plain-English intake is not set up on this server yet. Use the manual form below. It gives the same report.",
    );
  }

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return fail(413, "input_too_long", "That description is too long. Shorten it and try again, or use the manual form.");
  }

  let body: unknown;
  try {
    body = (await request.json()) as unknown;
  } catch {
    return fail(400, "invalid_input", "Send the workload description as JSON.");
  }

  const parsedRequest = parseIntakeRequest(body);
  if (!parsedRequest.ok) {
    return fail(
      parsedRequest.code === "input_too_long" ? 413 : 400,
      parsedRequest.code,
      parsedRequest.message,
    );
  }

  const model = backend.model;
  if (backend.kind === "openai") {
    const worstCase = worstCaseCallCostUsd(
      model,
      MAX_CALL_INPUT_TOKENS,
      MAX_CALL_OUTPUT_TOKENS,
    );
    const budget = await checkDailyBudget(worstCase);
    if (!budget.allowed) {
      return fail(
        429,
        "daily_cap_reached",
        "The free AI intake has reached its daily spend limit. Use the manual form below. It works the same way and has no limit.",
      );
    }
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), backend.timeoutMs);

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (backend.kind === "openai") {
    headers.Authorization = `Bearer ${backend.apiKey}`;
  }
  const maxTokensField =
    backend.kind === "openai" ? "max_completion_tokens" : "max_tokens";

  let response: Response;
  try {
    response = await fetch(backend.endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: buildIntakeSystemPrompt() },
          { role: "user", content: buildIntakeUserMessage(parsedRequest.description) },
        ],
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "billbreak_workload",
            strict: true,
            schema: INTAKE_JSON_SCHEMA,
          },
        },
        [maxTokensField]: MAX_CALL_OUTPUT_TOKENS,
        temperature: 0,
      }),
      signal: controller.signal,
    });
  } catch (error) {
    const aborted =
      error instanceof Error &&
      (error.name === "AbortError" || controller.signal.aborted);
    if (aborted) {
      return fail(
        504,
        "timeout",
        "Plain-English intake took too long to answer. Use the manual form below. Nothing is lost.",
      );
    }
    console.error(
      `Intake request to ${backend.kind} failed:`,
      error instanceof Error ? error.message : "unknown error",
    );
    return fail(
      502,
      "upstream_error",
      "Plain-English intake is unavailable right now. Use the manual form below. Nothing is lost.",
    );
  } finally {
    clearTimeout(timer);
  }

  if (!response.ok) {
    console.error(`Intake backend (${backend.kind}) returned status`, response.status);
    return fail(
      502,
      "upstream_error",
      "Plain-English intake is unavailable right now. Use the manual form below. Nothing is lost.",
    );
  }

  let payload: unknown;
  try {
    payload = (await response.json()) as unknown;
  } catch {
    return fail(
      502,
      "invalid_output",
      "The AI returned an unreadable answer. Use the manual form below. Nothing is lost.",
    );
  }

  const completion = payload as {
    choices?: Array<{ message?: { content?: unknown } }>;
    usage?: { prompt_tokens?: unknown; completion_tokens?: unknown };
  };

  const inputTokens =
    typeof completion.usage?.prompt_tokens === "number"
      ? completion.usage.prompt_tokens
      : MAX_CALL_INPUT_TOKENS;
  const outputTokens =
    typeof completion.usage?.completion_tokens === "number"
      ? completion.usage.completion_tokens
      : MAX_CALL_OUTPUT_TOKENS;
  // Record spend as soon as the provider answered, even if validation fails.
  // Local Ollama is free, so there is nothing to record.
  if (backend.kind === "openai") {
    await recordLlmSpendUsd(callCostUsd(model, inputTokens, outputTokens));
  }

  const rawContent = completion.choices?.[0]?.message?.content;
  let text = "";
  if (typeof rawContent === "string") {
    text = rawContent;
  } else if (Array.isArray(rawContent)) {
    text = rawContent
      .map((part) =>
        typeof part === "object" && part !== null && typeof (part as { text?: unknown }).text === "string"
          ? (part as { text: string }).text
          : "",
      )
      .join("");
  }

  const json = parseJsonFromModelText(text);
  const parsed = parseIntakeModelOutput(json);
  if (!parsed.ok) {
    console.error("Intake output rejected:", parsed.error);
    return fail(
      502,
      "invalid_output",
      "The AI answer did not match the workload format, so we stopped. Use the manual form below. Nothing is lost.",
    );
  }

  return NextResponse.json(
    { ok: true, lines: parsed.lines },
    { headers: { "Cache-Control": "no-store" } },
  );
}
