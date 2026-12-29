import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Proof Path Visualizer",
  description: "Interactive Merkle inclusion proof visualizer for logged synthetic records.",
};

export default function TreeLayout({ children }: { children: React.ReactNode }) {
  return children;
}
