import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { HOME_I18N, LANDING_I18N, SHELL_I18N, VERIFY_I18N } from "../i18n";
import { VERIFIED_FIGURES } from "../site";

const WEB_ROOT = path.resolve(__dirname, "../..");
const REPO_ROOT = path.resolve(WEB_ROOT, "..");

/**
 * Builds a true Devanagari word-boundary regex (since JS `\b` only recognizes ASCII `[A-Za-z0-9_]`).
 * Ensures characters in U+0900..U+097F (including matras/combining marks) do not precede or follow the term.
 */
function devanagariTerm(phrase: string): RegExp {
  return new RegExp(`(?<![\\u0900-\\u097F])${phrase}(?![\\u0900-\\u097F])`, "u");
}

/**
 * Explicit forbidden words and phrases across English, Hindi (hi), and Marathi (mr).
 *
 * English:
 *   secure/secured, unbreakable, tamper-proof, production-ready (except FAQ question & explicit negation),
 *   trusted by, official, authentic, genuine/genuinely, guaranteed, government approved.
 *
 * Hindi equivalents (for native-speaker confirmation):
 *   - secure: सुरक्षित
 *   - unbreakable: अभेद्य, अटूट
 *   - tamper-proof: छेड़छाड़-रोधी, छेड़छाड़-मुक्त, बदलाव-रोधी
 *   - production-ready: प्रोडक्शन के लिए तैयार, प्रोडक्शन-तैयार, उत्पादन के लिए तैयार
 *     (allowed only in FAQ question "क्या यह प्रोडक्शन के लिए तैयार है?" and negation "प्रोडक्शन के लिए तैयार नहीं है")
 *   - trusted / trusted by: विश्वसनीय, भरोसेमंद, द्वारा विश्वसनीय
 *     (allowed only for the technical verifier noun phrase "विश्वसनीय सूची" / "विश्वसनीय कुंजी सूची" = local trusted key list)
 *   - official: आधिकारिक, शासकीय
 *   - authentic: प्रामाणिक (distinct from "प्रामाणिकता" = authenticity)
 *   - genuine: असली, खरा
 *   - guaranteed: गारंटी, गारंटीशुदा
 *   - government approved: सरकार द्वारा अनुमोदित, सरकारी मान्यता प्राप्त, सरकार-मान्य
 *
 * Marathi equivalents (for native-speaker confirmation):
 *   - secure: सुरक्षित
 *   - unbreakable: अभेद्य, अटूट
 *   - tamper-proof: फेरफार-रोधी, फेरफार-मुक्त, बदल-रोधी
 *   - production-ready: प्रोडक्शनसाठी तयार, प्रोडक्शन-तयार, उत्पादनासाठी तयार
 *     (allowed only in FAQ question "हे प्रोडक्शनसाठी तयार आहे का?" and negation "प्रोडक्शनसाठी तयार नाही")
 *   - trusted / trusted by: विश्वासार्ह, यांचा विश्वास असलेले, कडून विश्वासार्ह
 *     (allowed only for the technical verifier noun phrase "विश्वासार्ह यादी" / "विश्वासार्ह किल्ली यादी" = local trusted key list)
 *   - official: अधिकृत, शासकीय
 *   - authentic / genuine: प्रामाणिक, अस्सल, खराखुरा
 *   - guaranteed: हमी, खात्रीशीर हमी, गॅरंटी
 *   - government approved: शासनमान्य, सरकारमान्य, शासनाने मान्यता दिलेले, सरकार-मान्य
 */
