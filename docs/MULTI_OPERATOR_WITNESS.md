# Multi-Operator Witness Deployment Guide

In the local hackathon demo, both witnesses (`w1`, `w2`) run inside one Compose stack operated by the same team. In production, witnesses must be run by **independent organizations** (for example: State NIC, a public university, and an independent audit body) on separate VMs behind HTTPS so no single operator can forge a split view.

## How Two External Operators Run `w1` and `w2`

1. **Log operator publishes the pinned public key:**
   - Share `LOG_PUBKEY_HEX` (32-byte Ed25519 hex) out-of-band (e.g., signed release note or transparency registry).
   - Expose the Trust Log read endpoints over HTTPS (`https://log.example.gov.in`).

2. **Operator A deploys `w1` on VM-A** using [docker-compose.witness.yml](../docker-compose.witness.yml):
   ```bash
   export WITNESS_ID=w1
   export LOG_URL=https://log.example.gov.in
   export LOG_PUBKEY_HEX=<pinned_64_char_log_pubkey_hex>
   export WITNESS_TOKEN=<operator_a_random_token>
   export WITNESS_PORT=8005
   docker compose -f docker-compose.witness.yml up -d --build
   ```
   - Place a reverse proxy (Caddy / Nginx) in front of `:8005` to terminate TLS (`https://w1.operator-a.org`).
   - Publish `GET https://w1.operator-a.org/witness/pubkey` out-of-band.

3. **Operator B deploys `w2` on VM-B** with `WITNESS_ID=w2` and its own database, keypair, and TLS domain (`https://w2.operator-b.edu.in`).
   - Neither operator shares private keys, databases, or `WITNESS_TOKEN` with the Trust Log or with each other.
   - Do **not** set `DEMO_MODE=true` in production (`POST /demo/reset` stays locked with HTTP `403`).

4. **Monitor & Citizen Verifier pin both witness public keys:**
   ```env
   WITNESS_URLS=w1=https://w1.operator-a.org,w2=https://w2.operator-b.edu.in
   WITNESS_PUBKEYS=w1=<w1_pubkey_hex>,w2=<w2_pubkey_hex>
   ```
   - The Monitor compares checkpoints across `log`, `w1`, and `w2`; any conflicting root at the same tree size raises `SPLIT_VIEW` with self-proving signed checkpoints.
   - Export `web/public/trust.json` with `witness_pubs` and `witness_threshold: 2` so offline citizen verifiers can check co-signature quorums.
