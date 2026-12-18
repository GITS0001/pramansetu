"""Unit tests for canonical JSON serialization."""

import math
import pytest
from hypothesis import given, strategies as st

from pramansetu_core.canonical import (
    MAX_SAFE_INT,
    MIN_SAFE_INT,
    CanonicalizationError,
    canonical_dumps,
    canonical_str,
)


def test_canonical_dumps_deterministic_and_sorted() -> None:
    obj1 = {"z": 1, "a": [True, False, None, "नमस्ते"], "m": {"b": 2, "a": 1}}
    obj2 = {"m": {"a": 1, "b": 2}, "a": [True, False, None, "नमस्ते"], "z": 1}
    expected = '{"a":[true,false,null,"नमस्ते"],"m":{"a":1,"b":2},"z":1}'.encode("utf-8")
    assert canonical_dumps(obj1) == expected
    assert canonical_dumps(obj2) == expected


@pytest.mark.parametrize(
    "bad_value",
    [
        1.5,
        0.0,
        math.nan,
        math.inf,
        -math.inf,
        {"nested": [1, 2.0]},
        {"ना": 1},
        {"a": {"clé": "val"}},
        MAX_SAFE_INT + 1,
        MIN_SAFE_INT - 1,
        "\ud800",
        {"k": "abc\udfff"},
        (1, 2),
        {1, 2},
        b"bytes",
        {1: "int_key"},
    ],
)
def test_canonical_rejects_invalid_values(bad_value: object) -> None:
    with pytest.raises(CanonicalizationError):
        canonical_dumps(bad_value)


def test_safe_int_boundaries_accepted() -> None:
    assert canonical_str(MAX_SAFE_INT) == str(MAX_SAFE_INT)
    assert canonical_str(MIN_SAFE_INT) == str(MIN_SAFE_INT)


@given(
    st.recursive(
        st.none()
        | st.booleans()
        | st.integers(min_value=MIN_SAFE_INT, max_value=MAX_SAFE_INT)
        | st.text(alphabet=st.characters(blacklist_categories=("Cs",))),
        lambda children: st.lists(children, max_size=5)
        | st.dictionaries(
            st.text(alphabet=st.characters(min_codepoint=32, max_codepoint=126), max_size=8),
            children,
            max_size=5,
        ),
        max_leaves=10,
    )
)
def test_canonical_property_valid_values(value: object) -> None:
    encoded = canonical_dumps(value)
    assert isinstance(encoded, bytes)
    assert canonical_dumps(value) == encoded
