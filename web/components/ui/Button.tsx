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
    "bg-[#131A2E] text-white border border-[#131A2E] hover:bg-[#1D2744] active:bg-[#0D1322]",
  secondary:
    "bg-white text-[#131A2E] border border-[#94A3B8] hover:bg-[#F1F5F9] active:bg-[#E2E8F0]",
  danger:
    "bg-[#991B1B] text-white border border-[#991B1B] hover:bg-[#7F1D1D] active:bg-[#651515]",
  ghost:
    "bg-transparent text-[#131A2E] border border-transparent hover:bg-[#F1F5F9] active:bg-[#E2E8F0]",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  md: "min-h-[44px] px-4 py-2 text-base",
  lg: "min-h-[48px] px-6 py-3 text-base font-semibold",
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
      className={`inline-flex items-center justify-center gap-2 rounded-[8px] font-medium transition-colors duration-150 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`.trim()}
      {...rest}
    >
      {loading ? <SpinnerIcon size={18} /> : null}
      <span>{loading && loadingText ? loadingText : children}</span>
    </button>
  );
}
