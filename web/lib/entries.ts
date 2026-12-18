/**
 * Log entry validation, signing payload, and leaf hashing.
 */

import { canonicalDumps } from "./canonical";
import { isLowercaseHex, parseLowercaseHex, verifyEd25519 } from "./crypto";
import { hashLeaf } from "./merkle";

export const VALID_KINDS = ["issue", "correct", "revoke", "key_enroll", "key_revoke"] as const;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const UTC_TS_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;

export class EntryValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "EntryValidationError";
  }
}

export function entrySigningPayload(entry: Record<string, unknown>): Uint8Array {
  const payload: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(entry)) {
    if (k !== "sig" && k !== "log_time") {
      payload[k] = v;
    }
  }
  return canonicalDumps(payload);
}

export function validateEntryStructure(entry: Record<string, unknown>, requireLogTime = false): void {
  const required = ["commitment", "dept", "key_id", "ref", "version", "claimed_date", "kind", "prev_version", "sig"];
  for (const f of required) {
    if (!(f in entry)) {
      throw new EntryValidationError(`Missing required field: ${f}`);
    }
  }
  if (!isLowercaseHex(entry.commitment, 32)) {
    throw new EntryValidationError("commitment must be 64-char lowercase hex");
  }
  for (const sf of ["dept", "key_id", "ref"] as const) {
    if (typeof entry[sf] !== "string" || (entry[sf] as string).length === 0) {
      throw new EntryValidationError(`${sf} must be a non-empty string`);
    }
  }
  if (typeof entry.version !== "number" || !Number.isInteger(entry.version) || entry.version < 1) {
    throw new EntryValidationError("version must be an integer >= 1");
  }
  if (typeof entry.claimed_date !== "string" || !ISO_DATE_RE.test(entry.claimed_date)) {
    throw new EntryValidationError("claimed_date must be YYYY-MM-DD");
  }
  if (typeof entry.kind !== "string" || !(VALID_KINDS as readonly string[]).includes(entry.kind)) {
    throw new EntryValidationError(`Invalid kind: ${String(entry.kind)}`);
  }
  if (
    entry.prev_version !== null &&
    (typeof entry.prev_version !== "number" || !Number.isInteger(entry.prev_version) || entry.prev_version < 1)
  ) {
    throw new EntryValidationError("prev_version must be null or an integer >= 1");
  }
  if (!isLowercaseHex(entry.sig, 64)) {
    throw new EntryValidationError("sig must be 128-char lowercase hex");
  }
  if ("compromised_from_index" in entry && entry.compromised_from_index !== undefined) {
    if (entry.kind !== "key_revoke") {
      throw new EntryValidationError("compromised_from_index is only allowed on kind 'key_revoke'");
    }
    const cfi = entry.compromised_from_index;
    if (typeof cfi !== "number" || !Number.isInteger(cfi) || cfi < 0) {
      throw new EntryValidationError("compromised_from_index must be an integer >= 0");
    }
  }
  if ("log_time" in entry && entry.log_time !== undefined) {
    if (typeof entry.log_time !== "string" || !UTC_TS_RE.test(entry.log_time)) {
      throw new EntryValidationError("log_time must be YYYY-MM-DDTHH:MM:SSZ");
    }
  } else if (requireLogTime) {
    throw new EntryValidationError("Missing required field: log_time");
  }
}

export function verifyEntrySignature(entry: Record<string, unknown>, issuerPub: Uint8Array): boolean {
  try {
    const sigBytes = parseLowercaseHex(entry.sig, 64, "sig");
    return verifyEd25519(issuerPub, entrySigningPayload(entry), sigBytes);
  } catch {
    return false;
  }
}

export function hashLogEntry(entry: Record<string, unknown>): Uint8Array {
  return hashLeaf(canonicalDumps(entry));
}
