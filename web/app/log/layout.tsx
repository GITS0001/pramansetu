import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Log Explorer",
  description: "Browse the public append-only transparency log head and inspect Merkle inclusion proof paths.",
};

export default function LogLayout({ children }: { children: React.ReactNode }) {
  return children;
}
