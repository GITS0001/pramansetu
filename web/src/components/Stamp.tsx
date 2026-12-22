import React from "react";

export interface StampProps {
  label?: string;
  className?: string;
}

/** Slightly rotated saffron-vermilion register stamp ("LOGGED"). */
export function Stamp({ label = "LOGGED", className = "" }: StampProps) {
  return (
    <span className={`ps-stamp text-xs ${className}`.trim()} aria-label={`Stamp: ${label}`}>
      {label}
    </span>
  );
}
