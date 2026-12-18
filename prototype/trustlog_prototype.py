"""
Bharat Trust Log - working prototype (crypto core + monitor + attack demo).
Run:  python trustlog_prototype.py          (self-tests, then 6 attack scenarios)
Needs: pip install cryptography
SYNTHETIC DATA ONLY. Simplifications are marked  # SIMPLIFIED.
"""
import json, hashlib, os, copy
from datetime import date, timedelta
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey, Ed25519PublicKey
from cryptography.exceptions import InvalidSignature

# ---------- 1. canonicalization + hashing ----------
def canon(obj) -> bytes:
    # JCS-style: sorted keys, no spaces, UTF-8. Rule: no floats (ints/strings only).
    return json.dumps(obj, sort_keys=True, separators=(",", ":"), ensure_ascii=False).encode()

def sha(b: bytes) -> bytes: return hashlib.sha256(b).digest()
def commitment(salt: bytes, record: dict) -> bytes: return sha(salt + canon(record))

# ---------- 2. signatures ----------
class Signer:
    def __init__(self, key_id):
        self.key_id, self._sk = key_id, Ed25519PrivateKey.generate()
        self.pub = self._sk.public_key()
    def sign(self, msg: bytes) -> bytes: return self._sk.sign(msg)

def verify_sig(pub: Ed25519PublicKey, sig: bytes, msg: bytes) -> bool:
    try: pub.verify(sig, msg); return True
    except InvalidSignature: return False

# ---------- 3. Merkle tree (RFC 6962 hashing, RFC 9162 verification) ----------
def h_leaf(d: bytes) -> bytes: return sha(b"\x00" + d)
def h_node(l: bytes, r: bytes) -> bytes: return sha(b"\x01" + l + r)
def _k(n):  # largest power of two < n
    k = 1
    while k * 2 < n: k *= 2
    return k

def mth(lh):  # lh = list of leaf hashes
    n = len(lh)
    if n == 0: return sha(b"")
    if n == 1: return lh[0]
    k = _k(n); return h_node(mth(lh[:k]), mth(lh[k:]))

def inclusion_path(m, lh):
    n = len(lh)
    if n == 1: return []
    k = _k(n)
    if m < k: return inclusion_path(m, lh[:k]) + [mth(lh[k:])]
    return inclusion_path(m - k, lh[k:]) + [mth(lh[:k])]

def verify_inclusion(leaf_hash, idx, size, proof, root) -> bool:
    if idx >= size: return False
    fn, sn, r = idx, size - 1, leaf_hash
    for p in proof:
        if sn == 0: return False
        if fn & 1 or fn == sn:
            r = h_node(p, r)
            if not fn & 1:
                while not fn & 1 and fn != 0: fn >>= 1; sn >>= 1
        else:
            r = h_node(r, p)
        fn >>= 1; sn >>= 1
    return sn == 0 and r == root

def _sub(m, lh, b):
    n = len(lh)
    if m == n: return [] if b else [mth(lh)]
    k = _k(n)
    if m <= k: return _sub(m, lh[:k], b) + [mth(lh[k:])]
    return _sub(m - k, lh[k:], False) + [mth(lh[:k])]

def consistency_proof(m, lh):
    return [] if m == len(lh) else _sub(m, lh, True)

def verify_consistency(first, second, fh, sh, proof) -> bool:
    if first == second: return not proof and fh == sh
    if first == 0 or first > second: return False
    proof = list(proof)
    if first & (first - 1) == 0: proof = [fh] + proof
    if not proof: return False
    fn, sn = first - 1, second - 1
    while fn & 1: fn >>= 1; sn >>= 1
    fr = sr = proof[0]
    for c in proof[1:]:
        if sn == 0: return False
        if fn & 1 or fn == sn:
            fr, sr = h_node(c, fr), h_node(c, sr)
            if not fn & 1:
                while not fn & 1 and fn != 0: fn >>= 1; sn >>= 1
        else:
            sr = h_node(sr, c)
        fn >>= 1; sn >>= 1
    return fr == fh and sr == sh and sn == 0

# ---------- 4. Trust Log ----------
def cp_bytes(cp): return canon({"log": cp["log"], "size": cp["size"], "root": cp["root"], "time": cp["time"]})

