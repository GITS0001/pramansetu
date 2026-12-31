"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useLanguage } from "./LanguageProvider";
import { COMMON_SHELL_I18N } from "@/lib/i18nCommon";
import { WifiOffIcon } from "./ui/Icons";

/**
 * Displays a calm banner whenever the browser is offline.
 * Never makes network calls so /verify remains 100% offline-safe.
 */
export function ServiceBanner() {
  const { lang } = useLanguage();
  const c = COMMON_SHELL_I18N[lang];
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const sync = () => setOffline(!navigator.onLine);
    sync();
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
    };
  }, []);

  if (!offline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="relative z-10 bg-[var(--status-warning-bg)] border-b border-[var(--status-warning-border)] text-[var(--status-warning-text)] px-4 py-2.5 text-sm"
    >
      <div className="max-w-[1200px] mx-auto flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <WifiOffIcon size={18} />
          <span>
            <strong>{c.offlineStrong}</strong> {c.offlineBeforeLink}
            <Link href="/verify" className="underline font-semibold">
              {c.offlineLinkText}
            </Link>
            {c.offlineAfterLink}
          </span>
        </div>
      </div>
    </div>
  );
}
