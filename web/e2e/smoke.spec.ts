import fs from "node:fs";
import path from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const FIXTURE_PKG = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, "fixtures/proof_package.json"), "utf-8"),
) as Record<string, unknown>;
const FIXTURE_BUNDLE = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, "fixtures/trust_bundle.json"), "utf-8"),
) as Record<string, unknown>;

const ALL_ROUTES = [
  "/",
  "/how-it-works",
  "/log",
  "/verify",
  "/department",
  "/monitor",
  "/attack",
  "/tree",
];

async function expectNoSevereAxeViolations(page: Page, label: string) {
  const results = await new AxeBuilder({ page }).analyze();
  const severe = results.violations.filter(
    (v) => v.impact === "serious" || v.impact === "critical",
  );
  expect(severe, `Serious/critical axe violations on ${label}`).toEqual([]);
}

async function waitForDialogStable(page: Page) {
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  // Wait two animation frames so any layout/transition settles before axe reads computed styles
  await page.evaluate(
    () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))),
  );
}

async function assertVerifyState(
  page: Page,
  expectedState: "verified" | "caveat" | "failed",
  label: string,
) {
  const hero = page.locator("[data-verify-state]");
  await expect(hero, `${label}: expected verify hero to be visible`).toBeVisible();
  const actual = await hero.getAttribute("data-verify-state");
  if (actual !== expectedState) {
    const heroText = await hero.innerText();
    throw new Error(
      `${label}: expected data-verify-state="${expectedState}", got "${actual}".\nHero text:\n${heroText}`,
    );
  }
}

