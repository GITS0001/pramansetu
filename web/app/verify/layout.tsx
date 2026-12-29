import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Verify a record",
  description: "Offline browser verifier for Pramansetu PSP1 QR codes and .proof.json proof packages.",
};

export default function VerifyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
