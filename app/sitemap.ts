import type { MetadataRoute } from "next";
import { gowns, url } from "@/lib/content";
import { privateRoute, routes, SITE_URL } from "@/lib/routes";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  const samples = new Set(
    gowns.filter((g) => g.sample).map((g) => "/gowns/" + g.id),
  );
  return routes
    .filter((route) => !privateRoute(route) && !samples.has(route))
    .flatMap((route) =>
      (["en", "ms"] as const).map((lang) => ({
        url: SITE_URL + url(route, lang),
        alternates: {
          languages: {
            "en-MY": SITE_URL + url(route, "en"),
            "ms-MY": SITE_URL + url(route, "ms"),
          },
        },
      })),
    );
}
