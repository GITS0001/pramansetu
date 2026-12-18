/**
 * Compact QR proof package decoder (PSP1: base64url + raw deflate + CBOR).
 */

import { decode as cborDecode } from "cbor-x";
import { inflateSync } from "fflate";
import { bytesToHex } from "./crypto";

export const PSP1_PREFIX = "PSP1:";

export class PackagingError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PackagingError";
  }
}

function asFixedHex(val: unknown, expectedBytes: number, name: string): string {
  if (!(val instanceof Uint8Array) || val.length !== expectedBytes) {
    throw new PackagingError(`Expected ${expectedBytes} bytes for ${name}`);
  }
  return bytesToHex(val);
}

export function decodePackage(encoded: string): Record<string, unknown> {
  if (typeof encoded !== "string" || !encoded.startsWith(PSP1_PREFIX)) {
    throw new PackagingError("Encoded package must start with 'PSP1:'");
  }
  const b64Part = encoded.slice(PSP1_PREFIX.length);
  if (!b64Part) {
    throw new PackagingError("Empty PSP1 payload");
  }

  let rawBytes: Uint8Array;
  try {
    const stdB64 = b64Part.replace(/-/g, "+").replace(/_/g, "/");
    const pad = (4 - (stdB64.length % 4)) % 4;
    const padded = stdB64 + "=".repeat(pad);
    let binStr: string;
    if (typeof atob === "function") {
      binStr = atob(padded);
    } else {
      binStr = Buffer.from(padded, "base64").toString("binary");
    }
    const compressed = new Uint8Array(binStr.length);
    for (let i = 0; i < binStr.length; i++) {
      compressed[i] = binStr.charCodeAt(i);
    }
    const cborBytes = inflateSync(compressed);
    const decoded = cborDecode(cborBytes);
    if (!decoded || typeof decoded !== "object" || Array.isArray(decoded)) {
      throw new Error("Decoded CBOR payload must be a map");
    }
    rawBytes = cborBytes; // keep reference check satisfied
    void rawBytes;

    const pkg = decoded as Record<string, unknown>;
    const entry = pkg.entry as Record<string, unknown> | undefined;
    const checkpoint = pkg.checkpoint as Record<string, unknown> | undefined;
    if (!entry || typeof entry !== "object" || !checkpoint || typeof checkpoint !== "object") {
      throw new Error("Missing entry or checkpoint");
    }
    if (!Array.isArray(pkg.proof)) {
      throw new Error("proof must be an array");
    }

    return {
      ...pkg,
      salt: asFixedHex(pkg.salt, 16, "salt"),
      issuer_pub: asFixedHex(pkg.issuer_pub, 32, "issuer_pub"),
      log_pub: asFixedHex(pkg.log_pub, 32, "log_pub"),
      proof: pkg.proof.map((p, i) => asFixedHex(p, 32, `proof[${i}]`)),
      entry: {
        ...entry,
        commitment: asFixedHex(entry.commitment, 32, "entry.commitment"),
        sig: asFixedHex(entry.sig, 64, "entry.sig"),
      },
      checkpoint: {
        ...checkpoint,
        root: asFixedHex(checkpoint.root, 32, "checkpoint.root"),
        sig: asFixedHex(checkpoint.sig, 64, "checkpoint.sig"),
      },
      ...(Array.isArray(pkg.witness_cosignatures)
        ? {
            witness_cosignatures: pkg.witness_cosignatures.map((c, i) => {
              const item = c as Record<string, unknown>;
              return {
                witness: item.witness,
                sig: asFixedHex(item.sig, 64, `witness_cosignatures[${i}].sig`),
              };
            }),
          }
        : {}),
    };
  } catch (err) {
    if (err instanceof PackagingError) throw err;
    throw new PackagingError(`Failed to decode PSP1 payload: ${(err as Error).message}`);
  }
}
