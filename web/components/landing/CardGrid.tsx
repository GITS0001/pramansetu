import React from "react";

export interface CardGridProps {
  columns?: 2 | 3 | 4;
  children: React.ReactNode;
  className?: string;
}

const COL_CLASSES: Record<2 | 3 | 4, string> = {
  2: "grid-cols-1 md:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
  4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
};

export function CardGrid({ columns = 3, children, className = "" }: CardGridProps) {
  return <div className={`grid ${COL_CLASSES[columns]} gap-4 sm:gap-6 ${className}`.trim()}>{children}</div>;
}
