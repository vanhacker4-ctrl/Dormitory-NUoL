import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

const KEY_LENGTH = 64;

/**
 * Hashes a student leader password using scrypt with a unique random 16-byte salt.
 */
export function hashLeaderPassword(plainPassword: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(plainPassword, salt, KEY_LENGTH).toString("hex");
  return `${salt}:${derived}`;
}

/**
 * Verifies a plaintext password against a stored `<salt>:<scryptHex>` hash in constant time.
 */
export function verifyLeaderPassword(
  plainPassword: string,
  storedHash: string
): boolean {
  if (!plainPassword || !storedHash) return false;
  const colonIdx = storedHash.indexOf(":");
  if (colonIdx <= 0) return false;

  const salt = storedHash.slice(0, colonIdx);
  const expectedHex = storedHash.slice(colonIdx + 1);
  if (!salt || !expectedHex) return false;

  try {
    const derived = scryptSync(plainPassword, salt, KEY_LENGTH);
    const expected = Buffer.from(expectedHex, "hex");
    if (derived.byteLength !== expected.byteLength) return false;
    return timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}
