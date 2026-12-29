import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Attack Mode (Demo)",
  description: "Demo-only insider tampering simulator comparing a naive database against Pramansetu.",
};

export default function AttackLayout({ children }: { children: React.ReactNode }) {
  return children;
}
