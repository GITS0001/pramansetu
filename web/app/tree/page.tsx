"use client";

import { useEffect, useState } from "react";
import { MerkleTreeSvg } from "@/components/MerkleTreeSvg";
import { Callout, Card, CardSkeleton, EmptyState, LayersIcon, StatusPill } from "@/components/ui";
import { fetchWithRetry } from "@/lib/fetchRetry";

export default function TreePage() {
  const [treeSize, setTreeSize] = useState(0);
  const [root, setRoot] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [proof, setProof] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchWithRetry("/api/log/overview")
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((d) => {
        if (d.checkpoint) {
          setTreeSize(d.checkpoint.size);
          setRoot(d.checkpoint.root);
          if (d.checkpoint.size > 3) setSelectedIndex(3);
        }
        setError(null);
      })
      .catch(() => setError("Could not reach the Trust Log to load the snapshot."))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (treeSize <= 0) return;
    fetchWithRetry(`/api/log/proof/inclusion?index=${selectedIndex}&tree_size=${treeSize}`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((d) => {
        if (Array.isArray(d.proof)) setProof(d.proof);
      })
      .catch(() => setError("Could not load the inclusion proof path for this position."));
  }, [selectedIndex, treeSize]);

  return (
    <div className="space-y-6 ps-animate-in">
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <StatusPill tone="warning">Demo mode</StatusPill>
          <StatusPill tone="info">Visual explainer</StatusPill>
        </div>
        <h1 className="font-serif-heading text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)]">
          Proof Path Visualizer
        </h1>
        <p className="text-base sm:text-lg text-[var(--text-secondary)] max-w-2xl leading-[1.6]">
          Pick any record position in the log to see the proof nodes that connect it to the signed log snapshot root.
        </p>
      </div>

      {error ? <Callout tone="warning">{error}</Callout> : null}

      {loading ? (
        <CardSkeleton lines={4} />
      ) : treeSize > 0 ? (
        <Card className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border-subtle)]">
            <div className="flex flex-wrap items-center gap-3">
              <LayersIcon size={18} className="text-[var(--text-muted)]" />
              <label htmlFor="leaf-select" className="text-base font-semibold text-[var(--text-primary)]">
                Record position (0 to {treeSize - 1}):
              </label>
              <input
                id="leaf-select"
                type="number"
                min={0}
                max={treeSize - 1}
                value={selectedIndex}
                onChange={(e) =>
                  setSelectedIndex(Math.max(0, Math.min(treeSize - 1, Number(e.target.value) || 0)))
                }
                className="min-h-[44px] w-28 rounded-[10px] border border-[var(--border-strong)] px-3.5 py-2 font-mono text-base bg-[var(--bg-input)] text-[var(--text-primary)]"
              />
            </div>
            <span className="text-sm text-[var(--text-muted)]">
              {proof.length} proof node{proof.length === 1 ? "" : "s"} required for snapshot #{treeSize}
            </span>
          </div>

          <MerkleTreeSvg treeSize={treeSize} selectedIndex={selectedIndex} proof={proof} root={root} />
        </Card>
      ) : (
        <EmptyState
          title="No entries in the log yet"
          description="Issue a record from the Departments page to inspect its proof path here."
        />
      )}
    </div>
  );
}
