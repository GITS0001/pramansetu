/**
 * Signed tree head (checkpoint) verification.
 */

import { canonicalDumps } from "./canonical";
import { isLowercaseHex, parseLowercaseHex, verifyEd25519 } from "./crypto";

const UTC_TS_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;

export function checkpointSigningPayload(checkpoint: Record<string, unknown>): Uint8Array {
  return canonicalDumps({
    log: checkpoint.log,
    size: checkpoint.size,
    root: checkpoint.root,
    time: checkpoint.time,
  });
}

export function verifyCheckpoint(checkpoint: Record<string, unknown>, logPub: Uint8Array): boolean {
  for (const f of ["log", "size", "root", "time", "sig"]) {
    if (!(f in checkpoint)) return false;
  }
  if (typeof checkpoint.log !== "string" || checkpoint.log.length === 0) return false;
  if (typeof checkpoint.size !== "number" || !Number.isInteger(checkpoint.size) || checkpoint.size < 0) return false;
  if (!isLowercaseHex(checkpoint.root, 32)) return false;
  if (typeof checkpoint.time !== "string" || !UTC_TS_RE.test(checkpoint.time)) return false;
  try {
    const sigBytes = parseLowercaseHex(checkpoint.sig, 64, "sig");
    return verifyEd25519(logPub, checkpointSigningPayload(checkpoint), sigBytes);
  } catch {
    return false;
  }
}

export function cosignatureSigningPayload(
  witnessId: string,
  checkpoint: Record<string, unknown>,
): Uint8Array {
  return canonicalDumps({
    witness: witnessId,
    log: checkpoint.log,
    size: checkpoint.size,
    root: checkpoint.root,
    time: checkpoint.time,
  });
}

export function verifyCosignature(
  cosig: Record<string, unknown>,
  checkpoint: Record<string, unknown>,
  witnessPub: Uint8Array,
): boolean {
  if (typeof cosig.witness !== "string" || cosig.witness.length === 0) return false;
  for (const f of ["log", "size", "root", "time"]) {
    if (!(f in checkpoint)) return false;
  }
  try {
    const sigBytes = parseLowercaseHex(cosig.sig, 64, "cosig.sig");
    return verifyEd25519(witnessPub, cosignatureSigningPayload(cosig.witness, checkpoint), sigBytes);
  } catch {
    return false;
  }
}
