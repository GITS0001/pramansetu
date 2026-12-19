"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SHELL_I18N, type Lang } from "@/lib/i18n";
import { useLanguage } from "./LanguageProvider";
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
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const isLanding = pathname === "/";

  const anchorLinks = [
    { id: "problem", label: t.navProblem },
    { id: "how-it-works", label: t.navHowItWorks },
    { id: "features", label: t.navFeatures },
    { id: "security", label: t.navSecurity },
    { id: "results", label: t.navResults },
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
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!workspacesOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setWorkspacesOpen(false);
      }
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
      className={`sticky top-0 z-40 bg-[#131A2E] text-white border-b-2 border-[#C9A227] transition-shadow duration-150 ${
        scrolled ? "shadow-[0_4px_14px_rgba(19,26,46,0.24)]" : ""
      }`}
    >
      <div className="max-w-[1200px] mx-auto px-3 sm:px-6 py-3 flex items-center justify-between gap-2">
        <Link
          href="/"
          className="flex items-center gap-2 min-w-0 min-h-[44px] rounded-[8px] pr-1 text-white no-underline"
        >
          <BridgeMarkIcon size={28} />
          <div className="leading-tight min-w-0">
            <span className="block font-serif-heading text-lg sm:text-xl font-bold tracking-wide text-white truncate">
              Pramansetu
            </span>
            <span className="hidden sm:block text-xs text-[#E5E9F0] font-sans truncate">
              {t.subtitle}
            </span>
          </div>
        </Link>

        {/* Desktop navigation: anchor links + workspaces menu */}
        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-1">
          {anchorLinks.map((item) => {
            const href = isLanding ? `#${item.id}` : `/#${item.id}`;
            return (
              <a
                key={item.id}
                href={href}
                onClick={(e) => handleAnchorClick(e, item.id)}
                className="min-h-[44px] px-2.5 xl:px-3 py-2 rounded-[8px] inline-flex items-center text-sm font-medium text-[#E5E9F0] hover:text-white hover:bg-white/10 transition-colors duration-150"
              >
                {item.label}
              </a>
            );
          })}

          <div ref={dropdownRef} className="relative pl-1.5 ml-1 border-l border-white/20">
            <button
              type="button"
              aria-expanded={workspacesOpen}
              aria-controls="desktop-workspaces-menu"
              onClick={() => setWorkspacesOpen((v) => !v)}
              className={`min-h-[44px] px-2.5 xl:px-3 py-2 rounded-[8px] inline-flex items-center gap-1.5 text-sm font-medium transition-colors duration-150 cursor-pointer ${
                isOnWorkspace
                  ? "bg-white/15 text-white font-semibold"
                  : "text-[#E5E9F0] hover:text-white hover:bg-white/10"
              }`}
            >
              <span>{t.navWorkspacesGroup}</span>
              <ChevronDownIcon
                size={16}
                className={`transition-transform duration-150 ${workspacesOpen ? "rotate-180" : ""}`}
              />
            </button>

            {workspacesOpen ? (
              <div
                id="desktop-workspaces-menu"
                className="absolute right-0 mt-2 w-56 rounded-[12px] border border-[#D5DCE6] bg-[#131A2E] p-1.5 shadow-[var(--shadow-elevated)] z-50"
              >
                {workspaceLinks.map((item) => {
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setWorkspacesOpen(false)}
                      className={`min-h-[44px] px-3 py-2 rounded-[8px] flex items-center justify-between gap-2 text-sm font-medium transition-colors duration-150 ${
                        active
                          ? "bg-white/15 text-white font-semibold"
                          : "text-[#E5E9F0] hover:text-white hover:bg-white/10"
                      }`}
                    >
                      <span>{item.label}</span>
                      {item.demoBadge ? (
                        <span className="text-[11px] px-2 py-0.5 rounded-full border border-[#C9A227] text-white font-semibold">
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

        {/* Right controls: desktop Verify CTA + language switcher + mobile menu toggle */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <Link
            href="/verify"
            aria-current={pathname === "/verify" ? "page" : undefined}
            className="hidden lg:inline-flex min-h-[44px] px-4 py-2 rounded-full bg-[var(--green-text)] hover:bg-[#145E27] text-white text-sm font-semibold items-center gap-1.5 transition-colors duration-150"
          >
            <ShieldCheckIcon size={17} />
            <span>{t.verifyCta}</span>
          </Link>

          <label htmlFor="header-lang-select" className="sr-only">
            Language
          </label>
          <select
            id="header-lang-select"
            value={lang}
            onChange={(e) => setLang(e.target.value as Lang)}
            aria-label="Choose language"
            className="min-h-[44px] max-w-[96px] sm:max-w-none rounded-[8px] border border-white/30 bg-[#1D2744] text-white text-xs sm:text-sm px-2 sm:px-2.5 py-1.5 cursor-pointer"
          >
            {LANG_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value} className="bg-[#131A2E] text-white">
                {opt.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-panel"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="lg:hidden min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-[8px] border border-white/30 hover:bg-white/10 cursor-pointer"
          >
            {mobileOpen ? <CloseIcon size={22} /> : <MenuIcon size={22} />}
          </button>
        </div>
      </div>

      {/* Collapsible mobile menu */}
      {mobileOpen ? (
        <nav
          id="mobile-nav-panel"
          aria-label="Mobile navigation"
          className="lg:hidden border-t border-white/15 bg-[#19223B] px-4 py-4 space-y-4 ps-animate-in"
        >
          <Link
            href="/verify"
            aria-current={pathname === "/verify" ? "page" : undefined}
            onClick={() => setMobileOpen(false)}
            className="w-full min-h-[48px] px-5 py-2.5 rounded-full bg-[var(--green-text)] hover:bg-[#145E27] text-white text-base font-semibold inline-flex items-center justify-center gap-2"
          >
            <ShieldCheckIcon size={19} />
            <span>{t.verifyCta}</span>
          </Link>

          <div className="space-y-1">
            <p className="text-xs uppercase tracking-wider text-[#E5E9F0] font-semibold px-2">
              {t.navLandingGroup}
            </p>
            <div className="grid grid-cols-2 gap-1">
              {anchorLinks.map((item) => {
                const href = isLanding ? `#${item.id}` : `/#${item.id}`;
                return (
                  <a
                    key={item.id}
                    href={href}
                    onClick={(e) => handleAnchorClick(e, item.id)}
                    className="min-h-[44px] px-3 py-2 rounded-[8px] flex items-center text-sm font-medium text-white hover:bg-white/10"
                  >
                    {item.label}
                  </a>
                );
              })}
            </div>
          </div>

          <div className="space-y-1 pt-2 border-t border-white/15">
            <p className="text-xs uppercase tracking-wider text-[#E5E9F0] font-semibold px-2">
              {t.navWorkspacesGroup}
            </p>
            <div className="flex flex-col gap-1">
              {workspaceLinks.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={`min-h-[44px] px-3 py-2.5 rounded-[8px] flex items-center justify-between text-sm font-medium ${
                      active
                        ? "bg-white/15 text-white font-semibold"
                        : "text-[#E5E9F0] hover:text-white hover:bg-white/10"
                    }`}
                  >
                    <span>{item.label}</span>
                    {item.demoBadge ? (
                      <span className="text-xs px-2 py-0.5 rounded-full border border-[#C9A227] text-white">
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
