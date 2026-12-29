import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Pramansetu — Bharat Trust Log",
    short_name: "Pramansetu",
    description:
      "Public append-only transparency log prototype and offline browser verifier for synthetic government records.",
    start_url: "/",
    display: "standalone",
    background_color: "#f5f8fc",
    theme_color: "#0b1628",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
