/**
 * Server-side environment helpers. Never import this file into a Client
 * Component: it reads secrets from process.env.
 */

export const DEFAULT_OPENAI_MODEL = "gpt-6.2-sol";
export const DEFAULT_OLLAMA_BASE_URL = "http://127.0.0.1:11434";
export const DEFAULT_OLLAMA_MODEL = "llama3.2:latest";
export const DEFAULT_DAILY_USD_CAP = 5;
export const DEFAULT_SITE_URL = "http://localhost:3000";

function readTrimmed(name: string): string | null {
  const value = process.env[name];
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
}

/** AI_INTAKE_ENABLED=false turns the plain-English intake off. */
export function isAiIntakeEnabled(): boolean {
  return readTrimmed("AI_INTAKE_ENABLED")?.toLowerCase() !== "false";
}

export function getOpenAiApiKey(): string | null {
  return readTrimmed("OPENAI_API_KEY");
}

export function getOpenAiModel(): string {
  return readTrimmed("OPENAI_MODEL") ?? DEFAULT_OPENAI_MODEL;
}

/**
 * Local Ollama intake. Used instead of OpenAI when either OLLAMA_MODEL or
 * OLLAMA_BASE_URL is set. Ollama is free, so it skips the USD spend cap.
 */
export function getOllamaConfig(): { baseUrl: string; model: string } | null {
  const baseUrl = readTrimmed("OLLAMA_BASE_URL");
  const model = readTrimmed("OLLAMA_MODEL");
  if (!baseUrl && !model) return null;
  return {
    baseUrl: (baseUrl ?? DEFAULT_OLLAMA_BASE_URL).replace(/\/+$/, ""),
    model: model ?? DEFAULT_OLLAMA_MODEL,
  };
}

export function getDailyUsdCap(): number {
  const raw = readTrimmed("LLM_DAILY_USD_CAP");
  if (!raw) return DEFAULT_DAILY_USD_CAP;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed <= 0) return DEFAULT_DAILY_USD_CAP;
  return parsed;
}

export function getSiteUrl(): string {
  const raw = readTrimmed("NEXT_PUBLIC_SITE_URL") ?? DEFAULT_SITE_URL;
  const url = raw.replace(/\/+$/, "");
  try {
    const parsed = new URL(url);
    return parsed.origin;
  } catch {
    return DEFAULT_SITE_URL;
  }
}

export function hasSupabaseConfig(): boolean {
  return Boolean(
    readTrimmed("NEXT_PUBLIC_SUPABASE_URL") && readTrimmed("SUPABASE_SERVICE_ROLE_KEY"),
  );
}

export function hasResendConfig(): boolean {
  return Boolean(readTrimmed("RESEND_API_KEY") && readTrimmed("EMAIL_FROM"));
}

/**
 * Local dev only: when Supabase is not configured, share links live in server
 * memory so the public report page can be checked. Production still needs
 * Supabase and returns a clear setup error without it.
 */
export function isDevMemoryFallback(): boolean {
  return process.env.NODE_ENV !== "production" && !hasSupabaseConfig();
}

export function hasReportStorage(): boolean {
  return hasSupabaseConfig() || isDevMemoryFallback();
}
