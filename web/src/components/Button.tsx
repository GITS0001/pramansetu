import React from "react";
import Link from "next/link";

export type RegisterButtonVariant = "primary" | "ghost" | "ink";

interface CommonProps {
  variant?: RegisterButtonVariant;
  className?: string;
  children: React.ReactNode;
}

export type RegisterButtonProps = CommonProps &
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: undefined;
  };

export type RegisterLinkButtonProps = CommonProps & {
  href: string;
};

const STYLES: Record<RegisterButtonVariant, string> = {
  primary:
    "bg-[var(--btn-primary-bg)] hover:bg-[var(--btn-primary-hover)] text-[var(--btn-primary-text)] border border-[var(--btn-primary-bg)]",
  ghost:
    "bg-[var(--card)] hover:bg-[var(--subtle)] text-[var(--ink)] border border-[var(--line-strong)]",
  ink:
    "bg-[var(--btn-ink-bg)] hover:bg-[var(--btn-ink-hover)] text-[var(--btn-ink-text)] border border-[var(--btn-ink-bg)]",
};

export function RegisterButton(props: RegisterButtonProps | RegisterLinkButtonProps) {
  const { variant = "primary", className = "", children } = props;
  const cls = `min-h-[46px] px-5 py-2.5 rounded-lg inline-flex items-center justify-center gap-2 text-sm sm:text-base font-semibold transition-colors duration-150 cursor-pointer no-underline ${STYLES[variant]} ${className}`.trim();

  if ("href" in props && typeof props.href === "string") {
    return (
      <Link href={props.href} className={cls}>
        {children}
      </Link>
    );
  }

  const { variant: _v, className: _c, children: _ch, type = "button", ...btnRest } =
    props as RegisterButtonProps;
  void _v;
  void _c;
  void _ch;

  return (
    <button type={type} className={cls} {...btnRest}>
      {children}
    </button>
  );
}
