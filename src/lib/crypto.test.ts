import { describe, expect, it } from "vitest";
import { decryptAssignment, encryptAssignment } from "./crypto";

const ROOM_ID = "room-7f3a9c";
const SECRET = "a-long-room-secret";
const PAYLOAD = { receiverId: "receiver-9f4c2b1a" };

function flipByte(encoded: string, index: number): string {
  const bytes = Buffer.from(encoded, "base64url");
  bytes[index] ^= 0xff;
  return bytes.toString("base64url");
}

describe("assignment encryption", () => {
  it("roundtrips the payload", () => {
    const ciphertext = encryptAssignment(ROOM_ID, PAYLOAD, SECRET);

    expect(decryptAssignment(ROOM_ID, ciphertext, SECRET)).toEqual(PAYLOAD);
  });

  it("produces distinct ciphertext for the same payload", () => {
    const first = encryptAssignment(ROOM_ID, PAYLOAD, SECRET);
    const second = encryptAssignment(ROOM_ID, PAYLOAD, SECRET);

    expect(first).not.toBe(second);
  });

  it("rejects tampered ciphertext", () => {
    const ciphertext = encryptAssignment(ROOM_ID, PAYLOAD, SECRET);
    const bytes = Buffer.from(ciphertext, "base64url");
    const offsets = [0, 12, bytes.length - 1];

    for (const offset of offsets) {
      expect(() =>
        decryptAssignment(ROOM_ID, flipByte(ciphertext, offset), SECRET),
      ).toThrow();
    }
  });

  it("rejects a different room id", () => {
    const ciphertext = encryptAssignment(ROOM_ID, PAYLOAD, SECRET);

    expect(() =>
      decryptAssignment("room-other", ciphertext, SECRET),
    ).toThrow();
  });

  it("rejects a different secret", () => {
    const ciphertext = encryptAssignment(ROOM_ID, PAYLOAD, SECRET);

    expect(() =>
      decryptAssignment(ROOM_ID, ciphertext, "another-secret"),
    ).toThrow();
  });

  it("never includes the receiver id in the output", () => {
    const ciphertext = encryptAssignment(ROOM_ID, PAYLOAD, SECRET);
    const decoded = Buffer.from(ciphertext, "base64url").toString("utf8");

    expect(ciphertext).not.toContain(PAYLOAD.receiverId);
    expect(decoded).not.toContain(PAYLOAD.receiverId);
  });

  it("encodes a base64url string with room for the iv, tag and ciphertext", () => {
    const ciphertext = encryptAssignment(ROOM_ID, PAYLOAD, SECRET);

    expect(ciphertext).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(Buffer.from(ciphertext, "base64url").length).toBeGreaterThanOrEqual(
      29,
    );
  });
});
