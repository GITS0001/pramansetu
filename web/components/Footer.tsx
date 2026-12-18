"use client";

import { useLanguage } from "./LanguageProvider";
import { SHELL_I18N } from "@/lib/i18n";

export function Footer() {
  const { lang } = useLanguage();
  const t = SHELL_I18N[lang];
  return (
    <footer className="border-t border-[#D5DCE6] bg-[#F8FAFC] py-6 px-4 text-center text-sm text-[#334155]">
      <div className="max-w-[1200px] mx-auto space-y-1.5">
        <p className="font-medium text-[#131A2E]">{t.footerHonesty}</p>
        <p className="text-xs text-[#475569]">{t.footerSynthetic}</p>
      </div>
    </footer>
  );
}
