import type { MetadataRoute } from "next";
import { buildCanonicalUrl } from "@/lib/seo/metadata";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin/", "/api/", "/design-system"],
      },
    ],
    sitemap: buildCanonicalUrl("/sitemap.xml"),
  };
}
