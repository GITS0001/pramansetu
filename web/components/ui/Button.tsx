"use client";

import React from "react";
import { SpinnerIcon } from "./Icons";

export type ButtonVariant = "primary" | "secondary" | "danger" | "ghost";
export type ButtonSize = "md" | "lg";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  loadingText?: string;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--brand-cta)] text-white border border-[var(--brand-cta)] hover:bg-[var(--brand-cta-hover)] shadow-sm",
  secondary:
    "bg-[var(--panel)] text-[var(--ink)] border border-[var(--line-strong)] hover:bg-[var(--soft)]",
  danger:
    "bg-[#b91c1c] text-white border border-[#b91c1c] hover:bg-[#991b1b] shadow-sm",
  ghost:
    "bg-transparent text-[var(--muted)] border border-transparent hover:bg-[var(--soft)] hover:text-[var(--ink)]",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  md: "min-h-[44px] px-4 py-2 text-sm",
  lg: "min-h-[48px] px-5 py-2.5 text-sm sm:text-base font-semibold",
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  loadingText,
  disabled,
  className = "",
  children,
  type = "button",
  ...rest
}: ButtonProps) {
  const isDisabled = disabled || loading;
  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-all duration-150 active:scale-[0.97] cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`.trim()}
      {...rest}
    >
      {loading ? <SpinnerIcon size={18} /> : null}
      <span className="inline-flex items-center gap-2">
        {loading && loadingText ? loadingText : children}
      </span>
    </button>
  );
}
