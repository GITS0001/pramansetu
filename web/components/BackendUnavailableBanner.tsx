"use client";

import React from "react";
import Link from "next/link";
import { AlertTriangleIcon } from "@/components/ui/Icons";

export const BACKEND_UNAVAILABLE_MESSAGE =
  "This deployment has no backend services. The full system (log, departments, monitor, witnesses) runs with Docker Compose; see the README and the demo video.";

export const BACKEND_UNAVAILABLE_TOOLTIP =
  "Unavailable on this frontend-only deployment — start the local Docker Compose stack to use this action.";

export function BackendUnavailableBanner({ className = "" }: { className?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="backend-unavailable-banner"
      className={`rounded-xl border border-[var(--status-warning-border)] bg-[var(--status-warning-bg)] px-4 py-3 text-sm text-[var(--status-warning-text)] ${className}`.trim()}
    >
      <div className="flex items-start gap-2.5">
        <AlertTriangleIcon size={18} className="shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          {BACKEND_UNAVAILABLE_MESSAGE}{" "}
          <Link href="/verify" className="underline font-semibold">
            Open offline verifier
          </Link>
        </p>
      </div>
    </div>
  );
}
