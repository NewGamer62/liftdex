import crypto from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  decryptToken,
  encryptToken,
  signSessionValue,
  verifyHevyWebhookSignature,
  verifySessionValue,
} from "./crypto";

describe("Security & Crypto utilities", () => {
  const hexKey = "a".repeat(64);
  const secret = "super-secret-session-signing-key-32chars";

  it("encrypts and decrypts OAuth tokens with AES-256-GCM", () => {
    const plain = "hevy_access_token_xyz_12345";
    const cipher = encryptToken(plain, hexKey);
    expect(cipher).not.toContain(plain);
    expect(decryptToken(cipher, hexKey)).toBe(plain);
  });

  it("verifies valid and invalid Hevy HMAC-SHA256 webhook signatures", () => {
    const body = JSON.stringify({ type: "workout.created", workoutId: "w_1", userId: "u_1" });
    const sig = "sha256=" + crypto.createHmac("sha256", secret).update(body, "utf8").digest("hex");

    expect(verifyHevyWebhookSignature(body, sig, secret)).toBe(true);
    expect(verifyHevyWebhookSignature(body, "sha256=deadbeef", secret)).toBe(false);
    expect(verifyHevyWebhookSignature(body, null, secret)).toBe(false);
  });

  it("signs and verifies session cookies safely", () => {
    const signed = signSessionValue("user_cuid_123", secret);
    expect(verifySessionValue(signed, secret)).toBe("user_cuid_123");
    expect(verifySessionValue(signed + "tampered", secret)).toBeNull();
  });
});
