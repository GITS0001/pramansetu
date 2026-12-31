"use client";

import Link from "next/link";
import { SHELL_I18N } from "@/lib/i18n";
import { SITE_LINKS } from "@/lib/site";
import { useLanguage } from "./LanguageProvider";
import { BridgeMarkIcon } from "./ui/Icons";

export function Footer() {
  const { lang } = useLanguage();
  const t = SHELL_I18N[lang];

  return (
    <footer className="relative z-10 bg-[color-mix(in_srgb,var(--page)_75%,transparent)] text-[var(--ink)] border-t border-[var(--line)] py-12 px-4 sm:px-6">
      <div className="max-w-[1200px] mx-auto space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-6 space-y-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-[var(--ink)] no-underline rounded-lg"
            >
              <BridgeMarkIcon size={32} />
              <span className="text-xl font-bold tracking-[-.04em] text-[var(--ink)]">
                Praman<span className="text-[var(--brand)]">Setu</span>
              </span>
            </Link>
            <p className="text-sm font-medium text-[var(--muted)]">
              {lang === "hi"
                ? "भारत ट्रस्ट लॉग · किसी रिकॉर्ड पर भरोसा करने से पहले जांचें।"
                : lang === "mr"
                  ? "भारत ट्रस्ट लॉग · कोणत्याही नोंदीवर विश्वास ठेवण्यापूर्वी तपासा."
                  : "Bharat Trust Log · Check before you rely on a record."}
            </p>
            <p className="text-sm text-[var(--muted)] leading-[1.6] prose-measure">
              {t.footerHonesty}
            </p>
            <p className="text-xs sm:text-[13px] font-semibold text-[var(--saffron)]">
              {lang === "hi"
                ? "हैकथॉन प्रोटोटाइप, लाइव सरकारी सेवा नहीं।"
                : lang === "mr"
                  ? "हॅकाथॉन प्रोटोटाइप, थेट सरकारी सेवा नाही."
                  : "Hackathon prototype, not a live government service."}
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
              {lang === "hi"
                ? "एक्सप्लोर और कार्यक्षेत्र"
                : lang === "mr"
                  ? "एक्सप्लोर आणि कार्यस्थळे"
                  : "Explore & Workspaces"}
            </p>
            <ul className="space-y-1.5 text-sm">
              <li>
                <Link href="/how-it-works" className="text-[var(--brand)] hover:underline">
                  {t.navHowItWorks}
                </Link>
              </li>
              <li>
                <Link href="/log" className="text-[var(--brand)] hover:underline">
                  {lang === "hi" ? "लॉग एक्सप्लोरर" : lang === "mr" ? "लॉग एक्सप्लोरर" : "Log explorer"}
                </Link>
              </li>
              <li>
                <Link href="/verify" className="text-[var(--brand)] hover:underline">
                  {t.verifyCta}
                </Link>
              </li>
              <li>
                <Link href="/department" className="text-[var(--brand)] hover:underline">
                  {t.navDepartments}
                </Link>
              </li>
              <li>
                <Link href="/monitor" className="text-[var(--brand)] hover:underline">
                  {t.navAuditors}
                </Link>
              </li>
              <li>
                <Link href="/attack" className="text-[var(--brand)] hover:underline">
                  {t.navAttackDemo}
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
              {t.footerLinksLabel}
            </p>
            <ul className="space-y-1.5 text-sm">
              <li>
                <a
                  href={SITE_LINKS.repo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--brand)] hover:underline"
                >
                  {t.footerGithub}
                </a>
              </li>
              <li>
                <a
                  href={SITE_LINKS.docsIndex}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--brand)] hover:underline"
                >
                  {t.footerDocs}
                </a>
              </li>
              <li>
                <a
                  href={SITE_LINKS.threatModel}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--brand)] hover:underline"
                >
                  {t.footerThreatModel}
                </a>
              </li>
              <li>
                <a
                  href={SITE_LINKS.license}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--brand)] hover:underline"
                >
                  {t.footerLicense}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-[var(--line)] flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-[var(--muted)]">
          <p className="font-semibold text-[var(--ink)]">{t.footerSynthetic}</p>
          <p>{t.footerTrackLine}</p>
        </div>
      </div>
    </footer>
  );
}