class TrustLog:
    def __init__(self, today):
        self.signer, self.today = Signer("log-key-1"), today
        self.entries, self.lh = [], []
        self.issuer_keys = {}  # key_id -> pub  (enrolled issuers)
    def enroll(self, key_id, pub): self.issuer_keys[key_id] = pub
    def append(self, entry: dict):
        pub = self.issuer_keys.get(entry["key_id"])
        if pub is None: raise ValueError("REJECTED: issuer key not enrolled")
        if not verify_sig(pub, bytes.fromhex(entry["sig"]), issuer_msg(entry)):
            raise ValueError("REJECTED: bad issuer signature")
        e = dict(entry, log_time=self.today.isoformat())
        self.entries.append(e); self.lh.append(h_leaf(canon(e)))
        return len(self.entries) - 1
    def checkpoint(self):
        cp = {"log": "BTL-1", "size": len(self.lh), "root": mth(self.lh).hex(), "time": self.today.isoformat()}
        cp["sig"] = self.signer.sign(cp_bytes(cp)).hex(); return cp
    def inclusion(self, i): return inclusion_path(i, self.lh)
    def consistency(self, m): return consistency_proof(m, self.lh)

def issuer_msg(e): return canon({k: e[k] for k in ("commitment", "dept", "key_id", "ref", "version", "claimed_date", "kind")})

# ---------- 5. Departments ----------
class Department:
    def __init__(self, name, log):
        self.name, self.log = name, log
        self.signer = Signer(f"{name}-key-1"); log.enroll(self.signer.key_id, self.signer.pub)
        self.db, self.salts, self.versions = {}, {}, {}  # attackable department database
    def issue(self, ref, record, claimed_date=None, kind="issue"):
        v = self.versions.get(ref, 0) + 1
        salt = os.urandom(16)
        e = {"commitment": commitment(salt, record).hex(), "dept": self.name, "key_id": self.signer.key_id,
             "ref": ref, "version": v, "claimed_date": (claimed_date or self.log.today).isoformat(), "kind": kind}
        e["sig"] = self.signer.sign(issuer_msg(e)).hex()
        idx = self.log.append(e)
        self.db[ref], self.salts[ref], self.versions[ref] = record, salt, v
        return idx
    def correct(self, ref, new_record): return self.issue(ref, new_record, kind="correct")  # v+1, linked by ref+version

# ---------- 6. Independent Monitor (own storage; never trusts dept DB or log DB) ----------
class Monitor:
    def __init__(self, log_pub, today):
        self.log_pub, self.today = log_pub, today
        self.cp, self.mirror, self.alerts = None, [], []  # own checkpoint + own copy of entries
    def alert(self, kind, msg, **ev): self.alerts.append({"kind": kind, "msg": msg, "evidence": ev})
    def poll(self, log, depts):
        cp = log.checkpoint()
        if not verify_sig(self.log_pub, bytes.fromhex(cp["sig"]), cp_bytes(cp)):
            return self.alert("BAD_CHECKPOINT_SIG", "checkpoint signature invalid", cp=cp)
        root = bytes.fromhex(cp["root"])
        # a) consistency with the checkpoint WE stored earlier
        if self.cp:
            old = self.cp
            if cp["size"] < old["size"]:
                self.alert("LOG_SHRANK", f"size {old['size']} -> {cp['size']}", old_root=old["root"], new_root=cp["root"])
            elif not verify_consistency(old["size"], cp["size"], bytes.fromhex(old["root"]), root, log.consistency(old["size"])):
                self.alert("CONSISTENCY_FAIL", "new log is NOT an extension of the log we saw before (history rewritten)",
                           old_size=old["size"], old_root=old["root"], new_root=cp["root"])
        # b) recompute root from the entries the log serves
        if mth([h_leaf(canon(e)) for e in log.entries]) != root:
            self.alert("ROOT_MISMATCH", "entries served do not hash to the signed root")
        # c) compare against our own mirror: edited / reordered / deleted log rows
        for i, old_e in enumerate(self.mirror):
            if i >= len(log.entries) or log.entries[i] != old_e:
                self.alert("LOG_ENTRY_CHANGED", f"log entry #{i} differs from what we recorded", index=i,
                           ours=old_e.get("ref"), now=(log.entries[i].get("ref") if i < len(log.entries) else "MISSING"))
        # d) new entries: backdating check
        for i in range(len(self.mirror), len(log.entries)):
            e = log.entries[i]
            gap = (date.fromisoformat(e["log_time"]) - date.fromisoformat(e["claimed_date"])).days
            if gap > 1:
                self.alert("BACKDATED", f"{e['ref']} claims {e['claimed_date']} but was logged {e['log_time']}",
                           index=i, claimed=e["claimed_date"], logged=e["log_time"], days_early=gap)
        # e) audit department databases against logged commitments (latest version per ref)
        latest = {}
        for i, e in enumerate(log.entries): latest[(e["dept"], e["ref"])] = (i, e)
        for (dname, ref), (i, e) in latest.items():
            d = depts[dname]
            if ref not in d.db:
                self.alert("RECORD_DELETED", f"{ref} was logged (#{i}) but is gone from {dname} database", index=i, ref=ref)
            elif commitment(d.salts[ref], d.db[ref]).hex() != e["commitment"]:
                self.alert("RECORD_TAMPERED", f"{ref} in {dname} database does not match logged commitment",
                           index=i, expected=e["commitment"][:16] + "...", observed=commitment(d.salts[ref], d.db[ref]).hex()[:16] + "...")
        self.cp, self.mirror = cp, copy.deepcopy(log.entries)  # SIMPLIFIED: mirror kept in memory

    def compare_heads(self, a, b):  # witness gossip: two valid signed heads, same size, different root
        ok = all(verify_sig(self.log_pub, bytes.fromhex(c["sig"]), cp_bytes(c)) for c in (a, b))
        if ok and a["size"] == b["size"] and a["root"] != b["root"]:
            self.alert("SPLIT_VIEW", "log signed two different roots for the same size (self-proving misbehaviour)",
                       size=a["size"], root_a=a["root"][:16] + "...", root_b=b["root"][:16] + "...")

