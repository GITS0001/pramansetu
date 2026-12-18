"use client";

import React from "react";

interface MerkleTreeSvgProps {
  treeSize: number;
  selectedIndex: number;
  proof: string[];
  root: string;
}

export function MerkleTreeSvg({ treeSize, selectedIndex, proof, root }: MerkleTreeSvgProps) {
  const leafCount = Math.max(1, Math.min(treeSize, 16));
  const width = 760;
  const height = 280;
  const leafSpacing = width / (leafCount + 1);

  return (
    <div className="space-y-4">
      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 text-sm text-[#131A2E]" aria-label="Diagram legend">
        <span className="inline-flex items-center gap-2">
          <span className="inline-block w-4 h-4 rounded-full bg-[#1F8A3B] border-2 border-[#131A2E]" aria-hidden="true" />
          <span className="font-medium">Your record</span>
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="inline-block w-4 h-4 rounded bg-[#FEF3C7] border-2 border-[#C9A227]" aria-hidden="true" />
          <span className="font-medium">Proof nodes</span>
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="inline-block w-4 h-4 rounded bg-[#131A2E]" aria-hidden="true" />
          <span className="font-medium">Signed root</span>
        </span>
      </div>

      {/* Bounded horizontal scroll container (zero page-level overflow at 360px, keyboard-scrollable) */}
      <div
        tabIndex={0}
        role="region"
        aria-label="Scrollable Merkle proof path diagram"
        className="w-full max-w-full overflow-x-auto border border-[#D5DCE6] rounded-[12px] bg-[#F8FAFC] p-4"
      >
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="min-w-[680px] w-full max-w-3xl mx-auto block"
          role="img"
          aria-label={`Proof path connecting record position ${selectedIndex} through ${proof.length} proof nodes to signed root of snapshot size ${treeSize}`}
        >
          {/* Signed Root */}
          <rect x={width / 2 - 110} y={14} width={220} height={44} rx={10} fill="#131A2E" />
          <text x={width / 2} y={32} textAnchor="middle" fill="#C9A227" fontSize={12} fontWeight="bold">
            Signed Root (snapshot #{treeSize})
          </text>
          <text x={width / 2} y={48} textAnchor="middle" fill="#ffffff" fontSize={10} fontFamily="monospace">
            {root.slice(0, 16)}…
          </text>

          {/* Proof Nodes Row */}
          {proof.map((p, i) => {
            const px = ((i + 1) * width) / (proof.length + 1);
            return (
              <g key={p + i}>
                <line
                  x1={px}
                  y1={114}
                  x2={width / 2}
                  y2={58}
                  stroke="#C9A227"
                  strokeWidth={1.75}
                  strokeDasharray="4 2"
                />
                <rect
                  x={px - 60}
                  y={114}
                  width={120}
                  height={40}
                  rx={8}
                  fill="#FFFBEB"
                  stroke="#C9A227"
                  strokeWidth={1.75}
                />
                <text x={px} y={130} textAnchor="middle" fill="#131A2E" fontSize={11} fontWeight="bold">
                  Proof node {i + 1}
                </text>
                <text x={px} y={144} textAnchor="middle" fill="#131A2E" fontSize={9} fontFamily="monospace">
                  {p.slice(0, 12)}…
                </text>
              </g>
            );
          })}

          {/* Leaves Row */}
          {Array.from({ length: leafCount }).map((_, idx) => {
            const lx = (idx + 1) * leafSpacing;
            const isTarget = idx === selectedIndex;
            return (
              <g key={idx}>
                {isTarget ? (
                  <line x1={lx} y1={210} x2={width / 2} y2={58} stroke="#1F8A3B" strokeWidth={2.25} />
                ) : null}
                <circle
                  cx={lx}
                  cy={228}
                  r={18}
                  fill={isTarget ? "#1F8A3B" : "#ffffff"}
                  stroke={isTarget ? "#131A2E" : "#94A3B8"}
                  strokeWidth={1.75}
                />
                <text
                  x={lx}
                  y={232}
                  textAnchor="middle"
                  fill={isTarget ? "#ffffff" : "#131A2E"}
                  fontSize={11}
                  fontWeight="bold"
                >
                  #{idx}
                </text>
              </g>
            );
          })}
        </svg>
        {treeSize > 16 ? (
          <p className="text-xs text-[#475569] text-center mt-2">
            Showing first 16 positions of {treeSize}; all {proof.length} proof node(s) are shown above. Scroll horizontally on narrow screens.
          </p>
        ) : null}
      </div>

      {/* Step-by-step accessible text alternative */}
      <div className="rounded-[12px] border border-[#D5DCE6] bg-white p-4 space-y-2">
        <h2 className="font-serif-heading text-lg font-bold text-[#131A2E]">
          Step-by-step path (text alternative)
        </h2>
        <ol className="list-decimal list-inside space-y-1.5 text-sm text-[#334155]">
          <li>
            Start with <strong>your record</strong> at log position{" "}
            <code className="font-mono font-semibold text-[#131A2E]">#{selectedIndex}</code>.
          </li>
          {proof.length === 0 ? (
            <li>No sibling proof nodes needed (single-entry snapshot).</li>
          ) : (
            proof.map((hash, i) => (
              <li key={hash + i}>
                Combine with <strong>proof node {i + 1}</strong>:{" "}
                <code className="font-mono text-xs break-all">{hash.slice(0, 20)}…</code>
              </li>
            ))
          )}
          <li>
            Result matches the <strong>signed log snapshot root</strong> (size {treeSize}):{" "}
            <code className="font-mono text-xs break-all">{root.slice(0, 24)}…</code>
          </li>
        </ol>
      </div>
    </div>
  );
}
