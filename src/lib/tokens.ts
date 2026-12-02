import {
  createHash,
  randomBytes,
  randomInt,
  timingSafeEqual,
} from "node:crypto";

const TOKEN_BYTES = 32;
const SLUG_LENGTH = 10;
const SLUG_ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";
const HASH_PATTERN = /^[0-9a-f]{64}$/i;

export function generateToken(): string {
  return randomBytes(TOKEN_BYTES).toString("base64url");
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

export function tokensMatch(token: string, hash: string): boolean {
  if (!HASH_PATTERN.test(hash)) return false;

  const expected = Buffer.from(hash, "hex");
  const actual = createHash("sha256").update(token, "utf8").digest();

  return timingSafeEqual(expected, actual);
}

export function generateSlug(): string {
  let slug = "";

  for (let index = 0; index < SLUG_LENGTH; index++) {
    slug += SLUG_ALPHABET[randomInt(0, SLUG_ALPHABET.length)];
  }

  return slug;
}
