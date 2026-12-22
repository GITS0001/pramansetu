import React from "react";

export interface CardProps {
  children: React.ReactNode;
  className?: string;
  padding?: "none" | "md" | "lg";
  as?: "div" | "section" | "article";
}

const PAD = {
  none: "",
  md: "p-5 sm:p-6",
  lg: "p-6 sm:p-8",
};

export function Card({ children, className = "", padding = "md", as: Tag = "div" }: CardProps) {
  return (
    <Tag
      className={`bg-[var(--panel)] border border-[var(--line)] rounded-2xl shadow-[var(--shadow-card)] ${PAD[padding]} ${className}`.trim()}
    >
      {children}
    </Tag>
  );
}
