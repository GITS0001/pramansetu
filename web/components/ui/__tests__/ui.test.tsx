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
});
