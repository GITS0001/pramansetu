import { describe, expect, it } from "vitest";
import { classifyVerifyOutcome } from "@/components/VerifyResultHero";
import {
  COMMON_SHELL_I18N,
  HOW_IT_WORKS_I18N,
  LOG_EXPLORER_I18N,
  TREE_I18N,
  VERIFY_EXTRA_I18N,
} from "../i18nCommon";
import { ATTACK_I18N, DEPARTMENT_I18N, MONITOR_I18N } from "../i18nWorkspaces";
import type { VerifyResult } from "../verify";

const DEVANAGARI_RE = /[\u0900-\u097F]/;

describe("All-route i18n completeness (EN / HI / MR)", () => {
  it("provides distinct Hindi and Marathi Devanagari titles across all page dictionaries", () => {
    const dicts = [
      HOW_IT_WORKS_I18N,
      LOG_EXPLORER_I18N,
      TREE_I18N,
      DEPARTMENT_I18N,
      MONITOR_I18N,
      ATTACK_I18N,
    ];
    for (const dict of dicts) {
      expect(dict.en.title.length).toBeGreaterThan(3);
      expect(dict.hi.title).toMatch(DEVANAGARI_RE);
      expect(dict.mr.title).toMatch(DEVANAGARI_RE);
      expect(dict.hi.title).not.toBe(dict.en.title);
      expect(dict.mr.title).not.toBe(dict.en.title);
      const hiSub = "subtitle" in dict.hi ? dict.hi.subtitle : dict.hi.lead;
      const mrSub = "subtitle" in dict.mr ? dict.mr.subtitle : dict.mr.lead;
      expect(hiSub).toMatch(DEVANAGARI_RE);
      expect(mrSub).toMatch(DEVANAGARI_RE);
      expect(hiSub).not.toBe(mrSub);
    }

    expect(COMMON_SHELL_I18N.hi.skipToMain).toMatch(DEVANAGARI_RE);
    expect(COMMON_SHELL_I18N.mr.skipToMain).toMatch(DEVANAGARI_RE);
    expect(VERIFY_EXTRA_I18N.hi.cardTitle).toMatch(DEVANAGARI_RE);
    expect(VERIFY_EXTRA_I18N.mr.cardTitle).toMatch(DEVANAGARI_RE);
  });

  it("localizes VerifyResultHero classifyVerifyOutcome reasons in hi and mr", () => {
    const failedRes: VerifyResult = {
      valid: false,
      checks: {
        commitment: false,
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
      honesty_statement: "test",
      key_status_notes: [],
      errors: [],
    };

    const hi = classifyVerifyOutcome(failedRes, true, "hi");
    const mr = classifyVerifyOutcome(failedRes, true, "mr");
    expect(hi.state).toBe("failed");
    expect(mr.state).toBe("failed");
    expect(hi.reason).toMatch(DEVANAGARI_RE);
    expect(mr.reason).toMatch(DEVANAGARI_RE);
    expect(hi.nextStep).toMatch(DEVANAGARI_RE);
    expect(mr.nextStep).toMatch(DEVANAGARI_RE);
  });
});
