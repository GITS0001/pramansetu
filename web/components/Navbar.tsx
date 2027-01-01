"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SHELL_I18N, type Lang } from "@/lib/i18n";
import { useLanguage } from "./LanguageProvider";
import { ThemeToggle } from "./ThemeProvider";
import { BridgeMarkIcon, ChevronDownIcon, CloseIcon, MenuIcon, ShieldCheckIcon } from "./ui/Icons";

const LANG_OPTIONS: { value: Lang; label: string }[] = [
  { value: "en", label: "English" },
  { value: "hi", label: "हिन्दी" },
  { value: "mr", label: "मराठी" },
];

export function Navbar() {
  const pathname = usePathname();
  const { lang, setLang } = useLanguage();
  const t = SHELL_I18N[lang];
  const [mobileOpen, setMobileOpen] = useState(false);
  const [workspacesOpen, setWorkspacesOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeAnchor, setActiveAnchor] = useState<string>("");
  const headerRef = useRef<HTMLElement | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const isLanding = pathname === "/";

  const primaryPageLinks = [
    {
      href: "/",
      label: lang === "hi" ? "मुख्य" : lang === "mr" ? "मुख्यपृष्ठ" : "Home",
    },
    { href: "/how-it-works", label: t.navHowItWorks },
    {
      href: "/log",
      label: lang === "hi" ? "लॉग एक्सप्लोरर" : lang === "mr" ? "लॉग एक्सप्लोरर" : "Log explorer",
    },
  ];

  const sectionAnchorLinks = [
    { id: "problem", label: t.navProblem },
    { id: "features", label: t.navFeatures },
    { id: "security", label: t.navSecurity },
    { id: "trust-strip", label: t.navResults },
    { id: "faq", label: t.navFaq },
  ];

  const workspaceLinks = [
    { href: "/department", label: t.navDepartments, demoBadge: false },
    { href: "/monitor", label: t.navAuditors, demoBadge: false },
    { href: "/attack", label: t.navAttackDemo, demoBadge: true },
    { href: "/tree", label: t.navProofPath, demoBadge: false },
  ];

  const isOnWorkspace = workspaceLinks.some((w) => w.href === pathname);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 14);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      headerRef.current?.style.setProperty("--p", String(max > 0 ? Math.min(1, y / max) : 0));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!isLanding || typeof IntersectionObserver === "undefined") {
      setActiveAnchor("");
      return;
    }
    const ids = ["hero", "security", "faq"];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveAnchor(visible[0].target.id === "hero" ? "" : visible[0].target.id);
        }
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: [0.1, 0.35] },
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [isLanding]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  useEffect(() => {
    if (!workspacesOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setWorkspacesOpen(false);
    };
    const onPointerDown = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setWorkspacesOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [workspacesOpen]);

  const handleAnchorClick = (e: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    setMobileOpen(false);
    setWorkspacesOpen(false);
    if (!isLanding) return;

    const target = document.getElementById(sectionId);
    if (!target) return;
    e.preventDefault();
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    window.history.replaceState(null, "", `#${sectionId}`);
    target.focus({ preventScroll: true });
  };

  return (
    <header
      ref={headerRef}
      data-scrolled={scrolled ? "true" : "false"}
      className={`sticky top-0 z-40 border-b border-[var(--line)] text-[var(--ink)] transition-[background-color,box-shadow] duration-200 ${
        scrolled ? "ps-glass-header-scrolled" : "ps-glass-header"
      }`}
    >
      {/* Scroll progress accent rule from Figma Make */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -bottom-px h-0.5 origin-left bg-linear-to-r from-[#ea580c] via-[#2563eb] to-[#0d9488]"
        style={{ transform: "scaleX(var(--p, 0))" }}
      />

      <div className="max-w-[1200px] mx-auto px-2 sm:px-4 xl:px-6 h-[70px] flex items-center justify-between gap-1 xl:gap-2">
        <Link
          href="/"
          className="flex items-center gap-1.5 xl:gap-2.5 shrink-0 min-h-[44px] rounded-lg pr-1 text-[var(--ink)] no-underline"
        >
          <BridgeMarkIcon size={30} className="xl:w-8 xl:h-8 shrink-0" />
          <div className="leading-tight">
            <span className="block text-[17px] xl:text-[20px] font-bold tracking-[-.04em] text-[var(--ink)] whitespace-nowrap">
              Praman<span className="text-[var(--brand)]">Setu</span>
            </span>
            <span className="hidden 2xl:block text-xs text-[var(--muted)] whitespace-nowrap">
              {t.subtitle}
            </span>
          </div>
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-0.5 xl:gap-1 min-w-0">
          {primaryPageLinks.map((item) => {
            const active =
              pathname === item.href && (item.href !== "/" || activeAnchor === "");
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`relative min-h-[44px] px-1.5 xl:px-3 py-2 rounded-lg inline-flex items-center whitespace-nowrap text-[13px] xl:text-sm font-medium transition-colors duration-150 ${
                  active
                    ? "text-[var(--brand)] font-semibold after:absolute after:inset-x-1.5 xl:after:inset-x-2.5 after:bottom-1.5 after:h-0.5 after:rounded-full after:bg-[#2563eb]"
                    : "text-[var(--muted)] hover:text-[var(--ink)] hover:bg-[var(--soft)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          <Link
            href="/#security"
            onClick={(e) => handleAnchorClick(e, "security")}
            className={`relative min-h-[44px] px-1.5 xl:px-3 py-2 rounded-lg inline-flex items-center whitespace-nowrap text-[13px] xl:text-sm font-medium transition-colors duration-150 ${
              isLanding && activeAnchor === "security"
                ? "text-[var(--brand)] font-semibold after:absolute after:inset-x-1.5 xl:after:inset-x-2.5 after:bottom-1.5 after:h-0.5 after:rounded-full after:bg-[var(--saffron)]"
                : "text-[var(--muted)] hover:text-[var(--ink)] hover:bg-[var(--soft)]"
            }`}
          >
            {t.navSecurity}
          </Link>

          <Link
            href="/#faq"
            onClick={(e) => handleAnchorClick(e, "faq")}
            className={`relative min-h-[44px] px-1.5 xl:px-3 py-2 rounded-lg inline-flex items-center whitespace-nowrap text-[13px] xl:text-sm font-medium transition-colors duration-150 ${
              isLanding && activeAnchor === "faq"
                ? "text-[var(--brand)] font-semibold after:absolute after:inset-x-1.5 xl:after:inset-x-2.5 after:bottom-1.5 after:h-0.5 after:rounded-full after:bg-[var(--saffron)]"
                : "text-[var(--muted)] hover:text-[var(--ink)] hover:bg-[var(--soft)]"
            }`}
          >
            {t.navFaq}
          </Link>

          <div ref={dropdownRef} className="relative pl-1.5 ml-0.5 xl:pl-2 xl:ml-1 border-l border-[var(--line)]">
            <button
              type="button"
              aria-expanded={workspacesOpen}
              aria-controls="desktop-workspaces-menu"
              onClick={() => setWorkspacesOpen((v) => !v)}
              className={`min-h-[44px] px-1.5 xl:px-3 py-2 rounded-lg inline-flex items-center gap-1 xl:gap-1.5 whitespace-nowrap text-[13px] xl:text-sm font-semibold transition-colors duration-150 cursor-pointer ${
                isOnWorkspace
                  ? "bg-[var(--wash)] text-[var(--brand)]"
                  : "text-[var(--ink)] hover:bg-[var(--soft)]"
              }`}
            >
              <span>{t.navWorkspacesGroup}</span>
              <ChevronDownIcon
                size={15}
                className={`transition-transform duration-150 ${workspacesOpen ? "rotate-180" : ""}`}
              />
            </button>

            {workspacesOpen ? (
              <div
                id="desktop-workspaces-menu"
                className="absolute right-0 mt-2 w-60 rounded-xl border border-[var(--line-strong)] bg-[var(--panel)]/95 backdrop-blur-md p-1.5 shadow-[var(--shadow-elevated)] z-50"
              >
                {workspaceLinks.map((item) => {
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setWorkspacesOpen(false)}
                      className={`min-h-[44px] px-3 py-2 rounded-lg flex items-center justify-between gap-2 text-sm font-medium transition-colors duration-150 ${
                        active
                          ? "bg-[var(--wash)] text-[var(--brand)] font-semibold"
                          : "text-[var(--ink)] hover:bg-[var(--wash)] hover:text-[var(--brand)]"
                      }`}
                    >
                      <span>{item.label}</span>
                      {item.demoBadge ? (
                        <span className="text-xs px-2 py-0.5 rounded-md border border-[var(--status-warning-border)] bg-[var(--status-warning-bg)] text-[var(--status-warning-text)] font-bold">
                          {t.navDemoBadge}
                        </span>
                      ) : null}
                    </Link>
                  );
                })}
              </div>
            ) : null}
          </div>
        </nav>

        {/* Right controls */}
        <div className="flex items-center gap-1 xl:gap-2 shrink-0">
          <Link
            href="/verify"
            aria-current={pathname === "/verify" ? "page" : undefined}
            className="hidden lg:inline-flex h-10 px-3 xl:px-4 rounded-full bg-[var(--brand-cta)] hover:bg-[var(--brand-cta-hover)] active:scale-[0.97] text-white text-[13px] xl:text-sm font-semibold items-center gap-1.5 whitespace-nowrap shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_2px_6px_rgba(37,99,235,0.25)] transition-all duration-150"
          >
            <ShieldCheckIcon size={16} />
            <span>{t.verifyCta}</span>
          </Link>

          <div
            role="group"
            aria-label="Choose language"
            className="inline-flex items-center h-11 sm:h-10 rounded-xl border border-[var(--line-strong)] bg-[var(--soft)] p-0.5 sm:p-1 gap-0.5 shrink-0"
          >
            {LANG_OPTIONS.map((opt) => {
              const active = lang === opt.value;
              const short = opt.value === "en" ? "EN" : opt.value === "hi" ? "हि" : "म";
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={active}
                  title={opt.label}
                  onClick={() => setLang(opt.value)}
                  className={`min-w-[36px] min-[390px]:min-w-[40px] sm:min-w-[32px] h-9.5 sm:h-8 px-2 rounded-lg text-xs transition-all duration-150 cursor-pointer active:scale-95 ${
                    active
                      ? "bg-[var(--ink)] text-[var(--panel)] font-bold shadow-sm"
                      : "text-[var(--muted)] hover:text-[var(--ink)] font-semibold"
                  }`}
                >
                  <span lang={opt.value}>{short}</span>
                  <span className="sr-only"> — {opt.label}</span>
                </button>
              );
            })}
          </div>

          <ThemeToggle />

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-panel"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="lg:hidden h-11 w-11 inline-flex items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--panel)] text-[var(--ink)] hover:bg-[var(--soft)] active:scale-[0.96] cursor-pointer transition-all duration-150"
          >
            {mobileOpen ? <CloseIcon size={20} /> : <MenuIcon size={20} />}
          </button>
        </div>
      </div>

      {/* Collapsible mobile menu */}
      {mobileOpen ? (
        <nav
          id="mobile-nav-panel"
          aria-label="Mobile navigation"
          className="lg:hidden border-t border-[var(--line)] bg-[var(--panel)] px-4 py-4 space-y-4 shadow-[var(--shadow-elevated)]"
        >
          <Link
            href="/verify"
            aria-current={pathname === "/verify" ? "page" : undefined}
            onClick={() => setMobileOpen(false)}
            className="w-full min-h-[46px] px-5 py-2.5 rounded-full bg-[var(--brand-cta)] hover:bg-[var(--brand-cta-hover)] active:scale-[0.98] text-white text-base font-semibold inline-flex items-center justify-center gap-2 transition-all"
          >
            <ShieldCheckIcon size={18} />
            <span>{t.verifyCta}</span>
          </Link>

          <div className="grid grid-cols-2 gap-1.5">
            {primaryPageLinks.map((item, idx) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`min-h-[44px] px-3 py-2 rounded-lg border border-[var(--line)] bg-[var(--page)] flex items-center text-sm font-semibold text-[var(--ink)] ${
                  idx === primaryPageLinks.length - 1 && primaryPageLinks.length % 2 === 1
                    ? "col-span-2"
                    : ""
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="space-y-1 pt-2 border-t border-[var(--line)]">
            <p className="text-xs font-bold text-[var(--muted)] px-2">{t.navLandingGroup}</p>
            <div className="grid grid-cols-2 gap-1">
              {sectionAnchorLinks.map((item, idx) => (
                <Link
                  key={item.id}
                  href={`/#${item.id}`}
                  onClick={(e) => handleAnchorClick(e, item.id)}
                  className={`min-h-[44px] px-3 py-2 rounded-lg flex items-center text-sm font-medium text-[var(--ink)] hover:bg-[var(--soft)] ${
                    idx === sectionAnchorLinks.length - 1 && sectionAnchorLinks.length % 2 === 1
                      ? "col-span-2"
                      : ""
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="space-y-1 pt-2 border-t border-[var(--line)]">
            <p className="text-xs font-bold text-[var(--muted)] px-2">{t.navWorkspacesGroup}</p>
            <div className="flex flex-col gap-1">
              {workspaceLinks.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={`min-h-[44px] px-3 py-2.5 rounded-lg flex items-center justify-between text-sm font-medium ${
                      active
                        ? "bg-[var(--wash)] text-[var(--brand)] font-semibold"
                        : "text-[var(--ink)] hover:bg-[var(--soft)]"
                    }`}
                  >
                    <span>{item.label}</span>
                    {item.demoBadge ? (
                      <span className="text-xs px-2 py-0.5 rounded-md border border-[var(--status-warning-border)] bg-[var(--status-warning-bg)] text-[var(--status-warning-text)] font-bold">
                        {t.navDemoBadge}
                      </span>
                    ) : null}
                  </Link>
                );
              })}
            </div>
          </div>
        </nav>
      ) : null}
    </header>
  );
}