test.describe("Pramansetu browser smoke & accessibility tests", () => {
  for (const route of ALL_ROUTES) {
    test(`axe accessibility scan has zero serious/critical violations on ${route}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto(route, { waitUntil: "networkidle" });
      await expectNoSevereAxeViolations(page, `${route} (light)`);
    });
  }

  test("dark theme toggle, persistence, scrolled glass header, and axe scan across all routes", async ({
    page,
  }) => {
    test.setTimeout(60_000);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/", { waitUntil: "networkidle" });

    // Default light mode -> toggle to dark mode via navbar button
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await page.getByRole("button", { name: "Switch to dark theme" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await page.waitForTimeout(250);

    // Scroll down to trigger translucent frosted-glass sticky header and run axe in scrolled state
    await page.evaluate(() => window.scrollTo(0, 420));
    await expect(page.locator("header")).toHaveAttribute("data-scrolled", "true");
    await expectNoSevereAxeViolations(page, "/ (dark, scrolled glass header)");

    // Reload preserves dark theme from localStorage
    await page.reload({ waitUntil: "networkidle" });
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

    // Run axe across every route in dark theme (including /how-it-works, /log, and 404)
    for (const route of [
      "/how-it-works",
      "/log",
      "/verify",
      "/department",
      "/monitor",
      "/attack",
      "/tree",
      "/not-a-real-register-route",
    ]) {
      await page.goto(route, { waitUntil: "networkidle" });
      await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
      await expectNoSevereAxeViolations(page, `${route} (dark)`);
    }

    // Verify /log proof drawer opens on row/card click and passes axe (pick visible element across desktop/mobile)
    await page.goto("/log", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /Inspect/i }).first().click();
    await waitForDialogStable(page);
    await expectNoSevereAxeViolations(page, "/log (proof drawer, dark)");
    await page.keyboard.press("Escape");

    // Switch back to light theme and verify scrolled header passes axe in light theme too
    await page.goto("/", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Switch to light theme" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await page.waitForTimeout(250);
    await page.evaluate(() => window.scrollTo(0, 420));
    await expect(page.locator("header")).toHaveAttribute("data-scrolled", "true");
    await expectNoSevereAxeViolations(page, "/ (light, scrolled glass header)");
  });

  test("axe passes on open modals (History, Correct, Revoke, Reset) and Presenter mode", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });

    // Deterministic department record so History / Correct / Revoke modals always render
    await page.route("**/api/departments/revenue/records", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          dept: "revenue",
          records: [
            {
              dept: "revenue",
              ref: "revenue-e2e-fixture-1",
              version: 1,
              status: "active",
              record: { record_type: "income_certificate", certificate_no: "SYNTH-001" },
              log_index: 3,
              created_at: "2026-12-18T06:00:00Z",
            },
          ],
        }),
      }),
    );

    await page.goto("/department", { waitUntil: "networkidle" });

    for (const [btnName, modalLabel] of [
      ["History", "/department (History modal)"],
      ["Correct", "/department (Correct modal)"],
      ["Revoke", "/department (Revoke modal)"],
    ] as const) {
      await page.getByRole("button", { name: btnName }).first().click();
      await waitForDialogStable(page);
      await expectNoSevereAxeViolations(page, modalLabel);
      await page.keyboard.press("Escape");
      await expect(page.getByRole("dialog")).toBeHidden();
    }

    // Deterministic attack catalog so Presenter mode and Reset modal always render
    await page.route("**/api/attacks/catalog", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          attacks: [
            {
              id: "tamper",
              description: "Alter a stored department record directly.",
              expected_alert_kinds: ["RECORD_TAMPERED"],
            },
          ],
        }),
      }),
    );

    await page.goto("/attack", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Presenter mode" }).click();
    await expect(page.getByRole("button", { name: "Exit presenter mode" })).toBeVisible();
    await page.evaluate(
      () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))),
    );
    await expectNoSevereAxeViolations(page, "/attack (Presenter mode)");

    await page.getByRole("button", { name: "Reset demo" }).click();
    await waitForDialogStable(page);
    await expectNoSevereAxeViolations(page, "/attack (Reset modal)");
    await page.keyboard.press("Escape");
  });

  test("no horizontal scroll overflow at 360px mobile width across all routes", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    for (const route of ALL_ROUTES) {
      await page.goto(route, { waitUntil: "networkidle" });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      );
      expect(overflow, `Horizontal overflow on ${route} at 360px`).toBe(false);
    }
  });

  test("/verify outcomes: (a) green verified, (d) tampered record/salt/proof failed, (e) offline reload", async ({
    page,
    context,
  }) => {
    await context.route("**/trust.json", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(FIXTURE_BUNDLE),
      }),
    );

    await page.goto("/verify", { waitUntil: "networkidle" });
    // Ensure the Service Worker is active so offline reload is served from SW cache
    await page.evaluate(async () => {
      if ("serviceWorker" in navigator) {
        await navigator.serviceWorker.ready;
      }
    });
    await expect(page.getByText("A valid check confirms this record was logged in the public record log")).toBeVisible();
    await expect(page.getByText(/Local trusted list loaded/i)).toBeVisible();

    // Keyboard navigation reaches skip link
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Skip to main content" })).toBeFocused();

    // (a) Valid package + matching fixture bundle -> GREEN ("verified")
    await page.getByLabel(/Proof text/i).fill(JSON.stringify(FIXTURE_PKG));
    await page.getByRole("button", { name: "Check record now" }).click();
    await assertVerifyState(page, "verified", "(a) valid package + matching trust bundle");
    await expect(
      page.getByText("This record is in the log and has not changed since"),
    ).toBeVisible();

    // (d1) Tampered record -> RED ("failed")
    const tamperedRecord = structuredClone(FIXTURE_PKG) as { record: Record<string, unknown> };
    tamperedRecord.record.holder = "Tampered Holder";
    await page.getByLabel(/Proof text/i).fill(JSON.stringify(tamperedRecord));
    await page.getByRole("button", { name: "Check record now" }).click();
    await assertVerifyState(page, "failed", "(d1) tampered record");
    await expect(page.getByText(/record fingerprint does not match/i)).toBeVisible();

    // (d2) Tampered salt -> RED ("failed")
    const tamperedSalt = structuredClone(FIXTURE_PKG) as { salt: string };
    tamperedSalt.salt = "ff" + tamperedSalt.salt.slice(2);
    await page.getByLabel(/Proof text/i).fill(JSON.stringify(tamperedSalt));
    await page.getByRole("button", { name: "Check record now" }).click();
    await assertVerifyState(page, "failed", "(d2) tampered salt");
    await expect(page.getByText(/record fingerprint does not match/i)).toBeVisible();

    // (d3) Tampered proof node -> RED ("failed")
    const tamperedProof = structuredClone(FIXTURE_PKG) as { proof: string[] };
    tamperedProof.proof[0] = "00" + tamperedProof.proof[0].slice(2);
    await page.getByLabel(/Proof text/i).fill(JSON.stringify(tamperedProof));
    await page.getByRole("button", { name: "Check record now" }).click();
    await assertVerifyState(page, "failed", "(d3) tampered proof node");
    await expect(page.getByText(/proof that this record is in the log failed/i)).toBeVisible();

    // (e) Offline reload: service worker serves /verify, its /_next/static/* chunks, and cached trust.json
    await context.setOffline(true);
    await page.reload({ waitUntil: "load" });
    await expect(page.getByText(/You are offline\./i)).toBeVisible();
    await expect(page.getByText(/Local trusted list loaded/i)).toBeVisible();
    await page.getByLabel(/Proof text/i).fill(JSON.stringify(FIXTURE_PKG));
    await page.getByRole("button", { name: "Check record now" }).click();
    await assertVerifyState(page, "verified", "(e) offline reload with cached fixture bundle");
    await context.setOffline(false);
  });

  test("/verify outcomes: (b) valid package + NO trust bundle -> amber caveat", async ({ page }) => {
    await page.route("**/trust.json", (route) => route.fulfill({ status: 404, body: "" }));
    await page.goto("/verify", { waitUntil: "networkidle" });
    await expect(page.getByText(/No local trusted list loaded/i)).toBeVisible();

    await page.getByLabel(/Proof text/i).fill(JSON.stringify(FIXTURE_PKG));
    await page.getByRole("button", { name: "Check record now" }).click();
    await assertVerifyState(page, "caveat", "(b) valid package + no bundle");
    await expect(page.getByText(/not checked against a trusted list/i)).toBeVisible();
  });

  test("/verify outcomes: (c) valid package + bundle without issuer key -> amber caveat", async ({
    page,
  }) => {
    const bundleWithoutIssuer = {
      ...FIXTURE_BUNDLE,
      issuer_keys: {},
      issuer_pubs: {},
    };
    await page.route("**/trust.json", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(bundleWithoutIssuer),
      }),
    );
    await page.goto("/verify", { waitUntil: "networkidle" });
    await page.getByLabel(/Proof text/i).fill(JSON.stringify(FIXTURE_PKG));
    await page.getByRole("button", { name: "Check record now" }).click();
    await assertVerifyState(page, "caveat", "(c) valid package + bundle without issuer key");
    await expect(page.getByText(/not checked against a trusted list/i)).toBeVisible();
  });

  test("/verify print view hides pasted package, salt, and technical details, and Copy summary omits record/salt", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      const win = window as unknown as { __copiedText?: string };
      Object.defineProperty(navigator, "clipboard", {
        value: {
          writeText: async (text: string) => {
            win.__copiedText = text;
          },
        },
        configurable: true,
      });
    });

    await page.route("**/trust.json", (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify(FIXTURE_BUNDLE),
      }),
    );

    await page.goto("/verify", { waitUntil: "networkidle" });
    await page.getByLabel(/Proof text/i).fill(JSON.stringify(FIXTURE_PKG));
    await page.getByRole("button", { name: "Check record now" }).click();
    await assertVerifyState(page, "verified", "print & copy privacy check");

    // Copy summary must contain no record contents or salt
    await page.getByRole("button", { name: "Copy result summary" }).click();
    const copied = await page.evaluate(
      () => (window as unknown as { __copiedText?: string }).__copiedText || "",
    );
    expect(copied).toContain("Pramansetu Verification Summary");
    expect(copied).not.toContain("Asha Devi");
    expect(copied).not.toContain("REV-001");
    expect(copied).not.toContain("000102030405060708090a0b0c0d0e0f");

    // Emulate print media: textarea and technical details must be hidden; result + honesty + device line visible
    await page.emulateMedia({ media: "print" });
    await expect(page.locator("#proof-input")).toBeHidden();
    await expect(page.getByRole("button", { name: /View Technical Proof/i })).toBeHidden();
    await expect(page.locator("[data-verify-state='verified']")).toBeVisible();
    await expect(page.getByText("Log snapshot #2")).toBeVisible();
    await expect(page.getByText("Checked with Pramansetu on the viewer's device.")).toBeVisible();
    await expect(page.getByText(/A valid check confirms this record was logged/i)).toBeVisible();
    await page.emulateMedia({ media: "screen" });
  });

  test("/department renders >=280px QR that decodes back to the exact PSP1 payload", async ({
    page,
    request,
  }) => {
    const listResp = await request.get("/api/departments/revenue/records");
    test.skip(
      !listResp.ok(),
      `Backend departments service not running (HTTP ${listResp.status()}) — start backend to run live QR decode test`,
    );
    const listData = (await listResp.json()) as { records: Array<{ ref: string; status: string }> };
    const active = listData.records.find((r) => r.status === "active") || listData.records[0];
    expect(active?.ref).toBeTruthy();

    const qrResp = await request.get(
      `/api/departments/revenue/records/${encodeURIComponent(active.ref)}/qr-payload`,
    );
    expect(qrResp.ok()).toBe(true);
    const qrJson = (await qrResp.json()) as { payload: string; fits_in_qr: boolean };
    expect(qrJson.fits_in_qr).toBe(true);

    await page.goto("/department", { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Package" }).first().click();
    const qrImg = page.getByAltText("Scannable Pramansetu proof QR code");
    await expect(qrImg).toBeVisible();

    const box = await qrImg.boundingBox();
    expect(box).not.toBeNull();
    expect(Math.round(box!.width)).toBeGreaterThanOrEqual(280);
    expect(Math.round(box!.height)).toBeGreaterThanOrEqual(280);

    const jsQrCode = fs.readFileSync(
      path.resolve(__dirname, "../node_modules/jsqr/dist/jsQR.js"),
      "utf-8",
    );
    await page.addScriptTag({ content: jsQrCode });

    const decoded = await page.evaluate(async () => {
      const img = document.querySelector(
        'img[alt="Scannable Pramansetu proof QR code"]',
      ) as HTMLImageElement | null;
      if (!img) return null;
      if (!img.complete) {
        await new Promise((res) => {
          img.onload = () => res(true);
        });
      }
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth || 480;
      canvas.height = img.naturalHeight || 480;
      const ctx = canvas.getContext("2d");
      if (!ctx) return null;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const jsQR = (window as unknown as { jsQR: (d: Uint8ClampedArray, w: number, h: number) => { data: string } | null }).jsQR;
      return jsQR(data.data, data.width, data.height)?.data ?? null;
    });
    expect(decoded).toBe(qrJson.payload);
  });

  test("Hindi and Marathi render without horizontal overflow at 360px on /, /verify, /department", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    for (const route of ["/", "/verify", "/department"]) {
      await page.goto(route, { waitUntil: "networkidle" });
      for (const langLabel of ["हिन्दी", "मराठी"]) {
        await page
          .getByLabel("Choose language")
          .getByRole("button", { name: new RegExp(langLabel) })
          .click();
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
        );
        expect(overflow, `Overflow on ${route} in ${langLabel} at 360px`).toBe(false);
      }
    }
  });

  test("landing header, mobile menu, and navy footer pass axe and have zero overflow at 360/768/1280/1920 in EN/HI/MR", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/", { waitUntil: "networkidle" });

    for (const [lang, langLabel] of [
      ["en", "English"],
      ["hi", "हिन्दी"],
      ["mr", "मराठी"],
    ] as const) {
      await page
        .getByLabel("Choose language")
        .getByRole("button", { name: new RegExp(langLabel) })
        .click();
      await expectNoSevereAxeViolations(page, `/ (${lang})`);

      for (const width of [360, 768, 1280, 1920]) {
        await page.setViewportSize({ width, height: 800 });
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
        );
        expect(overflow, `Horizontal overflow on / at ${width}px in ${lang}`).toBe(false);
      }

      // Check mobile menu open state at 360px with axe
      await page.setViewportSize({ width: 360, height: 800 });
      const menuBtn = page.getByRole("button", { name: /Open navigation menu/i });
      await menuBtn.click();
      await expect(page.locator("#mobile-nav-panel")).toBeVisible();
      await expectNoSevereAxeViolations(page, `/ mobile menu open (${lang})`);
      await page.getByRole("button", { name: /Close navigation menu/i }).click();
      await expect(page.locator("#mobile-nav-panel")).toBeHidden();
    }
  });

  test("header section link 'FAQ' works from /verify and lands on /#faq with section in view", async ({
    page,
    viewport,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/verify", { waitUntil: "networkidle" });

    if (viewport && viewport.width < 1024) {
      await page.getByRole("button", { name: /Open navigation menu/i }).click();
      const mobileFaq = page.locator("#mobile-nav-panel").getByRole("link", { name: "FAQ" });
      await expect(mobileFaq).toHaveAttribute("href", "/#faq");
      await mobileFaq.click();
    } else {
      const desktopFaq = page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", {
        name: "FAQ",
      });
      await expect(desktopFaq).toHaveAttribute("href", "/#faq");
      await desktopFaq.click();
    }

    await expect(page).toHaveURL(/\/#faq$/);
    await expect(page.locator("#faq")).toBeInViewport();
  });

  test("scroll-reveal never hides content when JavaScript is disabled, without IntersectionObserver, or under print media", async ({
    browser,
    page,
  }) => {
    // 1. JavaScript disabled: SSR HTML renders all section headings with opacity 1 and no transform
    const noJsContext = await browser.newContext({ javaScriptEnabled: false });
    const noJsPage = await noJsContext.newPage();
    await noJsPage.goto("/", { waitUntil: "domcontentloaded" });
    await expect(
      noJsPage.getByRole("heading", { name: /Was this government record really issued/i }),
    ).toBeVisible();
    const noJsHeadings = noJsPage.locator("main h1, main h2");
    const headingCount = await noJsHeadings.count();
    expect(headingCount).toBeGreaterThanOrEqual(3);
    for (let i = 0; i < headingCount; i++) {
      await expect(noJsHeadings.nth(i)).toBeVisible();
    }
    await noJsContext.close();

    // 2. Without IntersectionObserver: all .ps-reveal blocks stay opacity 1, transform none
    const noIoContext = await browser.newContext();
    await noIoContext.addInitScript(() => {
      // @ts-expect-error intentional deletion to test fallback
      delete window.IntersectionObserver;
    });
    const noIoPage = await noIoContext.newPage();
    await noIoPage.goto("/", { waitUntil: "networkidle" });
    const noIoHidden = await noIoPage.evaluate(() =>
      Array.from(document.querySelectorAll(".ps-reveal")).some((el) => {
        const st = window.getComputedStyle(el);
        return st.opacity !== "1" || (st.transform !== "none" && st.transform !== "");
      }),
    );
    expect(noIoHidden).toBe(false);
    await noIoContext.close();

    // 3. Print media: no section or .ps-reveal element is hidden on "/"
    await page.goto("/", { waitUntil: "networkidle" });
    await page.emulateMedia({ media: "print" });
    const printCheck = await page.evaluate(() => {
      const sections = Array.from(document.querySelectorAll("main section"));
      const reveals = Array.from(document.querySelectorAll(".ps-reveal"));
      const hiddenSection = sections.find((el) => {
        const st = window.getComputedStyle(el);
        return st.display === "none" || st.visibility === "hidden" || st.opacity !== "1";
      });
      const hiddenReveal = reveals.find((el) => {
        const st = window.getComputedStyle(el);
        return (
          st.display === "none" ||
          st.visibility === "hidden" ||
          st.opacity !== "1" ||
          (st.transform !== "none" && st.transform !== "")
        );
      });
      return {
        sectionCount: sections.length,
        hasHiddenSection: Boolean(hiddenSection),
        hasHiddenReveal: Boolean(hiddenReveal),
      };
    });
    expect(printCheck.sectionCount).toBeGreaterThanOrEqual(3);
    expect(printCheck.hasHiddenSection).toBe(false);
    expect(printCheck.hasHiddenReveal).toBe(false);
    await page.emulateMedia({ media: "screen" });
  });

  test("all streamlined landing sections render with backend DOWN (0 API fetches, 0 JS errors), >=12px SVG labels at 360px, and open FAQ axe pass", async ({
    page,
  }) => {
    const jsConsoleErrors: string[] = [];
    const pageErrors: string[] = [];
    let apiRequests = 0;

    page.on("console", (msg) => {
      if (msg.type() !== "error") return;
      const txt = msg.text();
      if (txt.startsWith("Failed to load resource: net::ERR_FAILED")) return;
      jsConsoleErrors.push(txt);
    });
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await page.route("**/api/**", (route) => {
      apiRequests += 1;
      return route.abort("failed");
    });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto("/", { waitUntil: "networkidle" });

    // Zero /api/* network calls on landing page (LiveLogSection removed)
    expect(apiRequests).toBe(0);

    // All streamlined landing sections render while backend is completely down
    for (const sectionId of [
      "#hero",
      "#verification-preview",
      "#trust-strip",
      "#problem",
      "#features",
      "#security",
      "#mobile",
      "#faq",
    ]) {
      await expect(page.locator(sectionId)).toBeVisible();
    }

    expect(pageErrors).toEqual([]);
    expect(jsConsoleErrors).toEqual([]);

    // Comparison table & Interactive Phone UI render cleanly
    await expect(page.locator("text=Traditional records >> visible=true").first()).toBeVisible();
    await expect(page.getByText("Public proof. In your pocket.")).toBeVisible();

    // Open FAQ accordion item and run axe
    const firstFaqBtn = page.locator("#faq button[aria-expanded]").first();
    await firstFaqBtn.focus();
    await page.keyboard.press("Enter");
    await expect(firstFaqBtn).toHaveAttribute("aria-expanded", "true");
    await expectNoSevereAxeViolations(page, "/ with open FAQ and backend down");
  });

  test("keyboard navigation: skip link, nav tab order, anchor focus, and FAQ Enter/Space toggles", async ({
    page,
    viewport,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/", { waitUntil: "networkidle" });

    // 1. Skip link receives first Tab press, and next Tab reaches header brand link
    await page.keyboard.press("Tab");
    const skipLink = page.getByRole("link", { name: "Skip to main content" });
    await expect(skipLink).toBeFocused();

    await page.keyboard.press("Tab");
    await expect(page.locator("header a[href='/']").first()).toBeFocused();

    // 2. Activating skip link moves focus to #main-content; anchor link moves focus to #security (desktop)
    await skipLink.focus();
    await page.keyboard.press("Enter");
    await expect(page.locator("#main-content")).toBeFocused();

    if (!viewport || viewport.width >= 1024) {
      const securityNav = page
        .getByRole("navigation", { name: "Main navigation" })
        .getByRole("link", { name: "Security" });
      await securityNav.focus();
      await expect(securityNav).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(page.locator("#security")).toBeFocused();
      await expect(page.locator("#security")).toBeInViewport();
    }

    // 3. FAQ accordion toggles cleanly with both Enter and Space
    const faqBtn = page.locator("#faq button[aria-expanded]").first();
    await faqBtn.focus();
    await expect(faqBtn).toBeFocused();
    await expect(faqBtn).toHaveAttribute("aria-expanded", "false");

    await page.keyboard.press("Enter");
    await expect(faqBtn).toHaveAttribute("aria-expanded", "true");

    await page.keyboard.press("Space");
    await expect(faqBtn).toHaveAttribute("aria-expanded", "false");
  });

  test("language translator switches headings and persists across all routes in EN/HI/MR", async ({
    page,
  }) => {
    test.setTimeout(60_000);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/", { waitUntil: "networkidle" });

    for (const [lang, langLabel, expectedHiMr] of [
      ["hi", "हिन्दी", true],
      ["mr", "मराठी", true],
      ["en", "English", false],
    ] as const) {
      await page
        .getByLabel("Choose language")
        .getByRole("button", { name: new RegExp(langLabel) })
        .click();
      await expect(page.locator("html")).toHaveAttribute("lang", lang);

      for (const route of ALL_ROUTES) {
        await page.goto(route, { waitUntil: "networkidle" });
        await expect(page.locator("html")).toHaveAttribute("lang", lang);
        const h1Loc = page.locator("h1").first();
        if ((await h1Loc.count()) === 0 && route === "/attack") {
          continue;
        }
        const h1Text = (await h1Loc.innerText()).trim();
        if (expectedHiMr) {
          expect(h1Text, `Expected Devanagari h1 on ${route} in ${lang}, got "${h1Text}"`).toMatch(
            /[\u0900-\u097F]/,
          );
        } else {
          expect(h1Text, `Expected ASCII/English h1 on ${route} in en, got "${h1Text}"`).not.toMatch(
            /[\u0900-\u097F]/,
          );
        }
      }
    }
  });

  test("backend-down honesty: blocking /api/* shows banner, disables action buttons, and labels /log rows as Sample", async ({
    page,
  }) => {
    await page.route("**/api/**", (route) => route.abort());

    // /department
    await page.goto("/department", { waitUntil: "networkidle" });
    await expect(page.getByTestId("backend-unavailable-banner")).toBeVisible();
    await expect(page.locator('button[type="submit"]').first()).toBeDisabled();

    // /monitor
    await page.goto("/monitor", { waitUntil: "networkidle" });
    await expect(page.getByTestId("backend-unavailable-banner")).toBeVisible();
    await expect(page.getByRole("button", { name: /run poll/i }).first()).toBeDisabled();

    // /attack
    await page.goto("/attack", { waitUntil: "networkidle" });
    await expect(page.getByTestId("backend-unavailable-banner")).toBeVisible();
    await expect(page.getByRole("button", { name: /reset demo/i }).first()).toBeDisabled();

    // /log
    await page.goto("/log", { waitUntil: "networkidle" });
    await expect(page.getByTestId("backend-unavailable-banner")).toBeVisible();
    await expect(page.getByText(/Showing 8 of 18 sample entries/i)).toBeVisible();
  });
});
