# PramanSetu Frozen Formats

All binary values serialized in JSON (hashes, salts, public keys, signatures, Merkle nodes) MUST be **lowercase hexadecimal** strings. Uppercase hex is rejected.

## 1. Canonical JSON

Deterministic JSON following RFC 8785 (JCS) style:
- Keys sorted lexicographically, compact separators `("," , ":")`, UTF-8 encoded with `ensure_ascii=False`.
- Allowed types: `dict`, `list`, `str`, `int`, `bool`, `null` (`None`).
- **Rejected** (so Python and TypeScript `JSON.stringify` / `Number.isSafeInteger` match byte-for-byte):
  - `float` (including `NaN`, `Inf`, `-Inf`) — avoids cross-language IEEE-754 formatting divergence. Note: in JavaScript, `JSON.parse("0.0")` produces the number `0` (`Number.isInteger(0) === true`), so `zero_float` is only distinguishable in Python `json.loads` and not in JS-parsed JSON.
  - Non-ASCII dict keys — avoids locale/normalization ambiguity in key sorting.
  - Integers outside `[-(2^53 - 1), 2^53 - 1]` — avoids JavaScript `Number` precision loss.
  - Lone UTF-16 surrogates (`U+D800..U+DFFF`) — invalid UTF-8.

## 2. Record Commitment

- `salt`: 16 cryptographically random bytes (32 lowercase hex chars). Any other length is rejected.
- `commitment = SHA256(salt || canonical(record))` (lowercase hex, 64 chars).

## 3. Merkle Tree & Proofs

- **Hashing (RFC 6962 §2.1):**
  - `empty_tree = SHA256(b"")`
  - `leaf = SHA256(0x00 || canonical(full_entry))` — **includes** `sig` and `log_time`.
  - `node = SHA256(0x01 || left || right)`
- **Proofs:**
  - Inclusion proof generation per RFC 6962 §2.1.1; verification per RFC 9162 §2.1.3.2. `verify_inclusion` rejects `tree_size == 0`, `index >= tree_size`, and non-32-byte proof nodes.
  - Consistency proof generation per RFC 6962 §2.1.2 (`SUBPROOF`); verification per RFC 9162 §2.1.4.2.

## 4. Log Entry

Fields:
- `commitment` (64-char lowercase hex)
- `dept` (non-empty string)
- `key_id` (non-empty string)
- `ref` (random identifier, not sequential)
- `version` (int >= 1)
- `claimed_date` (`"YYYY-MM-DD"`)
- `kind` (`"issue" | "correct" | "revoke" | "key_enroll" | "key_revoke"`)
- `prev_version` (`int >= 1` or `null`)
- `compromised_from_index` (optional `int >= 0`, allowed **only** on `kind = "key_revoke"`; omitted completely when absent so existing entry signing payloads and Merkle leaves are byte-identical)
- `sig` (128-char lowercase hex Ed25519 signature over `canonical(entry without sig and log_time)`)
- `log_time` (UTC timestamp `"YYYY-MM-DDTHH:MM:SSZ"`, added by the log on append)

### 4.1 Key Lifecycle Events (`key_enroll`, `key_revoke`)

- Signed by a separate pinned **registrar** Ed25519 key:
  - `key_id`: registrar key ID (the signer)
  - `dept`: target department (`revenue | land | rti`)
  - `ref`: `"key:<target_key_id>"`
  - `commitment`: `SHA256(target_public_key_bytes)` (64-char lowercase hex)
  - `version`: `1` (`prev_version: null`) for `key_enroll`; `2` (`prev_version: 1`) for `key_revoke`
  - Key IDs are never reused; nothing may follow `key_revoke` for that `ref`.
- **Log-order trust rule (never by dates/timestamps):** a department entry at log index `i` signed by key `K` is valid iff `K` has an enroll index `e < i` and no revoke index `r <= i`.
- **`suspect_window`:** if `key_revoke` sets `compromised_from_index`, every entry signed by `K` at indices in `[compromised_from_index, revoke_index)` receives `key_status = "suspect_window"`. Note that `suspect_window` flags **every** record by that key in the window, including legitimate ones, so department and auditor review is required.

### 4.2 Trust Bundle Key History (`issuer_keys`)

- `issuer_keys`: `{ "<key_id>": { "public_key_hex", "enrolled_index", "revoked_index", "compromised_from_index" } }` plus `bundle_checkpoint_size`.
- Verifier `key_status`: `active_at_log_index | suspect_window | revoked_before_entry | not_yet_enrolled | unknown` (flat `issuer_pubs` without indices always yields `unknown`, never `active_at_log_index`).
- If `package.checkpoint.size > bundle_checkpoint_size`, the verifier flags `key_history_outdated = true` (`"key history may be outdated"`).

## 5. Checkpoint

- `{ "log", "size", "root", "time", "sig" }`
- `time`: UTC timestamp `"YYYY-MM-DDTHH:MM:SSZ"`.
- `root`: 64-char lowercase hex Merkle Tree Hash.
- `sig`: 128-char lowercase hex Ed25519 signature over `canonical({log, size, root, time})`.

## 6. Proof Package

- `{ "record", "salt", "entry", "index", "proof", "checkpoint", "issuer_pub", "log_pub" }`
- Optional `"witness_cosignatures"`: `[{ "witness": "<id>", "sig": "<128-hex>" }, ...]`, where `sig` is an Ed25519 signature over `canonical({witness, log, size, root, time})` (excluded from `checkpoint.sig`).
- `issuer_pub` and `log_pub`: 64-char lowercase hex Ed25519 public keys.

## 7. Monitor Alert Kinds & JSON Shape

Alert kinds:
- `RECORD_TAMPERED`, `RECORD_DELETED`, `BACKDATED`, `CONSISTENCY_FAIL`, `ROOT_MISMATCH`, `LOG_ENTRY_CHANGED`, `LOG_SHRANK`, `SPLIT_VIEW`, `BAD_CHECKPOINT_SIG`, `BAD_ISSUER_SIGNATURE`.

Each alert returned by `/monitor/alerts` conforms to [alert.schema.json](../shared/schemas/alert.schema.json) and includes `details` with:
- `observed` (string)
- `expected_vs_observed` (object)
- `failed_check` (string)
- `relevant_checkpoint` (object or null)
- `previous_trusted_checkpoint` (object or null)
- `recommended_next_step` (string)

## 8. Compact QR Proof Package (`PSP1:`)

- Binary fields (`salt`, `issuer_pub`, `log_pub`, `proof[]`, `entry.commitment`, `entry.sig`, `checkpoint.root`, `checkpoint.sig`) are converted from lowercase hex to raw byte strings.
- Encoded with canonical CBOR (sorted map keys, definite lengths), compressed with raw deflate (`level=9`, `wbits=-15`), encoded as base64url without `=` padding, and prefixed `"PSP1:"`.
- QR fit threshold: `size_bytes <= 1800` (with QR error correction level `M`).
