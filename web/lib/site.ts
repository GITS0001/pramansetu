/**
 * Single typed configuration file for Pramansetu site metadata, repository links,
 * optional demo video URL, team roster, standards references, and verified benchmark/evaluation figures.
 *
 * Every numeric metric displayed on the landing page ("/") MUST come from VERIFIED_FIGURES below
 * and match its cited source file verbatim (enforced by web/lib/__tests__/honestyAndMetrics.test.ts).
 */

export interface TeamMember {
  name: string;
  role?: string;
}

export interface VerifiedFigure {
  id: string;
  /** Exact substring that MUST appear verbatim in sourceFile. */
  exactMatchInDoc: string;
  /** Display value shown in the UI (must contain no numbers outside exactMatchInDoc). */
  displayValue: string;
  /** Relative path from repository root to the authoritative Markdown file. */
  sourceFile: "docs/EVALUATION.md" | "docs/BENCHMARK.md" | "README.md";
}

export const GITHUB_REPO_URL = "https://github.com/GITS0001/pramansetu";

/**
 * Optional 4-minute demo video URL.
 * When empty (""), the tertiary hero link ("Watch the 4-minute demo") is omitted.
 */
export const DEMO_VIDEO_URL = "";

/**
 * Team Xcaliber member list (fill in names/roles here; the team member block renders only when non-empty).
 */
export const TEAM_MEMBERS: TeamMember[] = [];

export const SITE_LINKS = {
  repo: GITHUB_REPO_URL,
  docsIndex: `${GITHUB_REPO_URL}/blob/main/docs/README.md`,
  threatModel: `${GITHUB_REPO_URL}/blob/main/docs/THREAT_MODEL.md`,
  evaluationDoc: `${GITHUB_REPO_URL}/blob/main/docs/EVALUATION.md`,
  benchmarkDoc: `${GITHUB_REPO_URL}/blob/main/docs/BENCHMARK.md`,
  demoScriptDoc: `${GITHUB_REPO_URL}/blob/main/docs/DEMO_SCRIPT.md`,
  license: `${GITHUB_REPO_URL}/blob/main/LICENSE`,
  snsRti2025Pdf:
    "https://www.snsindia.org/wp-content/uploads/2025/10/Report-Card-Key-findings-2025.pdf",
  thePrintRti2026:
    "https://theprint.in/india/rti-at-21-3-85-lakh-cases-pending-procedural-hurdles-flagged-in-returned-appeals/3070554/",
} as const;

export const STANDARDS_LINKS = [
  {
    code: "RFC 6962",
    label: "Certificate Transparency (Merkle hashing & proofs)",
    href: "https://datatracker.ietf.org/doc/html/rfc6962",
  },
  {
    code: "RFC 9162",
    label: "Certificate Transparency v2.0 (proof verification)",
    href: "https://datatracker.ietf.org/doc/html/rfc9162",
  },
  {
    code: "RFC 8785",
    label: "JSON Canonicalization Scheme (JCS)",
    href: "https://datatracker.ietf.org/doc/html/rfc8785",
  },
  {
    code: "RFC 8032",
    label: "Edwards-Curve Digital Signature Algorithm (Ed25519)",
    href: "https://datatracker.ietf.org/doc/html/rfc8032",
  },
  {
    code: "W3C VC 2.0",
    label: "W3C Verifiable Credentials Data Model v2.0",
    href: "https://www.w3.org/TR/vc-data-model-2.0/",
  },
] as const;

export const STACK_CHIPS = [
  "Python / FastAPI",
  "PostgreSQL",
  "Next.js / TypeScript",
  "Ed25519",
  "SHA-256",
  "Merkle tree",
] as const;

