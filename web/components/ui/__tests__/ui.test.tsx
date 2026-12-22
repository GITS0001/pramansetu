import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Button } from "../Button";
import { Callout } from "../Callout";
import { Disclosure } from "../Disclosure";
import { EmptyState } from "../EmptyState";
import { StatusPill } from "../StatusPill";
import { Stepper } from "../Stepper";
import { ResponsiveTable } from "../Table";
import {
  Accordion,
  DiagramWrapper,
  HeroSection,
  Section,
  SectionHeading,
  SystemArchitectureDiagram,
  TeamSection,
} from "../../landing";
import { HOME_I18N, LANDING_I18N } from "@/lib/i18n";

describe("Pramansetu UI component library", () => {
  it("renders StatusPill with icon SVG and text for every tone (never colour alone)", () => {
    for (const tone of ["success", "warning", "danger", "info", "neutral"] as const) {
      const html = renderToStaticMarkup(<StatusPill tone={tone}>Status {tone}</StatusPill>);
      expect(html).toContain(`Status ${tone}`);
      expect(html).toContain("rounded-full");
      if (tone !== "neutral") {
        expect(html).toContain("<svg");
      }
    }
  });

  it("renders Disclosure closed by default and open when defaultOpen is true", () => {
    const closed = renderToStaticMarkup(
      <Disclosure label="Show technical details">
        <p>SHA-256 fingerprint details</p>
      </Disclosure>,
    );
    expect(closed).toContain("Show technical details");
    expect(closed).toContain('aria-expanded="false"');
    expect(closed).not.toContain("SHA-256 fingerprint details");

    const opened = renderToStaticMarkup(
      <Disclosure label="Show technical details" hideLabel="Hide technical details" defaultOpen>
        <p>SHA-256 fingerprint details</p>
      </Disclosure>,
    );
    expect(opened).toContain("Hide technical details");
    expect(opened).toContain('aria-expanded="true"');
    expect(opened).toContain("SHA-256 fingerprint details");
  });

  it("renders Button with accessible loading state and 44px touch target", () => {
    const html = renderToStaticMarkup(
      <Button loading loadingText="Checking...">
        Verify
      </Button>,
    );
    expect(html).toContain("Checking...");
    expect(html).toContain('aria-busy="true"');
    expect(html).toContain("disabled");
    expect(html).toContain("min-h-[44px]");
  });

  it("renders Callout with semantic roles", () => {
    const danger = renderToStaticMarkup(
      <Callout tone="danger" title="Alert">
        Something failed
      </Callout>,
    );
    expect(danger).toContain('role="alert"');
    expect(danger).toContain("Something failed");

    const info = renderToStaticMarkup(<Callout tone="info">Calm notice</Callout>);
    expect(info).toContain('role="note"');
  });

  it("renders Stepper with aria-current on the active step", () => {
    const html = renderToStaticMarkup(
      <Stepper
        currentIndex={1}
        steps={[{ label: "Issue" }, { label: "Verify" }, { label: "Attack" }]}
      />,
    );
    expect(html).toContain('aria-current="step"');
    expect(html).toContain("Verify");
  });

  it("renders EmptyState and ResponsiveTable mobile + desktop markup", () => {
    const empty = renderToStaticMarkup(
      <EmptyState title="No alerts" description="All checks passed." />,
    );
    expect(empty).toContain("No alerts");

    const table = renderToStaticMarkup(
      <ResponsiveTable
        caption="Recent entries"
        rows={[{ id: "1", label: "revenue" }]}
        rowKey={(r) => r.id}
        columns={[{ key: "label", header: "Department", render: (r) => r.label }]}
      />,
    );
    expect(table).toContain("Recent entries");
    expect(table).toContain("Department");
    expect(table).toContain("revenue");
  });

  it("renders landing Section, SectionHeading, Accordion, and DiagramWrapper with accessible semantics", () => {
    const secHtml = renderToStaticMarkup(
      <Section id="security" variant="navy" ariaLabelledby="security-heading" merklePattern>
        <SectionHeading
          id="security-heading"
          eyebrow="Security model in brief"
          title="Threat boundaries"
          lead="Transparency and detection."
          onNavy
        />
      </Section>,
    );
    expect(secHtml).toContain('id="security"');
    expect(secHtml).toContain('aria-labelledby="security-heading"');
    expect(secHtml).toContain("bg-[var(--bg-contrast)]");
    expect(secHtml).toContain("Threat boundaries");

    const accClosed = renderToStaticMarkup(
      <Accordion
        items={[
          { id: "q1", question: "Why not blockchain?", answer: "Merkle log suffices." },
          { id: "q2", question: "Does it work offline?", answer: "Yes, after one visit." },
        ]}
        defaultOpenId="q2"
      />,
    );
    expect(accClosed).toContain('aria-expanded="false"');
    expect(accClosed).toContain('aria-expanded="true"');
    expect(accClosed).toContain("Yes, after one visit.");

    const diagHtml = renderToStaticMarkup(
      <DiagramWrapper
        ariaLabel="System diagram"
        textAlternativeLabel="Read description"
        textAlternativeItems={["Step one", "Step two"]}
      >
        <svg viewBox="0 0 100 40" />
      </DiagramWrapper>,
    );
    expect(diagHtml).toContain('role="region"');
    expect(diagHtml).toContain('tabindex="0"');
    expect(diagHtml).toContain("Read description");
  });

  it("renders HeroSection tertiary demo video link ONLY when demoVideoUrl is non-empty, keeping prototype caption in both states", () => {
    const withoutVideo = renderToStaticMarkup(
      <HeroSection copy={HOME_I18N.en} demoVideoUrl="" />,
    );
    expect(withoutVideo).not.toContain("Watch the 4-minute demo");
    expect(withoutVideo).toContain("Prototype on synthetic data.");
    expect(withoutVideo).toContain("Verify a record");

    const withVideo = renderToStaticMarkup(
      <HeroSection copy={HOME_I18N.en} demoVideoUrl="https://example.org/demo-4min" />,
    );
    expect(withVideo).toContain("Watch the 4-minute demo");
    expect(withVideo).toContain('href="https://example.org/demo-4min"');
    expect(withVideo).toContain("Prototype on synthetic data.");
  });

  it("renders SystemArchitectureDiagram with all five components, audit channel label, and keyboard-scrollable wrapper", () => {
    const html = renderToStaticMarkup(
      <SystemArchitectureDiagram diagram={LANDING_I18N.en.diagram} />,
    );
    expect(html).toContain("1. Departments");
    expect(html).toContain("2. Trust Log");
    expect(html).toContain("3. Monitor");
    expect(html).toContain("4. Witnesses (w1, w2)");
    expect(html).toContain("5. Citizen Verifier");
    expect(html).toContain("Audit channel (/audit/export)");
    expect(html).toContain('tabindex="0"');
  });

  it("renders TeamSection member cards only when members array is non-empty", () => {
    const emptyHtml = renderToStaticMarkup(
      <TeamSection team={LANDING_I18N.en.team} members={[]} />,
    );
    expect(emptyHtml).toContain("Team Xcaliber");
    expect(emptyHtml).not.toContain("Team members");

    const populatedHtml = renderToStaticMarkup(
      <TeamSection
        team={LANDING_I18N.en.team}
        members={[{ name: "Asha Tester", role: "Cryptography" }]}
      />,
    );
    expect(populatedHtml).toContain("Team members");
    expect(populatedHtml).toContain("Asha Tester");
    expect(populatedHtml).toContain("Cryptography");
  });
});
