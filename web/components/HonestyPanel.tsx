import React from "react";
import { VERIFY_I18N, type Lang } from "@/lib/i18n";
import { InfoIcon } from "./ui/Icons";

export function HonestyPanel({ lang = "en" }: { lang?: Lang }) {
  const t = VERIFY_I18N[lang];
  return (
    <aside
      aria-label={t.honestyTitle}
      className="rounded-[12px] border border-[#93C5FD] bg-[#EFF6FF] p-4 sm:p-5 text-[#1E3A8A]"
    >
      <div className="flex items-start gap-3">
        <InfoIcon size={20} className="mt-0.5 text-[#1E3A8A]" />
        <div className="space-y-1 min-w-0">
          <h2 className="font-serif-heading text-base sm:text-lg font-bold text-[#131A2E]">
            {t.honestyTitle}
          </h2>
          <p className="text-sm sm:text-base leading-relaxed text-[#1E3A8A]">{t.honestyBody}</p>
          {t.draftTranslationNote ? (
            <p className="text-xs text-[#334155] pt-1">{t.draftTranslationNote}</p>
          ) : null}
        </div>
      </div>
    </aside>
  );
}
