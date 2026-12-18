/**
 * Offline proof package verification matching core/verify.py (no network calls).
 */

import { verifyCheckpoint, verifyCosignature } from "./checkpoint";
import { constantTimeEqual, parseLowercaseHex, verifyCommitment } from "./crypto";
import { hashLogEntry, validateEntryStructure, verifyEntrySignature } from "./entries";
import {
  STATUS_NOT_YET_ENROLLED,
  STATUS_REVOKED_BEFORE_ENTRY,
  STATUS_SUSPECT_WINDOW,
  STATUS_UNKNOWN,
  keyStatus as computeKeyStatus,
  type IssuerKeyInfo,
  type KeyStatus,
} from "./keys";
import { verifyInclusion } from "./merkle";

export const HONESTY_STATEMENT =
  "Proves this record was included in the log at its checkpoint and unchanged since. " +
  "Does not prove the content is true. Offline checks cannot show newer corrections or " +
  "revocations, or a later fork.";

export const UNVERIFIED_KEYS_NOTICE =
  "WARNING: No trusted keys were supplied; issuer_pub and log_pub came from the " +
  "proof package itself and are unverified.";

export interface VerifyChecks {
  commitment: boolean;
  entry_structure: boolean;
  issuer_sig: boolean;
  checkpoint_sig: boolean;
  index_bounds: boolean;
  inclusion_proof: boolean;
  keys_trusted: boolean | null;
  witness_quorum: boolean | null;
}

export interface VerifyResult {
  valid: boolean;
  checks: VerifyChecks;
  keys_verified: boolean;
  honesty_statement: string;
  errors: string[];
  key_status: KeyStatus;
  key_history_outdated: boolean;
  key_status_notes: string[];
  key_trust_note?: string;
  witness_quorum_detail?: { valid: number; threshold: number };
}

export interface VerifyOptions {
  trustedLogPub?: string;
  trustedIssuerPubs?: Record<string, string>;
  trustedIssuerKeys?: Record<string, IssuerKeyInfo>;
  bundleCheckpointSize?: number;
  trustedWitnessPubs?: Record<string, string>;
  witnessThreshold?: number;
}

