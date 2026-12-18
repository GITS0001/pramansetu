"""RFC 6962 Merkle tree with O(n) build, O(log n) append/proofs, and RFC 9162 verification."""

from __future__ import annotations

import hmac
from typing import Sequence

from pramansetu_core.crypto import sha256

EMPTY_TREE_HASH: bytes = sha256(b"")


def hash_leaf(data: bytes) -> bytes:
    """Compute RFC 6962 §2.1 leaf hash: SHA256(0x00 || data)."""
    return sha256(b"\x00" + data)


def hash_node(left: bytes, right: bytes) -> bytes:
    """Compute RFC 6962 §2.1 interior node hash: SHA256(0x01 || left || right)."""
    if len(left) != 32 or len(right) != 32:
        raise ValueError("Interior Merkle nodes must be 32-byte digests")
    return sha256(b"\x01" + left + right)


def _largest_power_of_two_less_than(n: int) -> int:
    """Return the largest power of 2 strictly less than n (for n >= 2)."""
    return 1 << ((n - 1).bit_length() - 1)


class MerkleTree:
    """Append-only RFC 6962 Merkle tree storing aligned power-of-2 subtree roots.

    - Construction from N leaf hashes runs in O(N) time and O(N) space.
    - append() runs in O(log N) amortized time.
    - root(), inclusion_proof(), and consistency_proof() run in O(log N) time.
    """

    def __init__(self, leaf_hashes: Sequence[bytes] | None = None) -> None:
        self._levels: list[list[bytes]] = [[]]
        if leaf_hashes:
            for lh in leaf_hashes:
                if len(lh) != 32:
                    raise ValueError("Each leaf hash must be 32 bytes")
            self._levels[0] = list(leaf_hashes)
            while len(self._levels[-1]) >= 2:
                prev = self._levels[-1]
                next_level = [
                    hash_node(prev[i], prev[i + 1]) for i in range(0, len(prev) - 1, 2)
                ]
                self._levels.append(next_level)

    @property
    def size(self) -> int:
        """Return the number of leaves in the tree."""
        return len(self._levels[0])

    @property
    def leaves(self) -> list[bytes]:
        """Return a copy of the 32-byte leaf hashes."""
        return list(self._levels[0])

    def append_leaf_hash(self, leaf_hash: bytes) -> int:
        """Append a pre-hashed 32-byte leaf and return its 0-based index."""
        if len(leaf_hash) != 32:
            raise ValueError("Leaf hash must be 32 bytes")
        index = len(self._levels[0])
        self._levels[0].append(leaf_hash)
        h = 0
        while len(self._levels[h]) % 2 == 0:
            left = self._levels[h][-2]
            right = self._levels[h][-1]
            parent = hash_node(left, right)
            if h + 1 == len(self._levels):
                self._levels.append([])
            self._levels[h + 1].append(parent)
            h += 1
        return index

    def append(self, data: bytes) -> int:
        """Hash leaf data per RFC 6962, append to the tree, and return its 0-based index."""
        return self.append_leaf_hash(hash_leaf(data))

    def _subtree_root(self, start: int, end: int) -> bytes:
        """Compute root of leaf range [start, end) using O(1) aligned power-of-2 lookups."""
        length = end - start
        if length == 1:
            return self._levels[0][start]
        if (length & (length - 1)) == 0 and (start % length) == 0:
            h = length.bit_length() - 1
            return self._levels[h][start >> h]
        k = _largest_power_of_two_less_than(length)
        left = self._subtree_root(start, start + k)
        right = self._subtree_root(start + k, end)
        return hash_node(left, right)

    def root(self, tree_size: int | None = None) -> bytes:
        """Compute the RFC 6962 Merkle Tree Hash (MTH) for tree_size (default: current size)."""
        n = self.size if tree_size is None else tree_size
        if n < 0 or n > self.size:
            raise ValueError(f"Invalid tree_size {n} for tree of size {self.size}")
        if n == 0:
            return EMPTY_TREE_HASH
        return self._subtree_root(0, n)

    def inclusion_proof(self, index: int, tree_size: int | None = None) -> list[bytes]:
        """Generate an RFC 6962 §2.1.1 audit path for leaf at index in tree_size."""
        n = self.size if tree_size is None else tree_size
        if n <= 0 or n > self.size:
            raise ValueError(f"Invalid tree_size {n} for tree of size {self.size}")
        if index < 0 or index >= n:
            raise ValueError(f"Leaf index {index} out of range for tree_size {n}")

        def _path(m: int, start: int, end: int) -> list[bytes]:
            length = end - start
            if length == 1:
                return []
            k = _largest_power_of_two_less_than(length)
            if m < k:
                return _path(m, start, start + k) + [self._subtree_root(start + k, end)]
            return _path(m - k, start + k, end) + [self._subtree_root(start, start + k)]

        return _path(index, 0, n)

    def consistency_proof(self, first_size: int, second_size: int | None = None) -> list[bytes]:
        """Generate an RFC 6962 §2.1.2 SUBPROOF between first_size and second_size."""
        n = self.size if second_size is None else second_size
        if first_size < 0 or n < 0 or first_size > n or n > self.size:
            raise ValueError(
                f"Invalid consistency sizes ({first_size}, {n}) for tree of size {self.size}"
            )
        if first_size == 0 or first_size == n:
            return []

        def _subproof(m: int, start: int, end: int, complete: bool) -> list[bytes]:
            length = end - start
            if m == length:
                return [] if complete else [self._subtree_root(start, end)]
            k = _largest_power_of_two_less_than(length)
            if m <= k:
                return _subproof(m, start, start + k, complete) + [
                    self._subtree_root(start + k, end)
                ]
            return _subproof(m - k, start + k, end, False) + [
                self._subtree_root(start, start + k)
            ]

        return _subproof(first_size, 0, n, True)