# ---------- 7. Citizen verifier (the same checks run in the browser offline) ----------
def build_package(log, dept, ref, idx):
    return {"record": dept.db[ref], "salt": dept.salts[ref].hex(), "entry": log.entries[idx], "index": idx,
            "proof": [p.hex() for p in log.inclusion(idx)], "checkpoint": log.checkpoint(),
            "issuer_pub": dept.signer.pub.public_bytes_raw().hex(), "log_pub": log.signer.pub.public_bytes_raw().hex()}

def verify_package(p) -> dict:
    e, cp = p["entry"], p["checkpoint"]
    r = {"commitment_matches": commitment(bytes.fromhex(p["salt"]), p["record"]).hex() == e["commitment"],
         "issuer_signature": verify_sig(Ed25519PublicKey.from_public_bytes(bytes.fromhex(p["issuer_pub"])), bytes.fromhex(e["sig"]), issuer_msg(e)),
         "inclusion_proof": verify_inclusion(h_leaf(canon(e)), p["index"], cp["size"], [bytes.fromhex(x) for x in p["proof"]], bytes.fromhex(cp["root"])),
         "checkpoint_signature": verify_sig(Ed25519PublicKey.from_public_bytes(bytes.fromhex(p["log_pub"])), bytes.fromhex(cp["sig"]), cp_bytes(cp))}
    r["VALID_AT_CHECKPOINT"] = all(r.values()); return r

HONESTY = ("Offline check proves this entry was in the log at this checkpoint. It cannot show a newer "
           "correction/revocation or a later fork, and does not prove the record's contents are true.")

# ---------- self-tests (RFC 6962 reference vectors) ----------
def selftest():
    leaves = [b"", b"\x00", b"\x10", b"\x20\x21", b"\x30\x31", b"\x40\x41\x42\x43", b"\x50\x51\x52\x53\x54\x55\x56\x57",
              bytes.fromhex("606162636465666768696a6b6c6d6e6f")]
    roots = ["6e340b9cffb37a989ca544e6bb780a2c78901d3fb33738768511a30617afa01d",
             "fac54203e7cc696cf0dfcb42c92a1d9dbaf70ad9e621f4bd8d98662f00e3c125",
             "aeb6bcfe274b70a14fb067a5e5578264db0fa9b51af5e0ba159158f329e06e77",
             "d37ee418976dd95753c1c73862b9398fa2a2cf9b4ff0fdfe8b30cd95209614b7",
             "4e3bbb1f7b478dcfe71fb631631519a3bca12c9aefca1612bfce4c13a86264d4",
             "76e67dadbcdf1e10e1b74ddc608abd2f98dfb16fbce75277b5232a127f2087ef",
             "ddb89be403809e325750d3d263cd78929c2942b7942a34b77e122c9594a74c8c",
             "5dc9da79a70659a9ad559cb701ded9a2ab9d823aad2f4960cfe370eff4604328"]
    lh = [h_leaf(x) for x in leaves]
    for n in range(1, 9):
        assert mth(lh[:n]).hex() == roots[n - 1], f"root mismatch size {n}"
        for i in range(n):
            assert verify_inclusion(lh[i], i, n, inclusion_path(i, lh[:n]), mth(lh[:n]))
            bad = bytearray(lh[i]); bad[0] ^= 1
            assert not verify_inclusion(bytes(bad), i, n, inclusion_path(i, lh[:n]), mth(lh[:n]))
        for m in range(1, n + 1):
            assert verify_consistency(m, n, mth(lh[:m]), mth(lh[:n]), consistency_proof(m, lh[:n]))
    print("SELF-TEST PASSED: RFC 6962 roots (sizes 1-8), all inclusion and consistency proofs verified.\n")

