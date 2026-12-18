"""Differential tests comparing pramansetu_core against prototype/trustlog_prototype.py.

Intended differences excluded by design:
- Full UTC timestamps (YYYY-MM-DDTHH:MM:SSZ) vs prototype's date.isoformat()
- prev_version field on log entries
- Strict 16-byte salt enforcement
- Canonical JSON rejections (non-ASCII dict keys, ints outside +/-(2^53-1), lone surrogates)
"""

from __future__ import annotations

import os
import random

from pramansetu_core.canonical import canonical_dumps
from pramansetu_core.crypto import compute_commitment
from pramansetu_core.merkle import (
    MerkleTree,
    hash_leaf,
    verify_consistency as core_verify_consistency,
    verify_inclusion as core_verify_inclusion,
)
from prototype import trustlog_prototype as proto


def test_differential_rfc6962_prototype_vectors() -> None:
    leaves = [
        b"",
        b"\x00",
        b"\x10",
        b"\x20\x21",
        b"\x30\x31",
        b"\x40\x41\x42\x43",
        b"\x50\x51\x52\x53\x54\x55\x56\x57",
        bytes.fromhex("606162636465666768696a6b6c6d6e6f"),
    ]
    proto_lh = [proto.h_leaf(x) for x in leaves]
    core_tree = MerkleTree()
    for i, raw in enumerate(leaves, start=1):
        core_tree.append(raw)
        assert core_tree.root() == proto.mth(proto_lh[:i])


def test_differential_inclusion_and_consistency_1_to_64() -> None:
    raw_items = [f"item-{i}".encode("utf-8") for i in range(64)]
    proto_lh = [proto.h_leaf(x) for x in raw_items]
    core_tree = MerkleTree([hash_leaf(x) for x in raw_items])

    for n in range(1, 65):
        p_root = proto.mth(proto_lh[:n])
        c_root = core_tree.root(n)
        assert c_root == p_root

        # Sample indices and all boundary indices
        indices = sorted({0, n - 1, n // 2, random.Random(n).randrange(n)})
        for idx in indices:
            p_proof = proto.inclusion_path(idx, proto_lh[:n])
            c_proof = core_tree.inclusion_proof(idx, n)
            assert c_proof == p_proof
            assert core_verify_inclusion(raw_items[idx], idx, n, c_proof, c_root) is True
            assert proto.verify_inclusion(proto_lh[idx], idx, n, p_proof, p_root) is True

            # Negative: flipped bit in leaf
            bad_raw = bytes([raw_items[idx][0] ^ 1]) + raw_items[idx][1:]
            bad_lh = bytes([proto_lh[idx][0] ^ 1]) + proto_lh[idx][1:]
            assert core_verify_inclusion(bad_raw, idx, n, c_proof, c_root) is False
            assert proto.verify_inclusion(bad_lh, idx, n, p_proof, p_root) is False

        # Consistency proofs for sample sizes
        firsts = sorted({1, n, max(1, n // 2), max(1, n // 3)})
        for m in firsts:
            p_con = proto.consistency_proof(m, proto_lh[:n])
            c_con = core_tree.consistency_proof(m, n)
            assert c_con == p_con
            assert core_verify_consistency(m, n, core_tree.root(m), c_root, c_con) is True
            assert proto.verify_consistency(m, n, proto.mth(proto_lh[:m]), p_root, p_con) is True


def test_differential_commitments_and_canonical() -> None:
    records = [
        {"type": "IncomeCertificate", "holder": "Citizen-001", "income": 240000, "ok": True},
        {"nested": {"z": [1, 2, 3], "a": None}, "label": "नमस्ते"},
    ]
    for rec in records:
        assert canonical_dumps(rec) == proto.canon(rec)
        salt = os.urandom(16)
        assert compute_commitment(rec, salt) == proto.commitment(salt, rec).hex()
