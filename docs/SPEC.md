# Pramansetu System Specification

**Pramansetu** (*praman* = proof, *setu* = bridge) is a Certificate-Transparency-style transparency log prototype built for **Incursion 2027 (Glass Wall track, GW-4: "Bharat Trust Log: A National Transparency Log for Government Records")**.

The normative specification is split across three focused documents:

- [FORMATS.md](FORMATS.md) — Frozen wire formats: RFC 8785-style canonical JSON, salted SHA-256 commitments, RFC 6962 / RFC 9162 Merkle tree & proofs, Ed25519 log entries, key lifecycle events (`key_enroll`, `key_revoke`, `compromised_from_index`), signed checkpoints, witness co-signatures, `PSP1:` compact QR encoding, and monitor alert schemas.
- [ARCHITECTURE.md](ARCHITECTURE.md) — Independent services, ports, isolated databases, private-key custody, and `docker-compose.yml` volume isolation.
- [THREAT_MODEL.md](THREAT_MODEL.md) — Attacker model, trust assumptions, detected anomalies, and explicit non-guarantees.
