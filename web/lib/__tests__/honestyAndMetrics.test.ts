import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { HOME_I18N, LANDING_I18N, SHELL_I18N, VERIFY_I18N } from "../i18n";
import { VERIFIED_FIGURES } from "../site";

const WEB_ROOT = path.resolve(__dirname, "../..");
const REPO_ROOT = path.resolve(WEB_ROOT, "..");

/**
 * Explicit forbidden words and phrases from the Pramansetu honesty rules.
 * - "secure" alone is forbidden (while "Security" as a section heading/nav label is allowed).
 * - "authentic" alone is forbidden (while "issuer authenticity" in the required blockchain caveat is allowed).
 * - "production-ready" / "production ready" is allowed ONLY in the FAQ question "Is this production ready?"
 *   and explicit negation ("not production-ready" / "not production ready").
 */
const FORBIDDEN_PATTERNS: Array<{ label: string; regex: RegExp; stripAllowed?: (s: string) => string }> = [
  {
    label: "secure / secured",
    regex: /\bsecured?\b/i,
    stripAllowed: (s) => s.replace(/\bnot\s+secured?\b/gi, ""),
  },
  { label: "unbreakable", regex: /\bunbreakable\b/i },
  { label: "tamper-proof", regex: /\btamper[-\s]?proof\b/i },
  {
    label: "production-ready",
    regex: /\bproduction[-\s]?ready\b/i,
    stripAllowed: (s) =>
      s
        .replace(/Is this production ready\?/g, "")
        .replace(/\bnot\s+production[-\s]?ready\b/gi, ""),
  },
  { label: "trusted by", regex: /\btrusted\s+by\b/i },
  { label: "official", regex: /\bofficial\b/i },
  { label: "authentic", regex: /\bauthentic\b/i },
  { label: "genuine / genuinely", regex: /\bgenuine(?:ly)?\b/i },
  { label: "guaranteed", regex: /\bguaranteed\b/i },
  { label: "government approved", regex: /\bgovernment[-\s]?approved\b/i },
];

function collectTsFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "__tests__") continue;
      out.push(...collectTsFiles(full));
    } else if (entry.isFile() && /\.(ts|tsx)$/.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

function collectUserVisibleStrings(val: unknown): string[] {
  if (typeof val === "string") return [val];
  if (Array.isArray(val)) return val.flatMap(collectUserVisibleStrings);
  if (val && typeof val === "object") {
    return Object.entries(val as Record<string, unknown>)
      .filter(([k]) => k !== "id" && k !== "figureKey" && k !== "href")
      .flatMap(([, v]) => collectUserVisibleStrings(v));
  }
  return [];
}

describe("Landing honesty copy lint & verified figures parity", () => {
  it("forbids hype/overclaim words in i18n.ts, site.ts, Navbar, Footer, landing components, and page.tsx", () => {
    const filesToCheck = [
      path.join(WEB_ROOT, "lib/i18n.ts"),
      path.join(WEB_ROOT, "lib/site.ts"),
      path.join(WEB_ROOT, "app/page.tsx"),
      path.join(WEB_ROOT, "components/Navbar.tsx"),
      path.join(WEB_ROOT, "components/Footer.tsx"),
      ...collectTsFiles(path.join(WEB_ROOT, "components/landing")),
    ];

    for (const filePath of filesToCheck) {
      const raw = fs.readFileSync(filePath, "utf-8");
      // Strip single-line and block comments so guardrail docstrings do not self-trigger
      const withoutComments = raw
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/^\s*\/\/.*$/gm, "");

      const rel = path.relative(REPO_ROOT, filePath);
      for (const rule of FORBIDDEN_PATTERNS) {
        const cleaned = rule.stripAllowed ? rule.stripAllowed(withoutComments) : withoutComments;
        const match = cleaned.match(rule.regex);
        expect(
          match,
          `Forbidden phrase (${rule.label}) found in ${rel}: "${match?.[0] ?? ""}"`,
        ).toBeNull();
      }
    }
  });

  it("verifies every figure in VERIFIED_FIGURES matches its cited Markdown source verbatim", () => {
    const docCache = new Map<string, string>();

    for (const [key, fig] of Object.entries(VERIFIED_FIGURES)) {
      const docPath = path.join(REPO_ROOT, fig.sourceFile);
      expect(fs.existsSync(docPath), `Missing cited source file ${fig.sourceFile}`).toBe(true);
      if (!docCache.has(fig.sourceFile)) {
        docCache.set(fig.sourceFile, fs.readFileSync(docPath, "utf-8"));
      }
      const docContent = docCache.get(fig.sourceFile)!;

      expect(
        docContent.includes(fig.exactMatchInDoc),
        `VERIFIED_FIGURES.${key} exactMatchInDoc not found in ${fig.sourceFile}: "${fig.exactMatchInDoc}"`,
      ).toBe(true);

      // Every numeric token displayed in displayValue must exist in the cited source document
      const numericTokens = fig.displayValue.match(/\d+(?:[.,]\d+)?/g) ?? [];
      for (const num of numericTokens) {
        // Normalize comma-formatted target "2,000" -> check either "2,000" or "2000" in doc
        const present =
          docContent.includes(num) || docContent.includes(num.replace(/,/g, ""));
        expect(
          present,
          `Number "${num}" in VERIFIED_FIGURES.${key}.displayValue does not appear in ${fig.sourceFile}`,
        ).toBe(true);
      }
    }
  });

  it("keeps English, Hindi, and Marathi landing strings complete with Devanagari script in HI/MR", () => {
    for (const lang of ["hi", "mr"] as const) {
      expect(HOME_I18N[lang].draftNote).toBeTruthy();
      expect(VERIFY_I18N[lang].draftTranslationNote).toBeTruthy();

      const allStrings = [
        ...collectUserVisibleStrings(SHELL_I18N[lang]),
        ...collectUserVisibleStrings(HOME_I18N[lang]),
        ...collectUserVisibleStrings(LANDING_I18N[lang]),
      ];

      for (const s of allStrings) {
        expect(
          /[\u0900-\u097F]/.test(s),
          `Expected Devanagari characters in ${lang} translation string, got: "${s}"`,
        ).toBe(true);
      }
    }
  });
});
