import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "How it works",
  description: "Interactive end-to-end flowchart, Merkle inclusion proof diagram, and plain-language glossary.",
};

export default function HowItWorksLayout({ children }: { children: React.ReactNode }) {
  return children;
}