def verify_inclusion(
    leaf_data_or_hash: bytes,
    index: int,
    tree_size: int,
    proof: Sequence[bytes],
    expected_root: bytes,
    *,
    is_leaf_hash: bool = False,
) -> bool:
    """Verify an RFC 9162 §2.1.3.2 Merkle inclusion proof."""
    if tree_size <= 0 or index < 0 or index >= tree_size:
        return False
    if len(expected_root) != 32:
        return False
    if is_leaf_hash:
        if len(leaf_data_or_hash) != 32:
            return False
        leaf_hash = leaf_data_or_hash
    else:
        leaf_hash = hash_leaf(leaf_data_or_hash)

    for node in proof:
        if not isinstance(node, (bytes, bytearray)) or len(node) != 32:
            return False

    if tree_size == 1 and index == 0:
        return len(proof) == 0 and hmac.compare_digest(leaf_hash, expected_root)

    fn = index
    sn = tree_size - 1
    r = leaf_hash

    for p in proof:
        if sn == 0:
            return False
        if (fn & 1) == 1 or fn == sn:
            r = hash_node(p, r)
            while fn != 0 and (fn & 1) == 0:
                fn >>= 1
                sn >>= 1
        else:
            r = hash_node(r, p)
        fn >>= 1
        sn >>= 1

    return sn == 0 and hmac.compare_digest(r, expected_root)


def verify_consistency(
    first_size: int,
    second_size: int,
    first_root: bytes,
    second_root: bytes,
    proof: Sequence[bytes],
) -> bool:
    """Verify an RFC 9162 §2.1.4.2 Merkle consistency proof."""
    if first_size <= 0 or second_size < first_size:
        return False
    if len(first_root) != 32 or len(second_root) != 32:
        return False
    for node in proof:
        if not isinstance(node, (bytes, bytearray)) or len(node) != 32:
            return False

    if first_size == second_size:
        return len(proof) == 0 and hmac.compare_digest(first_root, second_root)
    if len(proof) == 0:
        return False

    fn = first_size - 1
    sn = second_size - 1
    while (fn & 1) == 1:
        fn >>= 1
        sn >>= 1

    idx = 0
    if fn == 0:
        fr = first_root
        sr = first_root
    else:
        fr = proof[0]
        sr = proof[0]
        idx = 1

    for p in proof[idx:]:
        if sn == 0:
            return False
        if (fn & 1) == 1 or fn == sn:
            fr = hash_node(p, fr)
            sr = hash_node(p, sr)
            while fn != 0 and (fn & 1) == 0:
                fn >>= 1
                sn >>= 1
        else:
            sr = hash_node(sr, p)
        fn >>= 1
        sn >>= 1

    return (
        sn == 0
        and hmac.compare_digest(fr, first_root)
        and hmac.compare_digest(sr, second_root)
    )
