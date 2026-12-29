"use client";

import React from "react";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex items-center justify-center bg-[#f5f8fc] text-[#0b1628] p-6 font-sans">
        <main className="max-w-lg w-full rounded-2xl border border-[#dde5ef] bg-white p-8 text-center space-y-4">
          <h1 className="text-2xl font-bold">Application error</h1>
          <p className="text-sm text-[#485970]">
            Pramansetu ran into an unexpected error. Try reloading the page.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#2563eb] text-white text-sm font-semibold cursor-pointer"
          >
            Reload
          </button>
        </main>
      </body>
    </html>
  );
}
