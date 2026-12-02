import {
  createCipheriv,
  createDecipheriv,
  hkdfSync,
  randomBytes,
} from "node:crypto";

export type AssignmentPayload = { receiverId: string };

const ALGORITHM = "aes-256-gcm";
const KEY_LENGTH = 32;
const IV_LENGTH = 12;
const AUTH_TAG_LENGTH = 16;
const HKDF_INFO = "amigo-secreto:assignment:v1";
const BASE64URL_PATTERN = /^[A-Za-z0-9_-]+$/;

export function encryptAssignment(
  roomId: string,
  payload: AssignmentPayload,
  secret: string,
): string {
  const key = deriveKey(roomId, secret);
  const iv = randomBytes(IV_LENGTH);
  const cipher = createCipheriv(ALGORITHM, key, iv, {
    authTagLength: AUTH_TAG_LENGTH,
  });
  const plaintext = Buffer.from(JSON.stringify(payload), "utf8");
  const ciphertext = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return Buffer.concat([iv, authTag, ciphertext]).toString("base64url");
}

export function decryptAssignment(
  roomId: string,
  ciphertext: string,
  secret: string,
): AssignmentPayload {
  if (!BASE64URL_PATTERN.test(ciphertext)) {
    throw new Error("Invalid ciphertext");
  }

  const data = Buffer.from(ciphertext, "base64url");
  if (data.length <= IV_LENGTH + AUTH_TAG_LENGTH) {
    throw new Error("Invalid ciphertext");
  }

  const iv = data.subarray(0, IV_LENGTH);
  const authTag = data.subarray(IV_LENGTH, IV_LENGTH + AUTH_TAG_LENGTH);
  const encrypted = data.subarray(IV_LENGTH + AUTH_TAG_LENGTH);
  const key = deriveKey(roomId, secret);
  const decipher = createDecipheriv(ALGORITHM, key, iv, {
    authTagLength: AUTH_TAG_LENGTH,
  });
  decipher.setAuthTag(authTag);

  const plaintext = Buffer.concat([
    decipher.update(encrypted),
    decipher.final(),
  ]).toString("utf8");

  return parsePayload(plaintext);
}

function deriveKey(roomId: string, secret: string): Buffer {
  return Buffer.from(
    hkdfSync("sha256", secret, roomId, HKDF_INFO, KEY_LENGTH),
  );
}

function parsePayload(plaintext: string): AssignmentPayload {
  const parsed: unknown = JSON.parse(plaintext);

  if (
    typeof parsed !== "object" ||
    parsed === null ||
    typeof (parsed as { receiverId?: unknown }).receiverId !== "string"
  ) {
    throw new Error("Invalid assignment payload");
  }

  return { receiverId: (parsed as { receiverId: string }).receiverId };
}
