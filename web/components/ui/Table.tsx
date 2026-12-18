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

/**
 * Accessible data table: sticky header + zebra rows on desktop (md+),
 * collapsing cleanly into stacked key-value cards on narrow screens (<768px)
 * so there is zero horizontal overflow at 360px.
 */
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
      {/* Desktop / tablet table */}
      <div className="hidden md:block overflow-x-auto rounded-[12px] border border-[#D5DCE6] bg-white">
        <table className="w-full text-left border-collapse text-sm">
          {caption ? <caption className="sr-only">{caption}</caption> : null}
          <thead className="sticky top-0 bg-[#F8FAFC] border-b border-[#D5DCE6] text-[#131A2E]">
            <tr>
              {columns.map((col) => (
                <th key={col.key} scope="col" className={`px-4 py-3 font-semibold ${col.className ?? ""}`}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {rows.map((row, idx) => (
              <tr
                key={rowKey(row, idx)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={`${idx % 2 === 1 ? "bg-[#F8FAFC]" : "bg-white"} ${
                  onRowClick ? "hover:bg-[#EFF6FF] cursor-pointer" : ""
                } transition-colors duration-150`}
              >
                {columns.map((col) => (
                  <td key={col.key} className={`px-4 py-3 align-middle ${col.className ?? ""}`}>
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile stacked cards (no horizontal scroll at 360px) */}
      <div className="md:hidden space-y-3" role="list" aria-label={caption}>
        {rows.map((row, idx) => (
          <div
            key={rowKey(row, idx)}
            role="listitem"
            onClick={onRowClick ? () => onRowClick(row) : undefined}
            className={`rounded-[12px] border border-[#D5DCE6] bg-white p-4 space-y-2 shadow-[var(--shadow-card)] ${
              onRowClick ? "cursor-pointer active:bg-[#EFF6FF]" : ""
            }`}
          >
            {columns.map((col) => (
              <div key={col.key} className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                <span className="font-semibold text-[#475569]">{col.header}</span>
                <div className="text-[#131A2E] break-all">{col.render(row)}</div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
