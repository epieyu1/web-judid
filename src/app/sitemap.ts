import type { MetadataRoute } from "next";
import { RAIL_GARMENTS } from "@/content/rail-data";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://judith-buti.local";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    { path: "", priority: 1, changeFrequency: "weekly" as const },
    { path: "/coleccion", priority: 0.9, changeFrequency: "weekly" as const },
    { path: "/a-medida", priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/la-casa", priority: 0.7, changeFrequency: "monthly" as const },
    { path: "/preguntas", priority: 0.6, changeFrequency: "monthly" as const },
    { path: "/envios", priority: 0.6, changeFrequency: "monthly" as const },
  ];

  const productRoutes = RAIL_GARMENTS.map((g) => ({
    path: `/coleccion/${g.slug}`,
    priority: 0.85,
    changeFrequency: "weekly" as const,
  }));

  return [...staticRoutes, ...productRoutes].map((route) => ({
    url: `${SITE_URL}${route.path}`,
    lastModified: new Date("2026-12-01"),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
