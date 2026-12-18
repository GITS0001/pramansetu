"""Tests validating shared/test_vectors/ and shared/schemas/."""

import json
from pathlib import Path

import jsonschema
import pytest
from referencing import Registry, Resource

from pramansetu_core.canonical import CanonicalizationError, canonical_str
from pramansetu_core.crypto import verify_commitment
from pramansetu_core.merkle import MerkleTree
from pramansetu_core.verify import verify_package

ROOT_DIR = Path(__file__).resolve().parents[2]
VECTORS_DIR = ROOT_DIR / "shared" / "test_vectors"
SCHEMAS_DIR = ROOT_DIR / "shared" / "schemas"


def test_rfc6962_root_vectors() -> None:
    data = json.loads((VECTORS_DIR / "rfc6962_roots.json").read_text(encoding="utf-8"))
    assert MerkleTree().root().hex() == data["empty_root"]
    for vec in data["vectors"]:
        tree = MerkleTree()
        for leaf in vec["leaves_utf8"]:
            tree.append(leaf.encode("utf-8"))
        assert tree.size == vec["size"]
        assert tree.root().hex() == vec["root"]


def test_canonical_json_vectors() -> None:
    data = json.loads((VECTORS_DIR / "canonical_json.json").read_text(encoding="utf-8"))
    for vec in data["valid"]:
        assert canonical_str(vec["input"]) == vec["expected"]
    for vec in data["rejected"]:
        with pytest.raises(CanonicalizationError):
            canonical_str(vec["input"])


def test_commitment_vectors() -> None:
    data = json.loads((VECTORS_DIR / "commitments.json").read_text(encoding="utf-8"))
    for vec in data:
        assert canonical_str(vec["record"]) == vec["canonical_record"]
        salt = bytes.fromhex(vec["salt"])
        assert verify_commitment(vec["record"], salt, vec["commitment"])


def test_proof_package_vector_and_schema() -> None:
    pkg = json.loads((VECTORS_DIR / "proof_package.json").read_text(encoding="utf-8"))

    entry_schema = json.loads((SCHEMAS_DIR / "log_entry.schema.json").read_text(encoding="utf-8"))
    cp_schema = json.loads((SCHEMAS_DIR / "checkpoint.schema.json").read_text(encoding="utf-8"))
    pkg_schema = json.loads((SCHEMAS_DIR / "proof_package.schema.json").read_text(encoding="utf-8"))

    registry = Registry().with_resources([
        ("log_entry.schema.json", Resource.from_contents(entry_schema)),
        ("checkpoint.schema.json", Resource.from_contents(cp_schema)),
    ])
    jsonschema.validate(instance=pkg["entry"], schema=entry_schema)
    jsonschema.validate(instance=pkg["checkpoint"], schema=cp_schema)
    jsonschema.Draft202012Validator(pkg_schema, registry=registry).validate(pkg)

    res = verify_package(
        pkg,
        trusted_log_pub=pkg["log_pub"],
        trusted_issuer_pubs={pkg["entry"]["key_id"]: pkg["issuer_pub"]},
    )
    assert res["valid"] is True
    assert res["keys_verified"] is True
