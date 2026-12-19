import { beforeEach, describe, expect, it } from "vitest";
import { checkRateLimit, getClientIp, resetRateLimits } from "./rateLimit";

describe("rate limiter", () => {
  beforeEach(() => resetRateLimits());

  it("allows requests up to the limit, blocks the next one, then resets", () => {
    const rule = { limit: 2, windowMs: 60_000 };
    const start = 1_000_000;

    expect(checkRateLimit("ip-a", rule, start).allowed).toBe(true);
    expect(checkRateLimit("ip-a", rule, start + 1).allowed).toBe(true);

    const blocked = checkRateLimit("ip-a", rule, start + 2);
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);

    // Other keys keep their own buckets.
    expect(checkRateLimit("ip-b", rule, start + 2).allowed).toBe(true);

    // A new window opens after windowMs.
    expect(checkRateLimit("ip-a", rule, start + rule.windowMs + 1).allowed).toBe(true);
  });

  it("reads the client IP from proxy headers", () => {
    const forwarded = new Request("http://localhost/api/leads", {
      headers: { "x-forwarded-for": "203.0.113.9, 10.0.0.1" },
    });
    expect(getClientIp(forwarded)).toBe("203.0.113.9");

    const none = new Request("http://localhost/api/leads");
    expect(getClientIp(none)).toBe("unknown");
  });
});
