"use client";

import Link from "next/link";
import { LANDING_I18N, SHELL_I18N } from "@/lib/i18n";
import { SITE_LINKS } from "@/lib/site";
import { useLanguage } from "./LanguageProvider";
import { BridgeMarkIcon } from "./ui/Icons";

export function Footer() {
  const { lang } = useLanguage();
  const t = SHELL_I18N[lang];
  const trackLine = LANDING_I18N[lang].team.trackLine;

  return (
    <footer className="bg-[#131A2E] text-white border-t-2 border-[#C9A227] py-12 px-4 sm:px-6">
      <div className="max-w-[1200px] mx-auto space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-6 space-y-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-white no-underline rounded-[8px]"
            >
              <BridgeMarkIcon size={28} />
              <div>
                <span className="block font-serif-heading text-xl font-bold text-white">
                  Pramansetu
                </span>
                <span className="block text-xs text-[#E5E9F0]">{t.subtitle}</span>
              </div>
            </Link>
            <p className="text-sm sm:text-base text-[#E5E9F0] leading-[1.55] prose-measure">
              {t.footerHonesty}
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-white">
              {t.footerWorkspacesLabel}
            </p>
            <ul className="space-y-1.5 text-sm">
              <li>
                <Link href="/verify" className="text-[#E5E9F0] hover:text-white underline underline-offset-4">
                  {t.verifyCta}
                </Link>
              </li>
              <li>
                <Link href="/department" className="text-[#E5E9F0] hover:text-white underline underline-offset-4">
                  {t.navDepartments}
                </Link>
              </li>
              <li>
                <Link href="/monitor" className="text-[#E5E9F0] hover:text-white underline underline-offset-4">
                  {t.navAuditors}
                </Link>
              </li>
              <li>
                <Link href="/attack" className="text-[#E5E9F0] hover:text-white underline underline-offset-4">
                  {t.navAttackDemo}
                </Link>
              </li>
              <li>
                <Link href="/tree" className="text-[#E5E9F0] hover:text-white underline underline-offset-4">
                  {t.navProofPath}
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-white">
              {t.footerLinksLabel}
            </p>
            <ul className="space-y-1.5 text-sm">
              <li>
                <a
                  href={SITE_LINKS.repo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#E5E9F0] hover:text-white underline underline-offset-4"
                >
                  {t.footerGithub}
                </a>
              </li>
              <li>
                <a
                  href={SITE_LINKS.docsIndex}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#E5E9F0] hover:text-white underline underline-offset-4"
                >
                  {t.footerDocs}
                </a>
              </li>
              <li>
                <a
                  href={SITE_LINKS.threatModel}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#E5E9F0] hover:text-white underline underline-offset-4"
                >
                  {t.footerThreatModel}
                </a>
              </li>
              <li>
                <a
                  href={SITE_LINKS.license}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#E5E9F0] hover:text-white underline underline-offset-4"
                >
                  {t.footerLicense}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-white/15 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-[#E5E9F0]">
          <p className="font-semibold text-white">{t.footerSynthetic}</p>
          <p>{trackLine}</p>
        </div>
      </div>
    </footer>
  );
}
