"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Lang } from "@/lib/i18n";
import { useLanguage } from "./LanguageProvider";
import { BridgeMarkIcon, CloseIcon, MenuIcon } from "./ui/Icons";

interface NavLinkItem {
  href: string;
  label: string;
  group: "Verify" | "Departments" | "Auditors" | "Demo";
  demoBadge?: boolean;
}

const NAV_GROUPS: { group: NavLinkItem["group"]; items: NavLinkItem[] }[] = [
  {
    group: "Verify",
    items: [
      { href: "/verify", label: "Verify a record", group: "Verify" },
      { href: "/", label: "Public log", group: "Verify" },
    ],
  },
  {
    group: "Departments",
    items: [{ href: "/department", label: "Departments", group: "Departments" }],
  },
  {
    group: "Auditors",
    items: [{ href: "/monitor", label: "Auditors", group: "Auditors" }],
  },
  {
    group: "Demo",
    items: [
      { href: "/attack", label: "Attack demo", group: "Demo", demoBadge: true },
      { href: "/tree", label: "Proof path", group: "Demo" },
    ],
  },
];

const LANG_OPTIONS: { value: Lang; label: string }[] = [
  { value: "en", label: "English" },
  { value: "hi", label: "हिन्दी" },
  { value: "mr", label: "मराठी" },
];

export function Navbar() {
  const pathname = usePathname();
  const { lang, setLang } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 bg-[#131A2E] text-white border-b-4 border-[#C9A227] transition-shadow duration-150 ${
        scrolled ? "shadow-[0_4px_14px_rgba(19,26,46,0.22)]" : ""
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
            <span className="hidden sm:block text-xs text-gray-300 font-sans truncate">
              Bharat Trust Log
            </span>
          </div>
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-1.5">
          {NAV_GROUPS.map((grp, gIdx) => (
            <div
              key={grp.group}
              className={`flex items-center gap-1 ${
                gIdx > 0 ? "pl-2 ml-1 border-l border-white/15" : ""
              }`}
            >
              {grp.items.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`min-h-[44px] px-3 py-2 rounded-[8px] inline-flex items-center gap-1.5 text-sm font-medium transition-colors duration-150 ${
                      active
                        ? "bg-[#C9A227] text-[#131A2E] font-semibold"
                        : "text-gray-100 hover:bg-white/10"
                    }`}
                  >
                    <span>{item.label}</span>
                    {item.demoBadge ? (
                      <span
                        className={`text-[11px] px-1.5 py-0.5 rounded-full font-semibold ${
                          active
                            ? "bg-[#131A2E]/15 text-[#131A2E]"
                            : "bg-white/15 text-[#FDE68A]"
                        }`}
                      >
                        Demo
                      </span>
                    ) : null}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Right controls: language switcher + mobile menu toggle */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <label htmlFor="header-lang-select" className="sr-only">
            Language
          </label>
          <select
            id="header-lang-select"
            value={lang}
            onChange={(e) => setLang(e.target.value as Lang)}
            aria-label="Choose language"
            className="min-h-[44px] max-w-[96px] sm:max-w-none rounded-[8px] border border-white/25 bg-[#1D2744] text-white text-xs sm:text-sm px-2 sm:px-2.5 py-1.5 cursor-pointer"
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
            className="lg:hidden min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-[8px] border border-white/25 hover:bg-white/10 cursor-pointer"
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
          className="lg:hidden border-t border-white/15 bg-[#19223B] px-4 py-3 space-y-3 ps-animate-in"
        >
          {NAV_GROUPS.map((grp) => (
            <div key={grp.group} className="space-y-1">
              <p className="text-xs uppercase tracking-wider text-gray-300 font-semibold px-2">
                {grp.group}
              </p>
              <div className="flex flex-col gap-1">
                {grp.items.map((item) => {
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setMobileOpen(false)}
                      className={`min-h-[44px] px-3 py-2.5 rounded-[8px] flex items-center justify-between text-base font-medium ${
                        active
                          ? "bg-[#C9A227] text-[#131A2E] font-semibold"
                          : "text-gray-100 hover:bg-white/10"
                      }`}
                    >
                      <span>{item.label}</span>
                      {item.demoBadge ? (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-white/15 text-[#FDE68A]">
                          Demo mode
                        </span>
                      ) : null}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      ) : null}
    </header>
  );
}