# ---------- demo ----------
def fresh():
    today = date(2026, 12, 9)
    log = TrustLog(today)
    depts = {n: Department(n, log) for n in ("Revenue", "Land", "RTI")}
    mon = Monitor(log.signer.pub, today)
    depts["Revenue"].issue("REV-7f3a", {"type": "IncomeCertificate", "holder": "Rahul Sharma", "income": 240000})
    depts["Land"].issue("LND-91c2", {"type": "LandExtract", "owner": "Rahul Sharma", "plot": "KH-112"})
    depts["RTI"].issue("RTI-44be", {"type": "RTIReply", "subject": "Road repair", "reply": "Work order 88"})
    mon.poll(log, depts)
    assert not mon.alerts, "clean system must raise no alerts"
    return log, depts, mon

def show(title, mon):
    print(f"--- {title}")
    for a in mon.alerts: print(f"  ALERT {a['kind']}: {a['msg']}\n        evidence: {a['evidence']}")
    if not mon.alerts: print("  (no alerts)")
    print()

def demo():
    log, depts, mon = fresh()
    pkg = build_package(log, depts["Revenue"], "REV-7f3a", 0)
    print("CITIZEN VERIFY:", verify_package(pkg)); print("HONESTY:", HONESTY, "\n")
    pkg2 = copy.deepcopy(pkg); pkg2["record"]["income"] = 900000
    print("CITIZEN VERIFY (forged record):", verify_package(pkg2), "\n")

    log, depts, mon = fresh(); depts["Land"].db["LND-91c2"]["owner"] = "Amit Sharma"; mon.poll(log, depts)
    show("1. Insider edits land record in department DB", mon)

    log, depts, mon = fresh(); del depts["RTI"].db["RTI-44be"]; mon.poll(log, depts)
    show("2. Insider deletes an RTI reply", mon)

    log, depts, mon = fresh(); log.today += timedelta(days=30)
    depts["Revenue"].issue("REV-b210", {"type": "IncomeCertificate", "holder": "Sita Rao", "income": 100000},
                           claimed_date=date(2026, 6, 1)); mon.poll(log, depts)
    show("3. Certificate backdated (claims June, logged December)", mon)

    log, depts, mon = fresh()  # log operator edits an old entry, rebuilds the tree, signs a fresh checkpoint
    log.entries[1]["commitment"] = "00" * 32; log.lh[1] = h_leaf(canon(log.entries[1]))
    depts["Land"].issue("LND-aa01", {"type": "LandExtract", "owner": "Mina Das", "plot": "KH-7"}); mon.poll(log, depts)
    show("4. Log operator rewrites history inside the log DB", mon)

    log, depts, mon = fresh()
    rogue = Signer("rogue-key")
    e = {"commitment": "ab" * 32, "dept": "Land", "key_id": "rogue-key", "ref": "LND-fake", "version": 1,
         "claimed_date": "2026-12-09", "kind": "issue"}; e["sig"] = rogue.sign(issuer_msg(e)).hex()
    try: log.append(e)
    except ValueError as ex: print(f"--- 5. Forged issuer key\n  LOG {ex}\n")

    log, depts, mon = fresh()  # split view: log shows a second client a forked tree of the same size
    fork = copy.deepcopy(log.entries); fork[1]["commitment"] = "11" * 32
    cp_fork = {"log": "BTL-1", "size": len(fork), "root": mth([h_leaf(canon(x)) for x in fork]).hex(), "time": "2026-12-09"}
    cp_fork["sig"] = log.signer.sign(cp_bytes(cp_fork)).hex()
    mon.compare_heads(log.checkpoint(), cp_fork); show("6. Split view (two signed heads, same size)", mon)

    log, depts, mon = fresh(); depts["Revenue"].correct("REV-7f3a", {"type": "IncomeCertificate", "holder": "Rahul Sharma", "income": 250000})
    mon.poll(log, depts); print("--- 7. Legitimate correction (v1 -> v2, both stay in the log)")
    print("  versions logged:", [(e['ref'], e['version'], e['kind']) for e in log.entries if e['ref'] == 'REV-7f3a'], "| alerts:", len(mon.alerts))

if __name__ == "__main__":
    selftest(); demo()