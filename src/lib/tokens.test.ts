import { describe, expect, it } from "vitest";
import {
  generateSlug,
  generateToken,
  hashToken,
  tokensMatch,
} from "./tokens";

describe("tokens", () => {
  it("generates a 32-byte base64url token", () => {
    expect(generateToken()).toMatch(/^[A-Za-z0-9_-]{43}$/);
  });

  it("does not repeat tokens", () => {
    const tokens = new Set(
      Array.from({ length: 1000 }, () => generateToken()),
    );

    expect(tokens.size).toBe(1000);
  });

  it("hashes a token to a stable sha256 hex digest", () => {
    const token = generateToken();
    const hash = hashToken(token);

    expect(hash).toMatch(/^[0-9a-f]{64}$/);
    expect(hashToken(token)).toBe(hash);
    expect(hashToken(generateToken())).not.toBe(hash);
  });

  it("matches a token against its hash", () => {
    const token = generateToken();
    const hash = hashToken(token);

    expect(tokensMatch(token, hash)).toBe(true);
    expect(tokensMatch(token, hash.toUpperCase())).toBe(true);
    expect(tokensMatch(generateToken(), hash)).toBe(false);
  });

  it("rejects malformed hashes", () => {
    const token = generateToken();
    const hash = hashToken(token);

    expect(tokensMatch(token, "")).toBe(false);
    expect(tokensMatch(token, "not-a-hash")).toBe(false);
    expect(tokensMatch(token, hash.slice(0, -1))).toBe(false);
  });
});

describe("slugs", () => {
  it("generates 10 lowercase unambiguous characters", () => {
    const slug = generateSlug();

    expect(slug).toMatch(/^[a-hj-km-np-z2-9]{10}$/);
    expect(slug).not.toMatch(/[0o1li]/);
  });

  it("does not repeat slugs", () => {
    const slugs = new Set(Array.from({ length: 2000 }, () => generateSlug()));

    expect(slugs.size).toBe(2000);
  });
});
