"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export interface DeptCountDatum {
  dept: string;
  count: number;
}

export function EntriesChart({ data }: { data: DeptCountDatum[] }) {
  const total = data.reduce((sum, d) => sum + d.count, 0);
  const summary =
    total === 0
      ? "No entries logged yet across Revenue, Land, and RTI."
      : `Logged entries by department: ${data.map((d) => `${d.dept.toUpperCase()} ${d.count}`).join(", ")} (total ${total}).`;

  return (
    <figure className="space-y-2">
      <div className="w-full h-56" aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
            <XAxis dataKey="dept" stroke="#131A2E" fontSize={13} />
            <YAxis allowDecimals={false} stroke="#131A2E" fontSize={13} />
            <Tooltip />
            <Bar dataKey="count" fill="#1F8A3B" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <figcaption className="text-sm text-[#475569]">{summary}</figcaption>
    </figure>
  );
}