export function verifyPackage(packageObj: Record<string, unknown>, options: VerifyOptions = {}): VerifyResult {
  const errors: string[] = [];
  const checks: VerifyChecks = {
    commitment: false,
    entry_structure: false,
    issuer_sig: false,
    checkpoint_sig: false,
    index_bounds: false,
    inclusion_proof: false,
    keys_trusted: null,
    witness_quorum: null,
  };

  const requiredTop = ["record", "salt", "entry", "index", "proof", "checkpoint", "issuer_pub", "log_pub"];
  const missing = requiredTop.filter((k) => !(k in packageObj));
  if (missing.length > 0) {
    errors.push(`Missing package fields: ${missing.join(", ")}`);
    return {
      valid: false,
      checks,
      keys_verified: false,
      honesty_statement: HONESTY_STATEMENT,
      errors,
      key_status: STATUS_UNKNOWN,
      key_history_outdated: false,
      key_status_notes: [],
    };
  }

  const record = packageObj.record;
  const entry = packageObj.entry;
  const index = packageObj.index;
  const proofHex = packageObj.proof;
  const checkpoint = packageObj.checkpoint;

  let saltBytes: Uint8Array | null = null;
  let issuerPubBytes: Uint8Array | null = null;
  let logPubBytes: Uint8Array | null = null;
  let proofBytes: Uint8Array[] | null = null;

  try {
    saltBytes = parseLowercaseHex(packageObj.salt, 16, "salt");
  } catch (e) {
    errors.push((e as Error).message);
  }
  try {
    issuerPubBytes = parseLowercaseHex(packageObj.issuer_pub, 32, "issuer_pub");
  } catch (e) {
    errors.push((e as Error).message);
  }
  try {
    logPubBytes = parseLowercaseHex(packageObj.log_pub, 32, "log_pub");
  } catch (e) {
    errors.push((e as Error).message);
  }

  if (Array.isArray(proofHex)) {
    try {
      proofBytes = proofHex.map((p, i) => parseLowercaseHex(p, 32, `proof[${i}]`));
    } catch (e) {
      errors.push((e as Error).message);
    }
  } else {
    errors.push("proof must be a list of 64-char lowercase hex strings");
  }

  // 1. Entry structure
  if (entry && typeof entry === "object" && !Array.isArray(entry)) {
    try {
      validateEntryStructure(entry as Record<string, unknown>, true);
      checks.entry_structure = true;
    } catch (e) {
      errors.push(`entry_structure: ${(e as Error).message}`);
    }
  } else {
    errors.push("entry must be an object");
  }

  // 2. Commitment
  if (
    saltBytes !== null &&
    record &&
    typeof record === "object" &&
    !Array.isArray(record) &&
    entry &&
    typeof entry === "object"
  ) {
    try {
      const ok = verifyCommitment(
        record as Record<string, unknown>,
        saltBytes,
        (entry as Record<string, unknown>).commitment,
      );
      checks.commitment = ok;
      if (!ok) errors.push("commitment mismatch");
    } catch (e) {
      errors.push(`commitment error: ${(e as Error).message}`);
    }
  }

  // 3. Issuer signature
  if (issuerPubBytes !== null && entry && typeof entry === "object" && !Array.isArray(entry)) {
    const ok = verifyEntrySignature(entry as Record<string, unknown>, issuerPubBytes);
    checks.issuer_sig = ok;
    if (!ok) errors.push("issuer_sig verification failed");
  }

  // 4. Checkpoint signature
  if (logPubBytes !== null && checkpoint && typeof checkpoint === "object" && !Array.isArray(checkpoint)) {
    const ok = verifyCheckpoint(checkpoint as Record<string, unknown>, logPubBytes);
    checks.checkpoint_sig = ok;
    if (!ok) errors.push("checkpoint_sig verification failed");
  }

  // 5. Index bounds
  const cpObj = checkpoint && typeof checkpoint === "object" ? (checkpoint as Record<string, unknown>) : null;
  if (
    typeof index === "number" &&
    Number.isInteger(index) &&
    cpObj !== null &&
    typeof cpObj.size === "number" &&
    Number.isInteger(cpObj.size) &&
    index >= 0 &&
    index < cpObj.size
  ) {
    checks.index_bounds = true;
  } else {
    errors.push("index_bounds check failed (must satisfy 0 <= index < checkpoint.size)");
  }

  // 6. Inclusion proof
  if (checks.entry_structure && checks.index_bounds && proofBytes !== null && cpObj !== null) {
    try {
      const rootBytes = parseLowercaseHex(cpObj.root, 32, "root");
      const leafHash = hashLogEntry(entry as Record<string, unknown>);
      const ok = verifyInclusion(leafHash, index as number, cpObj.size as number, proofBytes, rootBytes, true);
      checks.inclusion_proof = ok;
      if (!ok) errors.push("inclusion_proof verification failed");
    } catch (e) {
      errors.push(`inclusion_proof error: ${(e as Error).message}`);
    }
  }

  // 7. Trusted keys
  let honesty = HONESTY_STATEMENT;
  let keysVerified = false;
  let issuerTable: Record<string, string> | undefined;
  if (options.trustedIssuerKeys !== undefined) {
    issuerTable = {};
    for (const [kid, rec] of Object.entries(options.trustedIssuerKeys)) {
      issuerTable[kid] = rec.public_key_hex;
    }
  } else if (options.trustedIssuerPubs !== undefined) {
    issuerTable = options.trustedIssuerPubs;
  }

  if (options.trustedLogPub !== undefined || issuerTable !== undefined) {
    let trustOk = true;
    if (options.trustedLogPub !== undefined) {
      if (logPubBytes === null) {
        trustOk = false;
      } else {
        const expectedLog = parseLowercaseHex(options.trustedLogPub, 32, "trustedLogPub");
        if (!constantTimeEqual(logPubBytes, expectedLog)) {
          trustOk = false;
          errors.push("log_pub does not match trustedLogPub");
        }
      }
    }
    if (issuerTable !== undefined) {
      const keyId = entry && typeof entry === "object" ? (entry as Record<string, unknown>).key_id : undefined;
      if (issuerPubBytes === null || typeof keyId !== "string" || !(keyId in issuerTable)) {
        trustOk = false;
        errors.push(`entry.key_id ${String(keyId)} not in trustedIssuerPubs`);
      } else {
        let matched = false;
        try {
          const expectedIssuer = parseLowercaseHex(issuerTable[keyId], 32, `trustedIssuerPubs[${keyId}]`);
          matched = constantTimeEqual(issuerPubBytes, expectedIssuer);
        } catch {
          matched = false;
        }
        if (!matched) {
          trustOk = false;
          errors.push(`issuer_pub does not match trustedIssuerPubs[${keyId}]`);
        }
      }
    }
    checks.keys_trusted = trustOk;
    keysVerified = trustOk;
  } else {
    honesty = `${HONESTY_STATEMENT} ${UNVERIFIED_KEYS_NOTICE}`;
  }

  // 7b. Key status by LOG ORDER (requires indexed trustedIssuerKeys)
  let keyStatusVal: KeyStatus = STATUS_UNKNOWN;
  let keyHistoryOutdated = false;
  const keyStatusNotes: string[] = [];
  if (options.trustedIssuerKeys !== undefined) {
    const keyId = entry && typeof entry === "object" ? (entry as Record<string, unknown>).key_id : undefined;
    if (typeof index === "number" && Number.isInteger(index) && typeof keyId === "string") {
      keyStatusVal = computeKeyStatus(options.trustedIssuerKeys, keyId, index);
    }
    const cpSize = cpObj !== null && typeof cpObj.size === "number" && Number.isInteger(cpObj.size) ? cpObj.size : null;
    if (
      options.bundleCheckpointSize === undefined ||
      (cpSize !== null && cpSize > options.bundleCheckpointSize)
    ) {
      keyHistoryOutdated = true;
      keyStatusNotes.push("key history may be outdated");
    }
    if (keyStatusVal === STATUS_REVOKED_BEFORE_ENTRY || keyStatusVal === STATUS_NOT_YET_ENROLLED) {
      checks.keys_trusted = false;
      keysVerified = false;
      errors.push(`key status: ${keyStatusVal}`);
    } else if (keyStatusVal === STATUS_SUSPECT_WINDOW) {
      keyStatusNotes.push(
        "signed inside the key's suspect window: cryptographically valid but requires review",
      );
    }
  }

  // 8. Optional witness quorum check
  let quorumDetail: { valid: number; threshold: number } | undefined;
  if (options.trustedWitnessPubs !== undefined) {
    const threshold =
      options.witnessThreshold !== undefined
        ? options.witnessThreshold
        : Object.keys(options.trustedWitnessPubs).length;
    const cosigs = packageObj.witness_cosignatures;
    const validWitnesses = new Set<string>();
    if (Array.isArray(cosigs) && cpObj !== null) {
      for (const item of cosigs) {
        if (!item || typeof item !== "object" || Array.isArray(item)) continue;
        const cosig = item as Record<string, unknown>;
        const wid = cosig.witness;
        if (
          typeof wid !== "string" ||
          !(wid in options.trustedWitnessPubs) ||
          validWitnesses.has(wid)
        ) {
          continue;
        }
        const wPubBytes = parseLowercaseHex(
          options.trustedWitnessPubs[wid],
          32,
          `trustedWitnessPubs[${wid}]`,
        );
        if (verifyCosignature(cosig, cpObj, wPubBytes)) {
          validWitnesses.add(wid);
        }
      }
    }
    const quorumOk = validWitnesses.size >= threshold;
    checks.witness_quorum = quorumOk;
    quorumDetail = { valid: validWitnesses.size, threshold };
    if (!quorumOk) {
      errors.push(`witness_quorum failed (${validWitnesses.size} < ${threshold})`);
    }
  }

  const coreValid =
    checks.commitment &&
    checks.entry_structure &&
    checks.issuer_sig &&
    checks.checkpoint_sig &&
    checks.index_bounds &&
    checks.inclusion_proof;

  const result: VerifyResult = {
    valid: coreValid && checks.keys_trusted !== false && checks.witness_quorum !== false,
    checks,
    keys_verified: keysVerified,
    honesty_statement: honesty,
    errors,
    key_status: keyStatusVal,
    key_history_outdated: keyHistoryOutdated,
    key_status_notes: keyStatusNotes,
  };
  if (quorumDetail !== undefined) {
    result.witness_quorum_detail = quorumDetail;
  }
  if (checks.keys_trusted === null) {
    result.key_trust_note = UNVERIFIED_KEYS_NOTICE;
  }
  return result;
}
