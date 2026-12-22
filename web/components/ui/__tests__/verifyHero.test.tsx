import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { VerifyResultHero, classifyVerifyOutcome } from "../../VerifyResultHero";
import type { VerifyResult } from "@/lib/verify";

function makeBaseResult(overrides: Partial<VerifyResult> = {}): VerifyResult {
  return {
    valid: true,
    checks: {
      commitment: true,
      entry_structure: true,
      issuer_sig: true,
      checkpoint_sig: true,
      index_bounds: true,
      inclusion_proof: true,
      keys_trusted: true,
      witness_quorum: null,
    },
    keys_verified: true,
    key_status: "active_at_log_index",
    key_history_outdated: false,
    witness_quorum_detail: undefined,
    honesty_statement: "test",
    key_status_notes: [],
    errors: [],
    ...overrides,
  };
}

describe("VerifyResultHero three-state classification and rendering", () => {
  it("renders green Verified hero only when all checks pass and key is active against trusted bundle", () => {
    const res = makeBaseResult();
    expect(classifyVerifyOutcome(res, true).state).toBe("verified");
    const html = renderToStaticMarkup(
      <VerifyResultHero
        result={res}
        hasTrustBundle={true}
        snapshotSize={18}
        snapshotTime="2026-12-18T06:00:00Z"
        lang="en"
      />,
    );
    expect(html).toContain('data-verify-state="verified"');
    expect(html).toContain("This record is in the log and has not changed since");
    expect(html).toContain("Log snapshot #18");
    expect(html).toContain("2026-12-18T06:00:00Z");
    expect(html.toLowerCase()).not.toContain("authentic");
    expect(html.toLowerCase()).not.toContain("genuine");
  });

  it("renders amber Caveat hero (never green) for unknown keys, outdated key history, suspect_window, or missing bundle", () => {
    const cases: Array<[VerifyResult, boolean, string]> = [
      [makeBaseResult({ keys_verified: false, key_status: "unknown", checks: { ...makeBaseResult().checks, keys_trusted: null } }), false, "trusted list"],
      [makeBaseResult({ key_status: "unknown" }), true, "indexed trusted list"],
      [makeBaseResult({ key_status: "suspect_window" }), true, "key-compromise window"],
      [makeBaseResult({ key_history_outdated: true }), true, "outdated"],
      [makeBaseResult({ valid: false, checks: { ...makeBaseResult().checks, witness_quorum: false }, witness_quorum_detail: { valid: 0, threshold: 2 } }), true, "witness quorum"],
      [makeBaseResult({ valid: false, keys_verified: false, key_status: "unknown", checks: { ...makeBaseResult().checks, keys_trusted: false }, errors: ["entry.key_id rev-k1 not in trustedIssuerPubs"] }), true, "trusted list"],
    ];

    for (const [res, hasBundle, expectedText] of cases) {
      expect(classifyVerifyOutcome(res, hasBundle).state).toBe("caveat");
      const html = renderToStaticMarkup(
        <VerifyResultHero
          result={res}
          hasTrustBundle={hasBundle}
          snapshotSize={25}
          snapshotTime="2026-12-18T06:10:00Z"
          lang="en"
        />,
      );
      expect(html).toContain('data-verify-state="caveat"');
      expect(html).toContain("bg-[var(--status-warning-bg)]");
      expect(html).not.toContain("bg-[var(--status-success-bg)]");
      expect(html).toContain(expectedText);
      expect(html).toContain("Log snapshot #25");
    }
  });

  it("renders red Could not confirm hero when any base check fails", () => {
    const res = makeBaseResult({
      valid: false,
      checks: { ...makeBaseResult().checks, commitment: false },
    });
    expect(classifyVerifyOutcome(res, true).state).toBe("failed");
    const html = renderToStaticMarkup(
      <VerifyResultHero
        result={res}
        hasTrustBundle={true}
        snapshotSize={18}
        snapshotTime="2026-12-18T06:00:00Z"
        lang="en"
      />,
    );
    expect(html).toContain('data-verify-state="failed"');
    expect(html).toContain('role="alert"');
    expect(html).toContain("We could not confirm this record");
    expect(html).toContain("record fingerprint does not match");
    expect(html).toContain("Next step:");
  });
});
