import fs from "fs";
import path from "path";
import { describe, expect, it, vi, afterEach } from "vitest";
import {
  CanonicalizationError,
  HONESTY_STATEMENT,
  PackagingError,
  canonicalStr,
  computeMth,
  decodePackage,
  hashLeaf,
  parseLowercaseHex,
  verifyCommitment,
  verifyConsistency,
  verifyEd25519,
  verifyInclusion,
  verifyPackage,
} from "../verify";

const VECTORS_DIR = path.resolve(__dirname, "../../../shared/test_vectors");

function loadVector<T>(filename: string): T {
  return JSON.parse(fs.readFileSync(path.join(VECTORS_DIR, filename), "utf-8")) as T;
}

function flipFirstHexByte(hex: string): string {
  const firstByte = parseInt(hex.slice(0, 2), 16) ^ 0x01;
  return firstByte.toString(16).padStart(2, "0") + hex.slice(2);
}

describe("TypeScript offline verifier against shared/test_vectors", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("passes rfc6962_roots.json for empty and sizes 1..8", () => {
    const data = loadVector<{
      empty_root: string;
      vectors: Array<{ size: number; leaves_utf8: string[]; root: string }>;
    }>("rfc6962_roots.json");

    expect(Buffer.from(computeMth([])).toString("hex")).toBe(data.empty_root);
    for (const vec of data.vectors) {
      const leaves = vec.leaves_utf8.map((s) => hashLeaf(new TextEncoder().encode(s)));
      expect(Buffer.from(computeMth(leaves)).toString("hex")).toBe(vec.root);
    }
  });

  it("passes canonical_json.json valid and rejected cases", () => {
    const data = loadVector<{
      valid: Array<{ input: unknown; expected: string }>;
      rejected: Array<{ description: string; input: unknown }>;
    }>("canonical_json.json");

    for (const v of data.valid) {
      expect(canonicalStr(v.input)).toBe(v.expected);
    }
    for (const r of data.rejected) {
      // JSON.parse in JS cannot distinguish 0.0 from integer 0
      if (r.description === "zero_float") continue;
      expect(() => canonicalStr(r.input)).toThrow(CanonicalizationError);
    }
    expect(() => canonicalStr(Number.NaN)).toThrow(CanonicalizationError);
    expect(() => canonicalStr(Number.POSITIVE_INFINITY)).toThrow(CanonicalizationError);
    expect(() => canonicalStr("\ud800")).toThrow(CanonicalizationError);
  });

  it("passes commitments.json", () => {
    const vectors = loadVector<
      Array<{ record: Record<string, unknown>; salt: string; canonical_record: string; commitment: string }>
    >("commitments.json");

    for (const v of vectors) {
      expect(canonicalStr(v.record)).toBe(v.canonical_record);
      const salt = parseLowercaseHex(v.salt, 16);
      expect(verifyCommitment(v.record, salt, v.commitment)).toBe(true);
    }
  });

  it("passes proof_package.json and never calls fetch", () => {
    const fetchSpy = vi.fn(() => {
      throw new Error("Network call forbidden in offline verifier!");
    });
    vi.stubGlobal("fetch", fetchSpy);

    const pkg = loadVector<Record<string, unknown>>("proof_package.json");
    const entry = pkg.entry as Record<string, unknown>;

    const untrusted = verifyPackage(pkg);
    expect(untrusted.valid).toBe(true);
    expect(untrusted.keys_verified).toBe(false);
    expect(untrusted.checks.keys_trusted).toBeNull();
    expect(untrusted.honesty_statement).toContain(HONESTY_STATEMENT);

    const trusted = verifyPackage(pkg, {
      trustedLogPub: pkg.log_pub as string,
      trustedIssuerPubs: { [entry.key_id as string]: pkg.issuer_pub as string },
    });
    expect(trusted.valid).toBe(true);
    expect(trusted.keys_verified).toBe(true);
    expect(trusted.checks.keys_trusted).toBe(true);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("decodes package_encoding.json identically to proof_package.json", () => {
    const vec = loadVector<{ package: Record<string, unknown>; encoded: string }>("package_encoding.json");
    const decoded = decodePackage(vec.encoded);
    expect(decoded).toEqual(vec.package);
    const res = verifyPackage(decoded);
    expect(res.valid).toBe(true);
  });

  it("rejects tampered PSP1 strings", () => {
    const vec = loadVector<{ encoded: string }>("package_encoding.json");
    expect(() => decodePackage("PSP2:abc")).toThrow(PackagingError);
    expect(() => decodePackage("PSP1:")).toThrow(PackagingError);
    const corrupted = vec.encoded.slice(0, -4) + "AAAA";
    expect(() => decodePackage(corrupted)).toThrow(PackagingError);
  });

  it("fails on every tampered field and wrong key/index/size", () => {
    const pkg = loadVector<Record<string, unknown>>("proof_package.json");
    const entry = pkg.entry as Record<string, unknown>;
    const cp = pkg.checkpoint as Record<string, unknown>;

    // Tampered record
    expect(
      verifyPackage({ ...pkg, record: { ...(pkg.record as object), year: 2025 } }).checks.commitment,
    ).toBe(false);

    // Flipped bit in salt
    expect(verifyPackage({ ...pkg, salt: flipFirstHexByte(pkg.salt as string) }).checks.commitment).toBe(
      false,
    );

    // Flipped bit in proof node
    const badProof = [...(pkg.proof as string[])];
    badProof[0] = flipFirstHexByte(badProof[0]);
    expect(verifyPackage({ ...pkg, proof: badProof }).checks.inclusion_proof).toBe(false);

    // Flipped bit in root
    expect(
      verifyPackage({ ...pkg, checkpoint: { ...cp, root: flipFirstHexByte(cp.root as string) } }).checks
        .inclusion_proof,
    ).toBe(false);

    // Flipped bit in issuer signature
    expect(
      verifyPackage({ ...pkg, entry: { ...entry, sig: flipFirstHexByte(entry.sig as string) } }).checks
        .issuer_sig,
    ).toBe(false);

    // Flipped bit in checkpoint signature
    expect(
      verifyPackage({ ...pkg, checkpoint: { ...cp, sig: flipFirstHexByte(cp.sig as string) } }).checks
        .checkpoint_sig,
    ).toBe(false);

    // Wrong trusted log key
    expect(
      verifyPackage(pkg, { trustedLogPub: flipFirstHexByte(pkg.log_pub as string) }).checks.keys_trusted,
    ).toBe(false);

    // Wrong index / out-of-bounds
    expect(verifyPackage({ ...pkg, index: 99 }).checks.index_bounds).toBe(false);

    // Merkle boundary rejections
    expect(verifyInclusion(new Uint8Array(32), 0, 0, [], new Uint8Array(32), true)).toBe(false);
    expect(verifyConsistency(0, 1, new Uint8Array(32), new Uint8Array(32), [])).toBe(false);
  });

  it("enforces RFC 8032 strict Ed25519 (rejects non-canonical S >= L)", () => {
    const pkg = loadVector<Record<string, unknown>>("proof_package.json");
    const pub = parseLowercaseHex(pkg.log_pub as string, 32);
    // Construct a signature whose S (last 32 bytes, little-endian) has all bits 1 (>> L)
    const nonCanonicalSig = new Uint8Array(64).fill(0xff);
    expect(verifyEd25519(pub, new TextEncoder().encode("msg"), nonCanonicalSig)).toBe(false);
  });

  it("matches Python verify_package per-check verdicts on parity_cases.json", () => {
    const cases = loadVector<
      Array<{
        name: string;
        package: Record<string, unknown>;
        trusted_log_pub: string;
        trusted_issuer_pubs: Record<string, string> | null;
        trusted_issuer_keys: Record<
          string,
          {
            public_key_hex: string;
            enrolled_index: number;
            revoked_index: number | null;
            compromised_from_index: number | null;
          }
        > | null;
        bundle_checkpoint_size: number | null;
        trusted_witness_pubs: Record<string, string> | null;
        witness_threshold: number | null;
        python_result: {
          valid: boolean;
          keys_verified: boolean;
          checks: Record<string, boolean | null>;
          key_status: string;
          key_history_outdated: boolean;
          key_status_notes: string[];
        };
      }>
    >("parity_cases.json");

    expect(cases.length).toBe(19);
    for (const c of cases) {
      const tsRes = verifyPackage(c.package, {
        trustedLogPub: c.trusted_log_pub,
        ...(c.trusted_issuer_pubs ? { trustedIssuerPubs: c.trusted_issuer_pubs } : {}),
        ...(c.trusted_issuer_keys !== null ? { trustedIssuerKeys: c.trusted_issuer_keys } : {}),
        ...(c.bundle_checkpoint_size !== null ? { bundleCheckpointSize: c.bundle_checkpoint_size } : {}),
        ...(c.trusted_witness_pubs ? { trustedWitnessPubs: c.trusted_witness_pubs } : {}),
        ...(c.witness_threshold !== null ? { witnessThreshold: c.witness_threshold } : {}),
      });
      expect(tsRes.valid, `case ${c.name} valid`).toBe(c.python_result.valid);
      expect(tsRes.keys_verified, `case ${c.name} keys_verified`).toBe(c.python_result.keys_verified);
      expect(tsRes.checks, `case ${c.name} checks`).toEqual(c.python_result.checks);
      expect(tsRes.key_status, `case ${c.name} key_status`).toBe(c.python_result.key_status);
      expect(tsRes.key_history_outdated, `case ${c.name} key_history_outdated`).toBe(
        c.python_result.key_history_outdated,
      );
      expect(tsRes.key_status_notes, `case ${c.name} key_status_notes`).toEqual(
        c.python_result.key_status_notes,
      );
    }
  });
});
