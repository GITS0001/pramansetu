import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Monitor Dashboard",
  description: "Independent auditor dashboard showing mirrored log checkpoints and tampering alerts.",
};

export default function MonitorLayout({ children }: { children: React.ReactNode }) {
  return children;
}
