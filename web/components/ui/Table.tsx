import React from "react";

export interface TableColumn<T> {
  key: string;
  header: string;
  render: (row: T) => React.ReactNode;
  className?: string;
}

export interface ResponsiveTableProps<T> {
  columns: TableColumn<T>[];
  rows: T[];
  rowKey: (row: T, index: number) => string;
  caption?: string;
  onRowClick?: (row: T) => void;
  className?: string;
}

export function ResponsiveTable<T>({
  columns,
  rows,
  rowKey,
  caption,
  onRowClick,
  className = "",
}: ResponsiveTableProps<T>) {
  return (
    <div className={className}>
      <div className="hidden md:block overflow-x-auto rounded-2xl border border-[var(--line)] bg-[var(--panel)] shadow-[var(--shadow-card)]">
        <table className="w-full text-left border-collapse text-sm text-[var(--ink)]">
          {caption ? <caption className="sr-only">{caption}</caption> : null}
          <thead className="sticky top-0 bg-[var(--page)] border-b border-[var(--line)] text-[var(--muted)] text-xs uppercase tracking-wider">
            <tr>
              {columns.map((col) => (
                <th key={col.key} scope="col" className={`px-4 py-3.5 font-bold ${col.className ?? ""}`}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--line)]">
            {rows.map((row, idx) => (
              <tr
                key={rowKey(row, idx)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={`${idx % 2 === 1 ? "bg-[var(--page)]/50" : "bg-[var(--panel)]"} ${
                  onRowClick ? "hover:bg-[var(--wash)]/50 cursor-pointer" : ""
                } transition-colors duration-150`}
              >
                {columns.map((col) => (
                  <td key={col.key} className={`px-4 py-3.5 align-middle ${col.className ?? ""}`}>
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="md:hidden space-y-3" role="list" aria-label={caption}>
        {rows.map((row, idx) => (
          <div
            key={rowKey(row, idx)}
            role="listitem"
            onClick={onRowClick ? () => onRowClick(row) : undefined}
            className={`rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-4 space-y-2.5 shadow-[var(--shadow-card)] ${
              onRowClick ? "cursor-pointer active:bg-[var(--wash)]" : ""
            }`}
          >
            {columns.map((col) => (
              <div key={col.key} className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                <span className="font-semibold text-[var(--muted)] shrink-0">{col.header}</span>
                <div className="text-[var(--ink)] break-words min-w-0">{col.render(row)}</div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
