import React from "react";
import { VERIFY_I18N, type Lang } from "@/lib/i18n";
import { InfoIcon } from "./ui/Icons";

export function HonestyPanel({ lang = "en" }: { lang?: Lang }) {
  const t = VERIFY_I18N[lang];
  return (
    <aside
      aria-label={t.honestyTitle}
      className="rounded-[14px] border border-[var(--status-info-border)] bg-[var(--status-info-bg)] p-4 sm:p-5 text-[var(--status-info-text)]"
    >
      <div className="flex items-start gap-3">
        <InfoIcon size={20} className="mt-0.5 text-[var(--status-info-text)]" />
        <div className="space-y-1 min-w-0">
          <h2 className="font-serif-heading text-base sm:text-lg font-bold text-[var(--status-info-text)]">
            {t.honestyTitle}
          </h2>
          <p className="text-sm sm:text-base leading-relaxed text-[var(--status-info-text)]">
            {t.honestyBody}
          </p>
          {t.draftTranslationNote ? (
            <p className="text-xs opacity-90 pt-1">{t.draftTranslationNote}</p>
          ) : null}
        </div>
      </div>
    </aside>
  );
}
