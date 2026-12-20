import type { MetadataRoute } from "next";
import { publishedProjects } from "@/content/projects";
import { site } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  if (!site) return [];
  const origin = site.origin;
  const paths = ["/", ...publishedProjects().map(({ slug }) => "/work/" + slug)];
  return paths.map(path => ({ url: new URL(path, origin).href }));
}
