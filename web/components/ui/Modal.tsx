"use client";

import React, { useEffect, useId, useRef } from "react";
import { CloseIcon } from "./Icons";

export interface ModalProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function Modal({ open, title, onClose, children, footer }: ModalProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    dialogRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="w-full max-w-lg rounded-[16px] bg-[var(--bg-card)] border border-[var(--border-subtle)] shadow-[var(--shadow-elevated)] outline-none"
      >
        <div className="flex items-center justify-between gap-3 px-6 py-4 border-b border-[var(--border-subtle)]">
          <h2 id={titleId} className="font-serif-heading text-xl font-bold text-[var(--text-primary)]">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-[10px] text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] cursor-pointer transition-colors"
          >
            <CloseIcon size={20} />
          </button>
        </div>
        <div className="px-6 py-5 text-base text-[var(--text-secondary)] space-y-3">{children}</div>
        {footer ? (
          <div className="px-6 py-4 border-t border-[var(--border-subtle)] bg-[var(--bg-band)] rounded-b-[16px] flex flex-wrap justify-end gap-2">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}
