import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Department Portal",
  description: "Issue synthetic records, generate PSP1 QR proof packages, and append linked corrections.",
};

export default function DepartmentLayout({ children }: { children: React.ReactNode }) {
  return children;
}
