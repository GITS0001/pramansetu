/**
 * Cryptographic primitives using @noble/hashes and @noble/ed25519 (no network calls).
 * Ed25519 verification uses RFC 8032 strict mode (zip215: false) to match Python's cryptography/OpenSSL.
 */

import * as ed25519 from "@noble/ed25519";
import { sha256 as nobleSha256 } from "@noble/hashes/sha256";
import { sha512 as nobleSha512 } from "@noble/hashes/sha512";

// Configure synchronous SHA-512 for @noble/ed25519 v2
if (!ed25519.etc.sha512Sync) {
  ed25519.etc.sha512Sync = (...messages: Uint8Array[]) =>
    nobleSha512(ed25519.etc.concatBytes(...messages));
}

export const SALT_BYTES = 16;
const LOWERCASE_HEX_RE = /^[0-9a-f]+$/;

export function isLowercaseHex(value: unknown, expectedBytes?: number): value is string {
  if (typeof value !== "string" || value.length === 0 || value.length % 2 !== 0) {
    return false;
  }
  if (!LOWERCASE_HEX_RE.test(value)) {
    return false;
  }
  if (expectedBytes !== undefined && value.length !== expectedBytes * 2) {
    return false;
  }
  return true;
}

export function parseLowercaseHex(value: unknown, expectedBytes?: number, name = "hex"): Uint8Array {
  if (!isLowercaseHex(value, expectedBytes)) {
    throw new Error(`Invalid lowercase hex for ${name}`);
  }
  const out = new Uint8Array(value.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(value.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

export function bytesToHex(bytes: Uint8Array): string {
  let hex = "";
  for (let i = 0; i < bytes.length; i++) {
    hex += bytes[i].toString(16).padStart(2, "0");
  }
  return hex;
}

export function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

export function sha256(data: Uint8Array): Uint8Array {
  return nobleSha256(data);
}

export function sha256Hex(data: Uint8Array): string {
  return bytesToHex(sha256(data));
}

export function concatBytes(...arrays: Uint8Array[]): Uint8Array {
  let total = 0;
  for (const a of arrays) total += a.length;
  const out = new Uint8Array(total);
  let offset = 0;
  for (const a of arrays) {
    out.set(a, offset);
    offset += a.length;
  }
  return out;
}

import { canonicalDumps } from "./canonical";

export function computeCommitment(record: Record<string, unknown>, salt: Uint8Array): string {
  if (!(salt instanceof Uint8Array) || salt.length !== SALT_BYTES) {
    throw new Error(`Salt must be exactly ${SALT_BYTES} bytes`);
  }
  return sha256Hex(concatBytes(salt, canonicalDumps(record)));
}

export function verifyCommitment(
  record: Record<string, unknown>,
  salt: Uint8Array,
  expectedCommitment: unknown,
): boolean {
  if (!(salt instanceof Uint8Array) || salt.length !== SALT_BYTES) {
    throw new Error(`Salt must be exactly ${SALT_BYTES} bytes`);
  }
  if (!isLowercaseHex(expectedCommitment, 32)) {
    return false;
  }
  const actual = parseLowercaseHex(computeCommitment(record, salt), 32);
  const expected = parseLowercaseHex(expectedCommitment, 32);
  return constantTimeEqual(actual, expected);
}

/**
 * Verify Ed25519 signature strictly per RFC 8032 (zip215: false).
 */
export function verifyEd25519(
  publicKey: Uint8Array,
  message: Uint8Array,
  signature: Uint8Array,
): boolean {
  if (publicKey.length !== 32 || signature.length !== 64) {
    return false;
  }
  try {
    return ed25519.verify(signature, message, publicKey, { zip215: false });
  } catch {
    return false;
  }
}
