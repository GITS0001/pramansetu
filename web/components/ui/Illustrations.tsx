import React from "react";

/**
 * Neutral civic inline SVG illustration for the home hero:
 * a document connected across a bridge ("setu") to an append-only ledger node.
 * No approval seal or checkmark badge (keeps the home hero neutral).
 */
export function BridgeHeroIllustration({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 360 220"
      fill="none"
      className={`w-full max-w-[340px] h-auto mx-auto ${className}`.trim()}
      role="img"
      aria-label="Illustration of a government document connected by a bridge to an append-only log"
    >
      {/* Subtle ground arc */}
      <path d="M24 176H336" stroke="#CBD5E1" strokeWidth="1.75" strokeLinecap="round" />

      {/* Left: Document */}
      <rect
        x="34"
        y="54"
        width="84"
        height="108"
        rx="10"
        fill="#FFFFFF"
        stroke="#131A2E"
        strokeWidth="1.75"
      />
      <path d="M52 80H100" stroke="#131A2E" strokeWidth="1.75" strokeLinecap="round" />
      <path d="M52 98H96" stroke="#475569" strokeWidth="1.75" strokeLinecap="round" />
      <path d="M52 114H88" stroke="#475569" strokeWidth="1.75" strokeLinecap="round" />
      <rect x="52" y="130" width="38" height="14" rx="7" fill="#EEF1F7" stroke="#C9A227" strokeWidth="1.5" />

      {/* Center: Civic Bridge ("Setu") */}
      <path
        d="M126 150C146 92 214 92 234 150"
        stroke="#131A2E"
        strokeWidth="2.25"
        strokeLinecap="round"
      />
      <path d="M122 150H238" stroke="#C9A227" strokeWidth="2.25" strokeLinecap="round" />
      <path d="M150 116V150M180 106V150M210 116V150" stroke="#1F8A3B" strokeWidth="1.75" strokeLinecap="round" />

      {/* Right: Append-only Log Blocks */}
      <rect
        x="246"
        y="48"
        width="80"
        height="34"
        rx="8"
        fill="#FFFFFF"
        stroke="#131A2E"
        strokeWidth="1.75"
      />
      <circle cx="264" cy="65" r="5" fill="#1F8A3B" />
      <path d="M276 65H312" stroke="#334155" strokeWidth="1.75" strokeLinecap="round" />

      <rect
        x="246"
        y="90"
        width="80"
        height="34"
        rx="8"
        fill="#FFFFFF"
        stroke="#131A2E"
        strokeWidth="1.75"
      />
      <circle cx="264" cy="107" r="5" fill="#C9A227" />
      <path d="M276 107H312" stroke="#334155" strokeWidth="1.75" strokeLinecap="round" />

      <rect
        x="246"
        y="132"
        width="80"
        height="34"
        rx="8"
        fill="#F8FAFC"
        stroke="#94A3B8"
        strokeWidth="1.75"
      />
      <circle cx="264" cy="149" r="5" fill="#131A2E" />
      <path d="M276 149H312" stroke="#475569" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

export function PenToolIcon({ size = 20, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`shrink-0 ${className}`.trim()}
      aria-hidden="true"
    >
      <path d="M12 19 19 12 22 15 15 22 12 19Z" />
      <path d="M18 13 16.5 5.5 2 2 5.5 16.5 13 18 18 13Z" />
      <path d="m2 2 7.6 7.6" />
      <circle cx="11" cy="11" r="2" />
    </svg>
  );
}

export function LayersIcon({ size = 20, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`shrink-0 ${className}`.trim()}
      aria-hidden="true"
    >
      <path d="m12 2 9 5-9 5-9-5 9-5Z" />
      <path d="m3 12 9 5 9-5" />
      <path d="m3 17 9 5 9-5" />
    </svg>
  );
}

export function EyeIcon({ size = 20, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`shrink-0 ${className}`.trim()}
      aria-hidden="true"
    >
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export function LockIcon({ size = 20, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`shrink-0 ${className}`.trim()}
      aria-hidden="true"
    >
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}

export function EmptyFolderIllustration({ size = 44, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      className={`shrink-0 ${className}`.trim()}
      aria-hidden="true"
    >
      <path
        d="M6 14a4 4 0 0 1 4-4h9l4 4h15a4 4 0 0 1 4 4v18a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4V14Z"
        fill="var(--bg-card)"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path d="M16 26h16M20 32h8" stroke="var(--text-muted)" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

export function SuccessCheckIllustration({ size = 36, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      className={`shrink-0 ${className}`.trim()}
      aria-hidden="true"
    >
      <circle cx="20" cy="20" r="16" fill="var(--status-success-bg)" stroke="var(--status-success-text)" strokeWidth="1.75" />
      <path d="m13 20.5 4.5 4.5 9.5-10" stroke="var(--status-success-text)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function AlertNoticeIllustration({ size = 36, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      className={`shrink-0 ${className}`.trim()}
      aria-hidden="true"
    >
      <circle cx="20" cy="20" r="16" fill="var(--status-warning-bg)" stroke="var(--status-warning-text)" strokeWidth="1.75" />
      <path d="M20 13v9M20 27h.01" stroke="var(--status-warning-text)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
