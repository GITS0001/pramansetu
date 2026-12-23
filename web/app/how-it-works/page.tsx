import React from "react";
import { PramansetuFlowchart } from "@/components/PramansetuFlowchart";
import { RegisterButton, Stamp, StepCard } from "@/src/components";

const GLOSSARY = [
  {
    term: "Hash (record fingerprint)",
    plain:
      "A fixed 64-character summary produced from a record and a random secret salt. Changing even one digit of the record produces a completely different hash, while the hash alone reveals none of the citizen's private details.",
  },
  {
    term: "Append-only log & log head",
    plain:
      "A public register where new record hashes can only be added at the end. Every time the log updates, it signs a 'log head' — a single root hash summarizing the entire history up to that moment.",
  },
  {
    term: "Merkle inclusion proof",
    plain:
      "A short list of partner hashes from the tree that lets your phone or laptop recompute the signed log head from your record alone, without downloading the rest of the database.",
  },
  {
    term: "Independent monitor & witnesses",
    plain:
      "Separate watchdog services that store earlier log heads and co-sign consistent updates. If anyone tries to rewrite an old record or show two different histories, the mismatch becomes public cryptographic evidence.",
  },
] as const;

export default function HowItWorksPage() {
  return (
    <div className="space-y-12">
      {/* Header */}
      <header className="space-y-4 border-b border-[var(--line)] pb-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-semibold text-[var(--accent-ink)] border-l-2 border-[var(--accent)] pl-3">
            Plain-language guide · Bharat Trust Log
          </p>
          <Stamp label="PUBLIC REGISTER" />
        </div>
        <h1 className="font-serif-heading text-3xl sm:text-5xl font-bold text-[var(--ink)] leading-tight">
          How Pramansetu makes tampering visible
        </h1>
        <p className="text-base sm:text-lg text-[var(--text-secondary)] prose-measure leading-[1.6]">
          Today, most government portals ask you to trust whatever their database currently returns. Pramansetu borrows the idea behind Certificate Transparency: every issued record leaves a permanent, privacy-safe fingerprint in an open register that nobody can quietly edit later.
        </p>
      </header>

      {/* Interactive end-to-end flowchart */}
      <section aria-labelledby="flowchart-title" className="space-y-4">
        <div className="space-y-2">
          <h2 id="flowchart-title" className="font-serif-heading text-2xl sm:text-3xl font-bold text-[var(--ink)]">
            End-to-end flowchart: how Pramansetu works
          </h2>
          <p className="text-base text-[var(--text-secondary)] prose-measure">
            Follow a single record from the issuing department to a citizen&apos;s device. Toggle between the normal path and a tampering attempt to see exactly where fraud gets caught.
          </p>
        </div>
        <PramansetuFlowchart />
      </section>

      {/* 3 sequence steps */}
      <section aria-labelledby="three-steps-title" className="space-y-5">
        <h2 id="three-steps-title" className="font-serif-heading text-2xl sm:text-3xl font-bold text-[var(--ink)]">
          Three steps from office desk to citizen check
        </h2>
        <ol className="grid grid-cols-1 min-[820px]:grid-cols-3 gap-5">
          <StepCard
            stepNumber={1}
            title="Publish a salted hash"
            description="The issuing office combines the record with a random salt, computes its SHA-256 hash, signs that hash with its registered Ed25519 key, and hands the citizen the record plus proof package."
          />
          <StepCard
            stepNumber={2}
            title="Seal into the Merkle tree"
            description="The public log appends the signed hash as a new leaf in a binary hash tree and publishes a signed log head. Independent witnesses verify that the new tree cleanly extends yesterday's tree."
          />
          <StepCard
            stepNumber={3}
            title="Verify anywhere, even offline"
            description="A citizen, journalist, or auditor checks the short inclusion proof against the signed log head in milliseconds — confirming the record existed at that snapshot and has not changed since."
          />
        </ol>
      </section>

      {/* Simple inline-SVG Merkle tree diagram */}
      <section aria-labelledby="merkle-explainer-title" className="space-y-4">
        <div className="space-y-2">
          <h2 id="merkle-explainer-title" className="font-serif-heading text-2xl sm:text-3xl font-bold text-[var(--ink)]">
            Inside a Merkle inclusion proof
          </h2>
          <p className="text-base text-[var(--text-secondary)] prose-measure">
            To verify <strong>Entry #0017 (Land record · Pune)</strong>, your browser does not need entries #0014, #0015, or #0016 in full. It only combines your record hash with two highlighted sibling hashes along the path up to the signed log head.
          </p>
        </div>

        <figure className="space-y-3">
          <div
            tabIndex={0}
            role="region"
            aria-label="Merkle tree diagram showing a record, its sibling proof path, and the public log head"
            className="w-full overflow-x-auto rounded-2xl border border-[var(--line)] ps-offset-shadow bg-[var(--panel)] p-4 sm:p-6"
          >
            <svg
              viewBox="0 0 740 310"
              role="img"
              aria-label="Binary hash tree connecting Entry #0017 and two proof hashes up to Log Head #0018"
              className="min-w-[660px] w-full h-auto block font-sans"
            >
              {/* Connector lines */}
              <line x1="200" y1="146" x2="370" y2="68" stroke="var(--diag-amber)" strokeWidth="2" strokeDasharray="5 3" />
              <line x1="540" y1="146" x2="370" y2="68" stroke="var(--diag-accent)" strokeWidth="2.5" />

              <line x1="115" y1="242" x2="200" y2="186" stroke="var(--line-strong)" strokeWidth="1.5" />
              <line x1="285" y1="242" x2="200" y2="186" stroke="var(--line-strong)" strokeWidth="1.5" />
              <line x1="455" y1="242" x2="540" y2="186" stroke="var(--diag-amber)" strokeWidth="2" strokeDasharray="5 3" />
              <line x1="625" y1="242" x2="540" y2="186" stroke="var(--diag-accent)" strokeWidth="2.5" />

              {/* Top: Signed Log Head */}
              <rect
                x="240"
                y="18"
                width="260"
                height="52"
                rx="2"
                fill="var(--diag-node-bg)"
                stroke="var(--diag-stroke)"
                strokeWidth="2"
              />
              <text x="370" y="39" textAnchor="middle" fill="var(--ink)" fontSize="13.5" fontWeight="700">
                Public Log Head (#0018 · Signed)
              </text>
              <text x="370" y="57" textAnchor="middle" fill="var(--muted)" fontSize="11.5" fontFamily="monospace">
                root: 9de329c9…29deedeb
              </text>

              {/* Level 1 Left: Proof Hash 2 (Sibling branch) */}
              <rect
                x="105"
                y="142"
                width="190"
                height="46"
                rx="2"
                fill="var(--status-warning-bg)"
                stroke="var(--diag-amber)"
                strokeWidth="2"
              />
              <text x="200" y="162" textAnchor="middle" fill="var(--status-warning-text)" fontSize="12.5" fontWeight="700">
                Proof sibling #2 (supplied)
              </text>
              <text x="200" y="178" textAnchor="middle" fill="var(--status-warning-text)" fontSize="11" fontFamily="monospace">
                46f94c0d…81d26e44
              </text>

              {/* Level 1 Right: Computed Parent */}
              <rect
                x="445"
                y="142"
                width="190"
                height="46"
                rx="2"
                fill="var(--verified-bg)"
                stroke="var(--verified-border)"
                strokeWidth="2"
              />
              <text x="540" y="162" textAnchor="middle" fill="var(--verified)" fontSize="12.5" fontWeight="700">
                Computed branch hash
              </text>
              <text x="540" y="178" textAnchor="middle" fill="var(--verified)" fontSize="11" fontFamily="monospace">
                hash(#0016 + #0017)
              </text>

              {/* Leaf 1 */}
              <rect x="40" y="242" width="150" height="46" rx="2" fill="var(--diag-node-alt)" stroke="var(--line-strong)" strokeWidth="1.25" />
              <text x="115" y="262" textAnchor="middle" fill="var(--ink)" fontSize="12" fontWeight="600">
                Entry #0014
              </text>
              <text x="115" y="278" textAnchor="middle" fill="var(--muted)" fontSize="10.5">
                Not needed to check #17
              </text>

              {/* Leaf 2 */}
              <rect x="210" y="242" width="150" height="46" rx="2" fill="var(--diag-node-alt)" stroke="var(--line-strong)" strokeWidth="1.25" />
              <text x="285" y="262" textAnchor="middle" fill="var(--ink)" fontSize="12" fontWeight="600">
                Entry #0015
              </text>
              <text x="285" y="278" textAnchor="middle" fill="var(--muted)" fontSize="10.5">
                Not needed to check #17
              </text>

              {/* Leaf 3: Proof Sibling #1 */}
              <rect
                x="380"
                y="242"
                width="150"
                height="46"
                rx="2"
                fill="var(--status-warning-bg)"
                stroke="var(--diag-amber)"
                strokeWidth="2"
              />
              <text x="455" y="262" textAnchor="middle" fill="var(--status-warning-text)" fontSize="12" fontWeight="700">
                Proof sibling #1
              </text>
              <text x="455" y="278" textAnchor="middle" fill="var(--status-warning-text)" fontSize="10.5" fontFamily="monospace">
                843e95a6…0017fe12
              </text>

              {/* Leaf 4: Your Record */}
              <rect
                x="550"
                y="242"
                width="150"
                height="46"
                rx="2"
                fill="var(--verified-bg)"
                stroke="var(--diag-accent)"
                strokeWidth="2.25"
              />
              <text x="625" y="262" textAnchor="middle" fill="var(--verified)" fontSize="12.5" fontWeight="700">
                Your Record (#0017)
              </text>
              <text x="625" y="278" textAnchor="middle" fill="var(--verified)" fontSize="10.5" fontFamily="monospace">
                a80bf5a9…cb959d91
              </text>
            </svg>
          </div>
          <figcaption className="text-xs sm:text-sm text-[var(--muted)]">
            Green boxes show your record and the hashes your browser computes; warm amber boxes show the two sibling hashes supplied in the inclusion proof.
          </figcaption>
        </figure>
      </section>

      {/* Plain-language glossary */}
      <section aria-labelledby="glossary-title" className="space-y-5">
        <h2 id="glossary-title" className="font-serif-heading text-2xl sm:text-3xl font-bold text-[var(--ink)]">
          Plain-language glossary
        </h2>
        <dl className="grid grid-cols-1 min-[820px]:grid-cols-2 gap-5">
          {GLOSSARY.map((item) => (
            <div
              key={item.term}
              className="rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-5 sm:p-6 space-y-2 shadow-[var(--shadow-card)]"
            >
              <dt className="text-lg font-bold text-[var(--ink)]">{item.term}</dt>
              <dd className="text-sm sm:text-base text-[var(--text-secondary)] leading-[1.6]">{item.plain}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Honest boundary note + CTAs */}
      <section className="rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-6 sm:p-8 flex flex-wrap items-center justify-between gap-6 shadow-[var(--shadow-card)]">
        <div className="space-y-2 prose-measure">
          <h2 className="font-serif-heading text-2xl font-bold text-[var(--ink)]">
            Try verifying a record or exploring the register
          </h2>
          <p className="text-base text-[var(--text-secondary)]">
            Remember: a valid proof confirms that a record was logged at a specific snapshot and never altered afterward — it does not prove that the statement written inside the record is factually true.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <RegisterButton href="/verify" variant="primary">
            Verify a record
          </RegisterButton>
          <RegisterButton href="/log" variant="ghost">
            Open log explorer
          </RegisterButton>
        </div>
      </section>
    </div>
  );
}
