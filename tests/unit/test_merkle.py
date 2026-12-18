"""Unit tests for RFC 6962 / RFC 9162 Merkle tree, proofs, and negative cases."""

from hypothesis import given, settings, strategies as st

from pramansetu_core.merkle import (
    EMPTY_TREE_HASH,
    MerkleTree,
    hash_leaf,
    hash_node,
    verify_consistency,
    verify_inclusion,
)


def _naive_mth(leaves: list[bytes]) -> bytes:
    """Direct recursive RFC 6962 MTH for differential verification against MerkleTree."""
    n = len(leaves)
    if n == 0:
        return EMPTY_TREE_HASH
    if n == 1:
        return leaves[0]
    k = 1 << ((n - 1).bit_length() - 1)
    return hash_node(_naive_mth(leaves[:k]), _naive_mth(leaves[k:]))


def test_empty_tree_hash() -> None:
    tree = MerkleTree()
    assert tree.size == 0
    assert tree.root() == EMPTY_TREE_HASH
    assert tree.root().hex() == "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"


def test_rfc6962_roots_sizes_1_to_8() -> None:
    raw = [f"leaf-{i}".encode() for i in range(8)]
    tree = MerkleTree()
    leaves: list[bytes] = []
    for i, item in enumerate(raw):
        idx = tree.append(item)
        assert idx == i
        leaves.append(hash_leaf(item))
        assert tree.root() == _naive_mth(leaves)


def test_bulk_build_matches_incremental_append() -> None:
    raw = [f"entry-{i}".encode() for i in range(100)]
    inc = MerkleTree()
    for item in raw:
        inc.append(item)
    bulk = MerkleTree([hash_leaf(item) for item in raw])
    assert bulk.size == inc.size == 100
    assert bulk.root() == inc.root()
    for sz in range(0, 101):
        assert bulk.root(sz) == inc.root(sz)


def test_inclusion_proofs_all_sizes_1_to_64() -> None:
    raw = [f"doc-{i}".encode() for i in range(64)]
    tree = MerkleTree([hash_leaf(x) for x in raw])
    for size in range(1, 65):
        root = tree.root(size)
        for index in range(size):
            proof = tree.inclusion_proof(index, size)
            assert verify_inclusion(raw[index], index, size, proof, root)


def test_consistency_proofs_all_pairs_1_to_64() -> None:
    raw = [f"doc-{i}".encode() for i in range(64)]
    tree = MerkleTree([hash_leaf(x) for x in raw])
    roots = {s: tree.root(s) for s in range(1, 65)}
    for first in range(1, 65):
        for second in range(first, 65):
            proof = tree.consistency_proof(first, second)
            assert verify_consistency(first, second, roots[first], roots[second], proof)


def test_verify_inclusion_negative_cases() -> None:
    raw = [f"leaf-{i}".encode() for i in range(8)]
    tree = MerkleTree([hash_leaf(x) for x in raw])
    root = tree.root()
    proof = tree.inclusion_proof(3, 8)

    # Rejected boundary cases per spec
    assert not verify_inclusion(raw[0], 0, 0, [], EMPTY_TREE_HASH)
    assert not verify_inclusion(raw[0], 8, 8, proof, root)
    assert not verify_inclusion(raw[0], -1, 8, proof, root)

    # Non-32-byte proof node rejected
    bad_proof_len = list(proof)
    bad_proof_len[0] = bad_proof_len[0][:31]
    assert not verify_inclusion(raw[3], 3, 8, bad_proof_len, root)

    # Flipped bit in leaf
    tampered_leaf = bytes([raw[3][0] ^ 1]) + raw[3][1:]
    assert not verify_inclusion(tampered_leaf, 3, 8, proof, root)

    # Flipped bit in proof node
    bad_proof = list(proof)
    bad_proof[0] = bytes([bad_proof[0][0] ^ 1]) + bad_proof[0][1:]
    assert not verify_inclusion(raw[3], 3, 8, bad_proof, root)

    # Flipped bit in root
    bad_root = bytes([root[0] ^ 1]) + root[1:]
    assert not verify_inclusion(raw[3], 3, 8, proof, bad_root)

    # Wrong index
    assert not verify_inclusion(raw[3], 2, 8, proof, root)


def test_verify_consistency_negative_cases() -> None:
    raw = [f"leaf-{i}".encode() for i in range(10)]
    tree = MerkleTree([hash_leaf(x) for x in raw])
    r4 = tree.root(4)
    r9 = tree.root(9)
    proof = tree.consistency_proof(4, 9)

    assert not verify_consistency(0, 9, EMPTY_TREE_HASH, r9, proof)
    assert not verify_consistency(9, 4, r9, r4, proof)
    assert not verify_consistency(4, 9, bytes([r4[0] ^ 1]) + r4[1:], r9, proof)
    assert not verify_consistency(4, 9, r4, bytes([r9[0] ^ 1]) + r9[1:], proof)
    bad_proof = list(proof)
    bad_proof[0] = bytes([bad_proof[0][0] ^ 1]) + bad_proof[0][1:]
    assert not verify_consistency(4, 9, r4, r9, bad_proof)


@given(st.lists(st.binary(min_size=1, max_size=32), min_size=1, max_size=40), st.data())
@settings(max_examples=40)
def test_merkle_hypothesis_inclusion_and_consistency(items: list[bytes], data: st.DataObject) -> None:
    tree = MerkleTree()
    for item in items:
        tree.append(item)
    n = tree.size
    idx = data.draw(st.integers(min_value=0, max_value=n - 1))
    inc_proof = tree.inclusion_proof(idx)
    assert verify_inclusion(items[idx], idx, n, inc_proof, tree.root())

    first = data.draw(st.integers(min_value=1, max_value=n))
    con_proof = tree.consistency_proof(first, n)
    assert verify_consistency(first, n, tree.root(first), tree.root(n), con_proof)