export const VERIFIED_FIGURES = {
  rtiBacklog2025: {
    id: "rtiBacklog2025",
    exactMatchInDoc: "4.13 lakh pending RTI appeals and complaints on 30 June 2025",
    displayValue: "4.13 lakh pending RTI appeals and complaints on 30 June 2025",
    sourceFile: "README.md",
  },
  rtiBacklog2026: {
    id: "rtiBacklog2026",
    exactMatchInDoc: "about 3.85 lakh on 30 June 2026",
    displayValue: "about 3.85 lakh on 30 June 2026",
    sourceFile: "README.md",
  },
  evalCleanRun: {
    id: "evalCleanRun",
    exactMatchInDoc: "| clean-run (issue + correct + revoke) | 20 | 20 | 0 | 0 | 27.36 |",
    displayValue: "20 / 20 clean · 0 false positives (median 27.36 ms)",
    sourceFile: "docs/EVALUATION.md",
  },
  evalDetectedAttacks: {
    id: "evalDetectedAttacks",
    exactMatchInDoc: "| log-shrink | 20 | 20 | 0 | 0 | 13.55 |",
    displayValue: "20 / 20 detected · 0 missed · 0 false positives",
    sourceFile: "docs/EVALUATION.md",
  },
  evalDetectedLatencyMax: {
    id: "evalDetectedLatencyMax",
    exactMatchInDoc: "| backdate | 20 | 20 | 0 | 0 | 31.61 |",
    displayValue: "13.55 ms – 31.61 ms median time-to-detect",
    sourceFile: "docs/EVALUATION.md",
  },
  evalForgeBlocked: {
    id: "evalForgeBlocked",
    exactMatchInDoc: "| forge-issuer (blocked) | 20 | 20 | 0 | 0 | 20.66 |",
    displayValue: "20 / 20 prevented at the log (20.66 ms)",
    sourceFile: "docs/EVALUATION.md",
  },
  evalCompromisedAccepted: {
    id: "evalCompromisedAccepted",
    exactMatchInDoc:
      "| compromised-key: accepted before revocation (expected limitation) | 20 | n/a (20/20 accepted) | n/a | 0 | 38.18 |",
    displayValue: "20/20 accepted before revocation (expected limitation)",
    sourceFile: "docs/EVALUATION.md",
  },
  evalCompromisedSuspect: {
    id: "evalCompromisedSuspect",
    exactMatchInDoc: "| compromised-key: suspect_window flagged | 20 | 20 | 0 | 0 | 38.18 |",
    displayValue: "20 / 20 suspect_window flagged · 20 / 20 post-revocation rejected · 20 / 20 colluding-log alerted (38.18 ms)",
    sourceFile: "docs/EVALUATION.md",
  },
  benchTreeBuild: {
    id: "benchTreeBuild",
    exactMatchInDoc: "| 100,000 appends total time | 0.125 s (801,208 entries/s) |",
    displayValue: "0.125 s (801,208 entries/s) for 100,000 synthetic entries",
    sourceFile: "docs/BENCHMARK.md",
  },
  benchProofLength: {
    id: "benchProofLength",
    exactMatchInDoc: "| Median proof length at 100,000 entries | 17 nodes (544 bytes) |",
    displayValue: "17 nodes (544 bytes) median proof length at 100,000 entries",
    sourceFile: "docs/BENCHMARK.md",
  },
  benchPythonVerify: {
    id: "benchPythonVerify",
    exactMatchInDoc: "| Python `verify_package` (full) | 0.1062 ms | YES |",
    displayValue: "0.1062 ms per proof (Python verify_package, target < 2,000 ms)",
    sourceFile: "docs/BENCHMARK.md",
  },
  benchTsVerify: {
    id: "benchTsVerify",
    exactMatchInDoc: "| TypeScript `verifyPackage` (Node) | 3.0427 ms | YES |",
    displayValue: "3.0427 ms per proof (TypeScript verifyPackage, target < 2,000 ms)",
    sourceFile: "docs/BENCHMARK.md",
  },
  benchLiveAppend: {
    id: "benchLiveAppend",
    exactMatchInDoc:
      "| Real `POST /log/append` (`CHECKPOINT_EVERY=1`, 500 appends) median / p95 | 1.25 ms / 1.61 ms |",
    displayValue: "1.25 ms median / 1.61 ms p95 (500 live POST /log/append calls)",
    sourceFile: "docs/BENCHMARK.md",
  },
  benchBulkAndStartup: {
    id: "benchBulkAndStartup",
    exactMatchInDoc:
      "| Startup integrity check (`verify_startup_integrity` over 100k rows) | 1.281 s |",
    displayValue: "0.211 s bulk DB load · 1.281 s startup integrity check",
    sourceFile: "docs/BENCHMARK.md",
  },
  benchBulkLoadRow: {
    id: "benchBulkLoadRow",
    exactMatchInDoc: "| 100,000-entry bulk DB load time (`CHECKPOINT_EVERY=1000`) | 0.211 s |",
    displayValue: "0.211 s",
    sourceFile: "docs/BENCHMARK.md",
  },
} as const satisfies Record<string, VerifiedFigure>;
