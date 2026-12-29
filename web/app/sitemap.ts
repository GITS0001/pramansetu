import type { MetadataRoute } from "next";

const ROUTES = ["", "/how-it-works", "/log", "/verify", "/department", "/monitor", "/attack", "/tree"];

export default function sitemap(): MetadataRoute.Sitemap {
  return ROUTES.map((route) => ({
    url: `http://localhost:3000${route}`,
    changeFrequency: "weekly",
    priority: route === "" ? 1 : route === "/verify" ? 0.9 : 0.7,
  }));
}
