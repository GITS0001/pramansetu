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
      <div className="flex flex-wrap items-center gap-4 text-sm text-[var(--text-primary)]" aria-label="Diagram legend">
        <span className="inline-flex items-center gap-2">
          <span
            className="inline-block w-4 h-4 rounded-full bg-[var(--btn-verify-bg)] border-2 border-[var(--diag-stroke)]"
            aria-hidden="true"
          />
          <span className="font-medium">Your record</span>
        </span>
        <span className="inline-flex items-center gap-2">
          <span
            className="inline-block w-4 h-4 rounded bg-[var(--status-warning-bg)] border-2 border-[var(--diag-amber)]"
            aria-hidden="true"
          />
          <span className="font-medium">Proof nodes</span>
        </span>
        <span className="inline-flex items-center gap-2">
          <span
            className="inline-block w-4 h-4 rounded bg-[var(--diag-node-bg)] border-2 border-[var(--diag-stroke)]"
            aria-hidden="true"
          />
          <span className="font-medium">Signed root</span>
        </span>
      </div>

      {/* Bounded horizontal scroll container (zero page-level overflow at 360px, keyboard-scrollable) */}
      <div
        tabIndex={0}
        role="region"
        aria-label="Scrollable Merkle proof path diagram"
        className="w-full max-w-full overflow-x-auto border border-[var(--border-subtle)] rounded-[14px] bg-[var(--bg-band)] p-4"
      >
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="min-w-[680px] w-full max-w-3xl mx-auto block"
          role="img"
          aria-label={`Proof path connecting record position ${selectedIndex} through ${proof.length} proof nodes to signed root of snapshot size ${treeSize}`}
        >
          {/* Signed Root */}
          <rect
            x={width / 2 - 115}
            y={14}
            width={230}
            height={46}
            rx={10}
            fill="var(--diag-node-bg)"
            stroke="var(--diag-stroke)"
            strokeWidth={2}
          />
          <text x={width / 2} y={33} textAnchor="middle" fill="var(--text-primary)" fontSize={12} fontWeight="bold">
            Signed Root (snapshot #{treeSize})
          </text>
          <text
            x={width / 2}
            y={49}
            textAnchor="middle"
            fill="var(--text-secondary)"
            fontSize={10}
            fontFamily="monospace"
          >
            {root.slice(0, 16)}…
          </text>

          {/* Target leaf -> Root connector line (drawn behind proof node cards so it never crosses text) */}
          {selectedIndex >= 0 && selectedIndex < leafCount ? (
            <line
              x1={(selectedIndex + 1) * leafSpacing}
              y1={210}
              x2={width / 2}
              y2={60}
              stroke="var(--diag-accent)"
              strokeWidth={2.25}
            />
          ) : null}

          {/* Proof Nodes Row */}
          {proof.map((p, i) => {
            const px = ((i + 1) * width) / (proof.length + 1);
            const boxW = Math.min(118, Math.max(92, Math.floor(width / (proof.length + 1)) - 12));
            return (
              <g key={p + i}>
                <line
                  x1={px}
                  y1={114}
                  x2={width / 2}
                  y2={60}
                  stroke="var(--diag-amber)"
                  strokeWidth={1.75}
                  strokeDasharray="4 2"
                />
                <rect
                  x={px - boxW / 2}
                  y={114}
                  width={boxW}
                  height={42}
                  rx={9}
                  fill="var(--status-warning-bg)"
                  stroke="var(--diag-amber)"
                  strokeWidth={1.75}
                />
                <text
                  x={px}
                  y={131}
                  textAnchor="middle"
                  fill="var(--status-warning-text)"
                  fontSize={11}
                  fontWeight="bold"
                >
                  Proof node {i + 1}
                </text>
                <text
                  x={px}
                  y={146}
                  textAnchor="middle"
                  fill="var(--status-warning-text)"
                  fontSize={9}
                  fontFamily="monospace"
                >
                  {p.slice(0, 10)}…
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
                <circle
                  cx={lx}
                  cy={228}
                  r={18}
                  fill={isTarget ? "var(--btn-verify-bg)" : "var(--diag-node-bg)"}
                  stroke={isTarget ? "var(--diag-stroke)" : "var(--border-strong)"}
                  strokeWidth={1.75}
                />
                <text
                  x={lx}
                  y={232}
                  textAnchor="middle"
                  fill={isTarget ? "#ffffff" : "var(--text-primary)"}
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
          <p className="text-xs text-[var(--text-muted)] text-center mt-2">
            Showing first 16 positions of {treeSize}; all {proof.length} proof node(s) are shown above. Scroll horizontally on narrow screens.
          </p>
        ) : null}
      </div>

      {/* Step-by-step accessible text alternative */}
      <div className="rounded-[14px] border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:p-5 space-y-2.5">
        <h2 className="font-serif-heading text-lg font-bold text-[var(--text-primary)]">
          Step-by-step path (text alternative)
        </h2>
        <ol className="list-decimal list-inside space-y-1.5 text-sm text-[var(--text-secondary)]">
          <li>
            Start with <strong>your record</strong> at log position{" "}
            <code className="font-mono font-semibold text-[var(--text-primary)]">#{selectedIndex}</code>.
          </li>
          {proof.length === 0 ? (
            <li>No sibling proof nodes needed (single-entry snapshot).</li>
          ) : (
            proof.map((hash, i) => (
              <li key={hash + i}>
                Combine with <strong>proof node {i + 1}</strong>:{" "}
                <code className="font-mono text-xs break-all text-[var(--text-primary)]">{hash.slice(0, 20)}…</code>
              </li>
            ))
          )}
          <li>
            Result matches the <strong>signed log snapshot root</strong> (size {treeSize}):{" "}
            <code className="font-mono text-xs break-all text-[var(--text-primary)]">{root.slice(0, 24)}…</code>
          </li>
        </ol>
      </div>
    </div>
  );
}
