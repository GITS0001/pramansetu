/**
 * RFC 6962 hashing & RFC 9162 §2.1.3.2 / §2.1.4.2 inclusion and consistency verification.
 */

import { concatBytes, constantTimeEqual, sha256 } from "./crypto";

export const EMPTY_TREE_HASH: Uint8Array = sha256(new Uint8Array(0));

export function hashLeaf(data: Uint8Array): Uint8Array {
  const buf = new Uint8Array(1 + data.length);
  buf[0] = 0x00;
  buf.set(data, 1);
  return sha256(buf);
}

export function hashNode(left: Uint8Array, right: Uint8Array): Uint8Array {
  if (left.length !== 32 || right.length !== 32) {
    throw new Error("Interior Merkle nodes must be 32-byte digests");
  }
  return sha256(concatBytes(new Uint8Array([0x01]), left, right));
}

export function computeMth(leafHashes: Uint8Array[]): Uint8Array {
  const n = leafHashes.length;
  if (n === 0) return EMPTY_TREE_HASH;
  if (n === 1) return leafHashes[0];
  let k = 1;
  while (k * 2 < n) k *= 2;
  return hashNode(computeMth(leafHashes.slice(0, k)), computeMth(leafHashes.slice(k)));
}

export function verifyInclusion(
  leafDataOrHash: Uint8Array,
  index: number,
  treeSize: number,
  proof: Uint8Array[],
  expectedRoot: Uint8Array,
  isLeafHash = false,
): boolean {
  if (!Number.isInteger(treeSize) || !Number.isInteger(index) || treeSize <= 0 || index < 0 || index >= treeSize) {
    return false;
  }
  if (expectedRoot.length !== 32) return false;

  let leafHash: Uint8Array;
  if (isLeafHash) {
    if (leafDataOrHash.length !== 32) return false;
    leafHash = leafDataOrHash;
  } else {
    leafHash = hashLeaf(leafDataOrHash);
  }

  for (const node of proof) {
    if (!(node instanceof Uint8Array) || node.length !== 32) {
      return false;
    }
  }

  if (treeSize === 1 && index === 0) {
    return proof.length === 0 && constantTimeEqual(leafHash, expectedRoot);
  }

  let fn = index;
  let sn = treeSize - 1;
  let r = leafHash;

  for (const p of proof) {
    if (sn === 0) return false;
    if ((fn & 1) === 1 || fn === sn) {
      r = hashNode(p, r);
      while (fn !== 0 && (fn & 1) === 0) {
        fn >>= 1;
        sn >>= 1;
      }
    } else {
      r = hashNode(r, p);
    }
    fn >>= 1;
    sn >>= 1;
  }

  return sn === 0 && constantTimeEqual(r, expectedRoot);
}

export function verifyConsistency(
  firstSize: number,
  secondSize: number,
  firstRoot: Uint8Array,
  secondRoot: Uint8Array,
  proof: Uint8Array[],
): boolean {
  if (!Number.isInteger(firstSize) || !Number.isInteger(secondSize) || firstSize <= 0 || secondSize < firstSize) {
    return false;
  }
  if (firstRoot.length !== 32 || secondRoot.length !== 32) return false;
  for (const node of proof) {
    if (!(node instanceof Uint8Array) || node.length !== 32) return false;
  }

  if (firstSize === secondSize) {
    return proof.length === 0 && constantTimeEqual(firstRoot, secondRoot);
  }
  if (proof.length === 0) return false;

  let fn = firstSize - 1;
  let sn = secondSize - 1;
  while ((fn & 1) === 1) {
    fn >>= 1;
    sn >>= 1;
  }

  let idx = 0;
  let fr: Uint8Array;
  let sr: Uint8Array;
  if (fn === 0) {
    fr = firstRoot;
    sr = firstRoot;
  } else {
    fr = proof[0];
    sr = proof[0];
    idx = 1;
  }

  for (let i = idx; i < proof.length; i++) {
    const p = proof[i];
    if (sn === 0) return false;
    if ((fn & 1) === 1 || fn === sn) {
      fr = hashNode(p, fr);
      sr = hashNode(p, sr);
      while (fn !== 0 && (fn & 1) === 0) {
        fn >>= 1;
        sn >>= 1;
      }
    } else {
      sr = hashNode(sr, p);
    }
    fn >>= 1;
    sn >>= 1;
  }

  return sn === 0 && constantTimeEqual(fr, firstRoot) && constantTimeEqual(sr, secondRoot);
}
