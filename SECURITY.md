# Security Policy

## Scope & Demo Notice

**Pramansetu** is a hackathon prototype operating exclusively on **synthetic data** and locally generated demo keys.

- Never commit `.env`, `keys/`, `registrar_keys/`, `pubkeys/`, `*.key`, `*.pem`, `*.db`, or `web/public/trust.json`.
- Never enable `DEMO_MODE=true` or the `demo` Docker Compose profile (`attacks/`) outside a local demonstration environment.

## Reporting a Vulnerability or Issue

If you find a cryptographic, verification, or isolation bug:
1. Do not open a public issue with exploit details against a shared deployment.
2. Open a private security advisory on GitHub or contact Team Xcaliber via the repository maintainers.
3. Include minimal reproduction steps, affected component (`core/`, `services/*`, or `web/lib/`), and expected vs. observed behaviour.
