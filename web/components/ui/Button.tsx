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
    "bg-[#2563eb] text-white border border-[#2563eb] hover:bg-[#1d4ed8] shadow-[0_2px_3px_rgba(23,66,169,0.2)]",
  secondary:
    "bg-[var(--panel)] text-[var(--ink)] border border-[var(--line)] hover:bg-[var(--soft)]",
  danger:
    "bg-[#b91c1c] text-white border border-[#b91c1c] hover:bg-[#991b1b]",
  ghost:
    "bg-transparent text-[var(--muted)] border border-transparent hover:bg-[var(--soft)] hover:text-[var(--ink)]",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  md: "min-h-[44px] px-4 py-2 text-sm sm:text-base",
  lg: "min-h-[48px] px-6 py-2.5 text-base font-semibold",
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
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors duration-150 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`.trim()}
      {...rest}
    >
      {loading ? <SpinnerIcon size={18} /> : null}
      <span className="inline-flex items-center gap-2">
        {loading && loadingText ? loadingText : children}
      </span>
    </button>
  );
}
