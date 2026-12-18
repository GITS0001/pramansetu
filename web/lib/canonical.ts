/**
 * Deterministic JSON canonicalization (RFC 8785 / JCS subset) matching core/canonical.py.
 * Rejects: floats (non-integers), non-ASCII dict keys, integers outside +/-(2^53-1),
 * lone UTF-16 surrogates, and non-JSON types.
 */

export const MAX_SAFE_INT = Number.MAX_SAFE_INTEGER; // 2^53 - 1
export const MIN_SAFE_INT = -Number.MAX_SAFE_INTEGER;

export class CanonicalizationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CanonicalizationError";
  }
}

function validateString(value: string, requireAscii: boolean): void {
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i);
    if (requireAscii && code > 0x7f) {
      throw new CanonicalizationError(`Non-ASCII dict key rejected: ${JSON.stringify(value)}`);
    }
    if (code >= 0xd800 && code <= 0xdbff) {
      const next = i + 1 < value.length ? value.charCodeAt(i + 1) : 0;
      if (next < 0xdc00 || next > 0xdfff) {
        throw new CanonicalizationError("Lone high surrogate rejected");
      }
      i++; // valid surrogate pair
    } else if (code >= 0xdc00 && code <= 0xdfff) {
      throw new CanonicalizationError("Lone low surrogate rejected");
    }
  }
}

function canonicalizeValue(obj: unknown): string {
  if (obj === null) {
    return "null";
  }
  if (typeof obj === "boolean") {
    return obj ? "true" : "false";
  }
  if (typeof obj === "number") {
    if (!Number.isFinite(obj) || !Number.isInteger(obj)) {
      throw new CanonicalizationError(`Float/non-finite value rejected: ${String(obj)}`);
    }
    if (obj < MIN_SAFE_INT || obj > MAX_SAFE_INT) {
      throw new CanonicalizationError(`Integer ${obj} outside safe JS range`);
    }
    // Normalize -0 to 0 (in JSON -0 is 0, though in Python -0.0 was float)
    return Object.is(obj, -0) ? "0" : String(obj);
  }
  if (typeof obj === "string") {
    validateString(obj, false);
    return JSON.stringify(obj);
  }
  if (Array.isArray(obj)) {
    const parts = obj.map((item) => canonicalizeValue(item));
    return `[${parts.join(",")}]`;
  }
  if (typeof obj === "object") {
    const proto = Object.getPrototypeOf(obj);
    if (proto !== Object.prototype && proto !== null) {
      throw new CanonicalizationError(`Unsupported object type in canonical JSON`);
    }
    const record = obj as Record<string, unknown>;
    const keys = Object.keys(record);
    for (const k of keys) {
      validateString(k, true);
    }
    keys.sort();
    const entries = keys.map((k) => `${JSON.stringify(k)}:${canonicalizeValue(record[k])}`);
    return `{${entries.join(",")}}`;
  }
  throw new CanonicalizationError(`Unsupported type in canonical JSON: ${typeof obj}`);
}

export function canonicalStr(obj: unknown): string {
  return canonicalizeValue(obj);
}

export function canonicalDumps(obj: unknown): Uint8Array {
  return new TextEncoder().encode(canonicalStr(obj));
}