export const FORBIDDEN_PATTERNS: Array<{
  label: string;
  regex: RegExp;
  stripAllowed?: (s: string) => string;
}> = [
  // English rules
  {
    label: "EN: secure / secured",
    regex: /\bsecured?\b/i,
    stripAllowed: (s) => s.replace(/\bnot\s+secured?\b/gi, ""),
  },
  { label: "EN: unbreakable", regex: /\bunbreakable\b/i },
  { label: "EN: tamper-proof", regex: /\btamper[-\s]?proof\b/i },
  {
    label: "EN: production-ready",
    regex: /\bproduction[-\s]?ready\b/i,
    stripAllowed: (s) =>
      s
        .replace(/Is this production ready\?/g, "")
        .replace(/\bnot\s+production[-\s]?ready\b/gi, ""),
  },
  { label: "EN: trusted by", regex: /\btrusted\s+by\b/i },
  { label: "EN: official", regex: /\bofficial\b/i },
  { label: "EN: authentic", regex: /\bauthentic\b/i },
  { label: "EN: genuine / genuinely", regex: /\bgenuine(?:ly)?\b/i },
  { label: "EN: guaranteed", regex: /\bguaranteed\b/i },
  { label: "EN: government approved", regex: /\bgovernment[-\s]?approved\b/i },

  // Hindi & Marathi Devanagari rules
  { label: "HI/MR: सुरक्षित (secure)", regex: devanagariTerm("सुरक्षित") },
  { label: "HI/MR: अभेद्य / अटूट (unbreakable)", regex: devanagariTerm("(?:अभेद्य|अटूट)") },
  {
    label: "HI/MR: tamper-proof (छेड़छाड़-रोधी/मुक्त, फेरफार-रोधी/मुक्त)",
    regex: devanagariTerm("(?:छेड़छाड़-रोधी|छेड़छाड़-मुक्त|बदलाव-रोधी|फेरफार-रोधी|फेरफार-मुक्त|बदल-रोधी)"),
  },
  {
    label: "HI: production-ready (प्रोडक्शन के लिए तैयार)",
    regex: devanagariTerm("(?:प्रोडक्शन\\s+के\\s+लिए\\s+तैयार|प्रोडक्शन-तैयार|उत्पादन\\s+के\\s+लिए\\s+तैयार)"),
    stripAllowed: (s) =>
      s
        .replace(/क्या यह प्रोडक्शन के लिए तैयार है\?/g, "")
        .replace(/प्रोडक्शन के लिए तैयार नहीं है/g, ""),
  },
  {
    label: "MR: production-ready (प्रोडक्शनसाठी तयार)",
    regex: devanagariTerm("(?:प्रोडक्शनसाठी\\s+तयार|प्रोडक्शन-तयार|उत्पादनासाठी\\s+तयार)"),
    stripAllowed: (s) =>
      s
        .replace(/हे प्रोडक्शनसाठी तयार आहे का\?/g, "")
        .replace(/प्रोडक्शनसाठी तयार नाही/g, ""),
  },
  {
    label: "HI: trusted / trustworthy (विश्वसनीय / भरोसेमंद)",
    regex: devanagariTerm("(?:विश्वसनीय|भरोसेमंद)"),
    stripAllowed: (s) => s.replace(/विश्वसनीय\s+(?:कुंजी\s+)?सूची/g, ""),
  },
  {
    label: "MR: trusted / trustworthy (विश्वासार्ह)",
    regex: devanagariTerm("विश्वासार्ह"),
    stripAllowed: (s) => s.replace(/विश्वासार्ह\s+(?:किल्ली\s+)?यादी(?:शी|पेक्षा)?/g, ""),
  },
  {
    label: "HI/MR: official (आधिकारिक / अधिकृत / शासकीय)",
    regex: devanagariTerm("(?:आधिकारिक|अधिकृत|शासकीय)"),
  },
  {
    label: "HI/MR: authentic / genuine (प्रामाणिक / असली / अस्सल / खराखुरा)",
    regex: devanagariTerm("(?:प्रामाणिक|असली|अस्सल|खराखुरा)"),
  },
  {
    label: "HI/MR: guaranteed (गारंटी / गारंटीशुदा / हमी / गॅरंटी)",
    regex: devanagariTerm("(?:गारंटी|गारंटीशुदा|हमी|गॅरंटी)"),
  },
  {
    label: "HI/MR: government approved (सरकार द्वारा अनुमोदित / शासनमान्य / सरकारमान्य)",
    regex: devanagariTerm(
      "(?:सरकार\\s+द्वारा\\s+अनुमोदित|सरकारी\\s+मान्यता\\s+प्राप्त|सरकार-मान्य|शासनमान्य|सरकारमान्य|शासनाने\\s+मान्यता\\s+दिलेले)",
    ),
  },
];

function findViolation(text: string): string | null {
  for (const rule of FORBIDDEN_PATTERNS) {
    const cleaned = rule.stripAllowed ? rule.stripAllowed(text) : text;
    const match = cleaned.match(rule.regex);
    if (match) {
      return `${rule.label}: "${match[0]}"`;
    }
  }
  return null;
}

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
  it("forbids hype/overclaim words across EN, HI, and MR in i18n.ts, site.ts, Navbar, Footer, landing components, and page.tsx", () => {
    const filesToCheck = [
      path.join(WEB_ROOT, "lib/i18n.ts"),
      path.join(WEB_ROOT, "lib/site.ts"),
      path.join(WEB_ROOT, "app/page.tsx"),
      path.join(WEB_ROOT, "app/how-it-works/page.tsx"),
      path.join(WEB_ROOT, "app/log/page.tsx"),
      path.join(WEB_ROOT, "app/not-found.tsx"),
      path.join(WEB_ROOT, "components/Navbar.tsx"),
      path.join(WEB_ROOT, "components/Footer.tsx"),
      path.join(WEB_ROOT, "components/ThemeProvider.tsx"),
      ...collectTsFiles(path.join(WEB_ROOT, "components/landing")),
      ...collectTsFiles(path.join(WEB_ROOT, "src")),
    ];

    for (const filePath of filesToCheck) {
      const raw = fs.readFileSync(filePath, "utf-8");
      const withoutComments = raw
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/^\s*\/\/.*$/gm, "");

      const rel = path.relative(REPO_ROOT, filePath);
      const violation = findViolation(withoutComments);
      expect(violation, `Forbidden phrase found in ${rel} -> ${violation}`).toBeNull();
    }
  });

  it("positively catches forbidden English, Hindi, and Marathi hype claims (negative self-test)", () => {
    const forbiddenSamples = [
      "This platform is tamper-proof and unbreakable.",
      "यह प्रणाली पूर्णतः सुरक्षित और अभेद्य है।",
      "यह आधिकारिक और सरकार द्वारा अनुमोदित रिकॉर्ड है।",
      "हा रेकॉर्ड शासनमान्य, अधिकृत आणि अस्सल आहे.",
      "याची पूर्ण हमी आणि गारंटी दिली जाते.",
      "यह उत्पाद प्रोडक्शन के लिए तैयार है।",
      "हे उत्पादन प्रोडक्शनसाठी तयार आहे.",
    ];
    for (const sample of forbiddenSamples) {
      expect(findViolation(sample), `Expected linter to reject: "${sample}"`).not.toBeNull();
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

      const numericTokens = fig.displayValue.match(/\d+(?:[.,]\d+)?/g) ?? [];
      for (const num of numericTokens) {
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
